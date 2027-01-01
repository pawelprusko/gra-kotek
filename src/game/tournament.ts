import {
  type ActiveMatchState,
  type MatchWinnerPhaseState,
  type MatchWinnerRewardEntry,
  type Player,
  type TargetWins,
} from './types';
import { pickRewardChoices } from './avatarGadgets';

/** Endgame window used by bonus/task pacing: any player at TARGET_SCORE - 4 or higher. */
export function isEndgameState(players: readonly Player[], targetScore: number): boolean {
  const threshold = Math.max(0, targetScore - 4);
  return players.some((p) => p.score >= threshold);
}

/**
 * True when a player has reached/exceeded TARGET_SCORE and has not yet completed the Final Mission in this match.
 */
export function needsFinalMission(
  player: Player,
  targetScore: number,
  completedFinalPlayerIds: readonly string[]
): boolean {
  return player.score >= targetScore && !completedFinalPlayerIds.includes(player.id);
}

/**
 * Keeps `finalMissionFailedOnceByPlayer[id]` true only for players still at/above TARGET_SCORE.
 * Drops below TARGET_SCORE (e.g. from a negative Special Round card sr23–sr30) reset the flag to false
 * so their next entry to FinalMissionModal plays Variant A with fanfare again.
 */
export function syncFinalMissionFailedOnceState(
  players: readonly Player[],
  targetScore: number,
  failedOnceByPlayer: Record<string, boolean> | undefined
): Record<string, boolean> {
  const next: Record<string, boolean> = {};
  for (const p of players) {
    next[p.id] = p.score >= targetScore ? Boolean(failedOnceByPlayer?.[p.id]) : false;
  }
  return next;
}

/**
 * Resolves match winner(s) at the end of a Final Round.
 * EVERY player who completed the Final Mission (`completedFinalPlayerIds`) in that round wins
 * — regardless of whether they finished at 10 pkt or 12 pkt — in table order (G1, G2, ...).
 */
export function resolveMatchWinnerIds(
  players: readonly Player[],
  completedFinalPlayerIds: readonly string[]
): string[] {
  const finishedSet = new Set(completedFinalPlayerIds);
  return players.filter((p) => finishedSet.has(p.id)).map((p) => p.id);
}

/**
 * True when at least one player has reached or exceeded the tournament cup target (`targetWins`).
 */
export function hasTournamentWinner(
  players: readonly Player[],
  winsByPlayer: Record<string, number>,
  targetWins: TargetWins
): boolean {
  return players.some((p) => (winsByPlayer[p.id] ?? 0) >= targetWins);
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
    isTournamentFinal: hasTournamentWinner(match.players, nextWinsByPlayer, match.targetWins),
  };

  return { nextWinsByPlayer, phase };
}
