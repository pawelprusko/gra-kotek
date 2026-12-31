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
 * Resets Final Mission intro flag & attempt count for any player whose score dropped below TARGET_SCORE
 * (e.g. due to a negative Special Round card sr23–sr30), keeping players still at/above target untouched.
 */
export function syncFinalMissionIntroState(
  players: readonly Player[],
  targetScore: number,
  introPlayedByPlayer: Record<string, boolean> | undefined,
  attemptsByPlayer: Record<string, number> | undefined
): {
  finalMissionIntroPlayedByPlayer: Record<string, boolean>;
  finalMissionAttemptsByPlayer: Record<string, number>;
} {
  const nextIntro: Record<string, boolean> = {};
  const nextAttempts: Record<string, number> = {};
  for (const p of players) {
    if (p.score >= targetScore) {
      nextIntro[p.id] = Boolean(introPlayedByPlayer?.[p.id]);
      const rawAttempts = attemptsByPlayer?.[p.id];
      nextAttempts[p.id] =
        typeof rawAttempts === 'number' && Number.isFinite(rawAttempts) && rawAttempts > 0
          ? Math.floor(rawAttempts)
          : 0;
    } else {
      nextIntro[p.id] = false;
      nextAttempts[p.id] = 0;
    }
  }
  return {
    finalMissionIntroPlayedByPlayer: nextIntro,
    finalMissionAttemptsByPlayer: nextAttempts,
  };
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
