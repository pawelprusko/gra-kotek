import {
  type ActiveMatchState,
  type MatchWinnerPhaseState,
  type MatchWinnerRewardEntry,
  type Player,
} from './types';
import { pickRewardChoices } from './avatarGadgets';

/** Endgame window used by bonus/task pacing: any player at TARGET_SCORE - 4 or higher. */
export function isEndgameState(players: readonly Player[], targetScore: number): boolean {
  const threshold = Math.max(0, targetScore - 4);
  return players.some((p) => p.score >= threshold);
}

/** True when a player has reached/exceeded TARGET_SCORE and has not yet completed the Final Mission in this match. */
export function needsFinalMission(
  player: Player,
  targetScore: number,
  completedFinalPlayerIds: readonly string[]
): boolean {
  return player.score >= targetScore && !completedFinalPlayerIds.includes(player.id);
}

/**
 * Resolves match winner(s) at the end of a Final Round.
 * Only players who completed the Final Mission (`completedFinalPlayerIds`) are eligible.
 * Ties for highest score among finishers share the win (all receive +1 cup & a gadget pick).
 */
export function resolveMatchWinnerIds(
  players: readonly Player[],
  completedFinalPlayerIds: readonly string[]
): string[] {
  const finishedSet = new Set(completedFinalPlayerIds);
  const finishers = players.filter((p) => finishedSet.has(p.id));
  if (finishers.length === 0) return [];
  const maxScore = finishers.reduce((m, p) => Math.max(m, p.score), -Infinity);
  return finishers.filter((p) => p.score === maxScore).map((p) => p.id);
}

/**
 * Builds the persisted post-match winner/reward state and awards +1 tournament cup to each winner.
 */
export function buildMatchWinnerUpdate(match: ActiveMatchState): {
  nextWinsByPlayer: Record<string, number>;
  phase: MatchWinnerPhaseState;
} {
  // Idempotency guard: never award +1 cup a second time if this match already resolved winners
  if (match.matchWinnerPhase?.matchWinsAwarded) {
    return {
      nextWinsByPlayer: { ...match.tournamentWinsByPlayer },
      phase: match.matchWinnerPhase,
    };
  }

  const winnerIds = resolveMatchWinnerIds(match.players, match.completedFinalPlayerIds);
  const nextWinsByPlayer: Record<string, number> = { ...match.tournamentWinsByPlayer };
  for (const id of winnerIds) {
    nextWinsByPlayer[id] = (nextWinsByPlayer[id] ?? 0) + 1;
  }

  const finalScoresByPlayer: Record<string, number> = {};
  for (const p of match.players) {
    finalScoresByPlayer[p.id] = p.score;
  }

  const rewards: MatchWinnerRewardEntry[] = winnerIds.map((playerId) => ({
    playerId,
    choices: pickRewardChoices(
      match.ownedGadgetsByPlayer[playerId] ?? [],
      match.equippedGadgetsByPlayer[playerId],
      3
    ),
    claimedGadgetId: null,
  }));

  const pendingRewardPlayerIds = rewards
    .filter((entry) => entry.choices.length > 0)
    .map((entry) => entry.playerId);

  const phase: MatchWinnerPhaseState = {
    matchNumber: match.tournamentCurrentMatch,
    winnerIds,
    finalScoresByPlayer,
    rewards,
    currentRewardIndex: 0,
    pendingRewardPlayerIds,
    matchWinsAwarded: true,
    isTournamentFinal: match.tournamentCurrentMatch >= match.tournamentTotalMatches,
  };

  return { nextWinsByPlayer, phase };
}
