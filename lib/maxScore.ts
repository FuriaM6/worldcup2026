// Maximum Possible Score Calculator
// This is the "still alive" / "mathematically eliminated" engine.
//
// For each user, we trace the dependency tree of their predictions.
// If a team they predicted to win a match has already been eliminated,
// all future predictions dependent on that team become worth 0 max points.
//
// Algorithm:
// 1. For each knockout slot, determine if the user's predicted team can
//    still possibly be in that slot based on official results so far.
// 2. Walk the bracket tree: if a team can't be in slot X, they can't be in
//    any downstream slot that requires winning slot X.

import { BRACKET_STRUCTURE, ROUND_POINTS, type MatchSlot } from "./data";

export interface OfficialResults {
  groupResults: Record<string, { firstPlaceId: string; secondPlaceId: string; thirdPlaceId: string }>;
  knockoutResults: Record<string, { winnerId: string; loserId: string; team1Goals: number; team2Goals: number }>;
  // Set of teams known to be eliminated from the tournament
  eliminatedTeams: Set<string>;
}

export interface UserBracket {
  groupPredictions: Record<string, { firstPlaceId: string; secondPlaceId: string; thirdPlaceId: string }>;
  knockoutPredictions: Record<string, { winnerId: string; winnerScore: number; loserScore: number; round: string }>;
}

export interface MaxScoreResult {
  currentScore: number;
  maxPossibleScore: number;
  remainingPossible: number;
  status: "alive" | "can_win" | "needs_miracle" | "eliminated";
  statusLabel: string;
}

export function calculateMaxPossibleScore(
  userBracket: UserBracket,
  officialResults: OfficialResults,
  currentScore: number
): MaxScoreResult {
  let maxAdditional = 0;

  // ---- Group stage remaining points ----
  for (const groupId of ["A","B","C","D","E","F","G","H","I","J","K","L"]) {
    const officialGroup = officialResults.groupResults[groupId];
    const userGroup = userBracket.groupPredictions[groupId];

    if (!userGroup) {
      // No prediction made, can't earn points
      continue;
    }

    if (!officialGroup) {
      // Group stage not yet resolved - max possible
      maxAdditional += ROUND_POINTS.GROUP.winner + ROUND_POINTS.GROUP.secondPlace + ROUND_POINTS.GROUP.thirdPlace;
    } else {
      // Group resolved - already counted in currentScore, no more to earn
    }
  }

  // ---- Knockout stage remaining points ----
  // We track which teams are "possibly reachable" at each slot
  // given the user's predictions and official results
  const possiblyReachable: Record<string, boolean> = {};

  // Initialize R32 slots - can the user's predicted team still be in this slot?
  for (const slot of BRACKET_STRUCTURE.filter(s => s.round === "R32")) {
    const pred = userBracket.knockoutPredictions[slot.id];
    if (!pred) {
      possiblyReachable[slot.id] = false;
      continue;
    }

    const officialR32 = officialResults.knockoutResults[slot.id];
    if (officialR32) {
      // Match already played - prediction either correct or not
      possiblyReachable[slot.id] = officialR32.winnerId === pred.winnerId;
    } else {
      // Match not played yet - check if the predicted winner is still alive
      possiblyReachable[slot.id] = !officialResults.eliminatedTeams.has(pred.winnerId);
    }
  }

  // Propagate through the bracket tree
  const bracketById = Object.fromEntries(BRACKET_STRUCTURE.map(s => [s.id, s]));

  const rounds: MatchSlot["round"][] = ["R16", "QF", "SF", "THIRD", "FINAL"];
  for (const round of rounds) {
    const slots = BRACKET_STRUCTURE.filter(s => s.round === round);
    for (const slot of slots) {
      const pred = userBracket.knockoutPredictions[slot.id];
      if (!pred) {
        possiblyReachable[slot.id] = false;
        continue;
      }

      // Find which previous match this slot's team came from
      const prevMatchId = getPreviousMatchForPrediction(slot, pred.winnerId, userBracket, bracketById);

      const officialResult = officialResults.knockoutResults[slot.id];
      if (officialResult) {
        possiblyReachable[slot.id] = officialResult.winnerId === pred.winnerId;
      } else if (prevMatchId) {
        // The team's path: can they still win the previous match?
        possiblyReachable[slot.id] = possiblyReachable[prevMatchId] === true;
      } else {
        possiblyReachable[slot.id] = !officialResults.eliminatedTeams.has(pred.winnerId);
      }
    }
  }

  // Sum up max additional points for all unresolved matches
  for (const slot of BRACKET_STRUCTURE) {
    if (!possiblyReachable[slot.id]) continue;

    const officialResult = officialResults.knockoutResults[slot.id];
    if (officialResult) continue; // Already resolved, points in currentScore

    const round = slot.round as keyof typeof ROUND_POINTS;
    const rp = ROUND_POINTS[round];
    if (rp && "correct" in rp) {
      maxAdditional += rp.correct + rp.exactScore;
    }
  }

  const maxPossibleScore = currentScore + maxAdditional;
  const remainingPossible = maxAdditional;

  let status: MaxScoreResult["status"];
  let statusLabel: string;

  if (maxAdditional === 0) {
    status = "eliminated";
    statusLabel = "Mathematically Eliminated";
  } else if (maxAdditional < 20) {
    status = "needs_miracle";
    statusLabel = "Needs a Miracle";
  } else if (maxAdditional < 80) {
    status = "alive";
    statusLabel = "Still Alive";
  } else {
    status = "can_win";
    statusLabel = "Can Still Win!";
  }

  return { currentScore, maxPossibleScore, remainingPossible, status, statusLabel };
}

function getPreviousMatchForPrediction(
  slot: MatchSlot,
  predictedWinnerId: string,
  userBracket: UserBracket,
  bracketById: Record<string, MatchSlot>
): string | null {
  // Find which R32/earlier match feeds this slot and the user predicted this team to win
  const prevMatches = Object.values(bracketById).filter(
    m => m.nextMatchSlot === slot.id
  );

  for (const prev of prevMatches) {
    const prevPred = userBracket.knockoutPredictions[prev.id];
    if (prevPred?.winnerId === predictedWinnerId) {
      return prev.id;
    }
  }
  return null;
}
