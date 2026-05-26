// Bracket Logic: maps group predictions → R32 matchup teams
// Given a user's group stage predictions, determine which teams
// appear in each R32 slot.

import { BRACKET_STRUCTURE, getTeamById, type Team } from "./data";

export interface GroupStandings {
  [groupId: string]: {
    first: string;  // team id
    second: string;
    third: string;
    fourth: string;
  };
}

// Determine which team fills a given source slot based on group standings
export function resolveTeamSource(
  source: string,
  groupStandings: GroupStandings,
  knockoutResults: Record<string, string> // matchSlot -> winnerId
): string | null {
  // Group winners: "1A", "1B", etc.
  if (/^1[A-L]$/.test(source)) {
    const groupId = source[1];
    return groupStandings[groupId]?.first ?? null;
  }

  // Group runners-up: "2A", "2B", etc.
  if (/^2[A-L]$/.test(source)) {
    const groupId = source[1];
    return groupStandings[groupId]?.second ?? null;
  }

  // Best third-place teams: "B3_1" through "B3_8"
  if (/^B3_\d$/.test(source)) {
    const index = parseInt(source.split("_")[1]) - 1;
    const best3rds = getBestThirdPlaceTeams(groupStandings);
    return best3rds[index] ?? null;
  }

  // Knockout winners: "W_R32_1", "W_R16_3", etc.
  if (source.startsWith("W_")) {
    const slotId = source.substring(2);
    return knockoutResults[slotId] ?? null;
  }

  // Knockout losers (for third place): "L_SF_1", "L_SF_2"
  if (source.startsWith("L_")) {
    const slotId = source.substring(2);
    const winner = knockoutResults[slotId];
    if (!winner) return null;
    // Find the other team in that match
    const slot = BRACKET_STRUCTURE.find(s => s.id === slotId);
    if (!slot) return null;
    const team1 = resolveTeamSource(slot.team1Source, groupStandings, knockoutResults);
    const team2 = resolveTeamSource(slot.team2Source, groupStandings, knockoutResults);
    return team1 === winner ? team2 : team1;
  }

  return null;
}

// Sort best third-place teams by a simple ranking
// In real tournament: ranked by pts, then GD, then GF, then alphabetical
// For predictions: we sort by FIFA ranking (seedRank) as a proxy
export function getBestThirdPlaceTeams(groupStandings: GroupStandings): string[] {
  const thirdPlaceTeams: Array<{ teamId: string; group: string }> = [];

  for (const [groupId, standings] of Object.entries(groupStandings)) {
    if (standings.third) {
      thirdPlaceTeams.push({ teamId: standings.third, group: groupId });
    }
  }

  // Sort by FIFA rank (lower rank = stronger team)
  thirdPlaceTeams.sort((a, b) => {
    const teamA = getTeamById(a.teamId);
    const teamB = getTeamById(b.teamId);
    return (teamA?.seedRank ?? 999) - (teamB?.seedRank ?? 999);
  });

  // Return top 8
  return thirdPlaceTeams.slice(0, 8).map(t => t.teamId);
}

export interface ResolvedMatch {
  slotId: string;
  round: string;
  team1: Team | null;
  team2: Team | null;
  predictedWinner: Team | null;
  winnerScore: number;
  loserScore: number;
}

// Build full bracket visualization data from user predictions
export function buildBracketVisualization(
  groupStandings: GroupStandings,
  knockoutPredictions: Record<string, { winnerId: string; winnerScore: number; loserScore: number }>
): Record<string, ResolvedMatch> {
  const knockoutWinners: Record<string, string> = {};
  const result: Record<string, ResolvedMatch> = {};

  // Fill knockout winners from predictions
  for (const [slotId, pred] of Object.entries(knockoutPredictions)) {
    knockoutWinners[slotId] = pred.winnerId;
  }

  for (const slot of BRACKET_STRUCTURE) {
    const team1Id = resolveTeamSource(slot.team1Source, groupStandings, knockoutWinners);
    const team2Id = resolveTeamSource(slot.team2Source, groupStandings, knockoutWinners);
    const pred = knockoutPredictions[slot.id];

    result[slot.id] = {
      slotId: slot.id,
      round: slot.round,
      team1: team1Id ? (getTeamById(team1Id) ?? null) : null,
      team2: team2Id ? (getTeamById(team2Id) ?? null) : null,
      predictedWinner: pred?.winnerId ? (getTeamById(pred.winnerId) ?? null) : null,
      winnerScore: pred?.winnerScore ?? 0,
      loserScore: pred?.loserScore ?? 0,
    };
  }

  return result;
}
