// Scoring engine for FIFA World Cup 2026 Bracket Challenge
// Rules:
//   Group stage: 10pts for correct group winner, 5pts for correct runner-up, 3pts for correct 3rd qualifier
//   Knockout correct winner: 5/10/15/20/10/25 pts depending on round
//   Exact score bonus: +5 pts (total = correct_winner_pts + 5)

import { ROUND_POINTS } from "./data";

export interface GroupResultInput {
  groupId: string;
  firstPlaceId: string;
  secondPlaceId: string;
  thirdPlaceId: string;
}

export interface KnockoutResultInput {
  matchSlot: string;
  round: string;
  winnerId: string;
  team1Goals: number;
  team2Goals: number;
}

export interface GroupPredictionInput {
  groupId: string;
  firstPlaceId: string;
  secondPlaceId: string;
  thirdPlaceId: string;
}

export interface KnockoutPredictionInput {
  matchSlot: string;
  round: string;
  winnerId: string;
  winnerScore: number;
  loserScore: number;
}

export function scoreGroupPrediction(
  prediction: GroupPredictionInput,
  result: GroupResultInput
): number {
  let points = 0;
  if (prediction.firstPlaceId === result.firstPlaceId) {
    points += ROUND_POINTS.GROUP.winner;
  }
  if (prediction.secondPlaceId === result.secondPlaceId) {
    points += ROUND_POINTS.GROUP.secondPlace;
  }
  if (prediction.thirdPlaceId === result.thirdPlaceId) {
    points += ROUND_POINTS.GROUP.thirdPlace;
  }
  return points;
}

export function scoreKnockoutPrediction(
  prediction: KnockoutPredictionInput,
  result: KnockoutResultInput
): number {
  if (prediction.winnerId !== result.winnerId) return 0;

  const round = prediction.round as keyof typeof ROUND_POINTS;
  const roundPoints = ROUND_POINTS[round];
  if (!roundPoints || !("correct" in roundPoints)) return 0;

  let points = roundPoints.correct;

  // Check exact score
  const predHigher = Math.max(prediction.winnerScore, prediction.loserScore);
  const predLower = Math.min(prediction.winnerScore, prediction.loserScore);
  const resHigher = Math.max(result.team1Goals, result.team2Goals);
  const resLower = Math.min(result.team1Goals, result.team2Goals);

  if (predHigher === resHigher && predLower === resLower) {
    points += roundPoints.exactScore;
  }

  return points;
}

export function getMaxPointsForRound(round: string): number {
  const r = round as keyof typeof ROUND_POINTS;
  const rp = ROUND_POINTS[r];
  if (!rp) return 0;
  if ("correct" in rp) return rp.correct + rp.exactScore;
  return 0;
}

export function calculateTotalGroupStageMax(): number {
  // 12 groups × (10 + 5 + 3) = 216
  return 12 * (ROUND_POINTS.GROUP.winner + ROUND_POINTS.GROUP.secondPlace + ROUND_POINTS.GROUP.thirdPlace);
}
