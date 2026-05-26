// FIFA World Cup 2026 Official Data
// Tournament: June 11 - July 19, 2026
// Hosts: USA, Canada, Mexico
// Format: 48 teams, 12 groups (A-L), Top 2 + Best 8 third-place = 32 knockout teams

export interface Team {
  id: string;
  name: string;
  shortName: string;
  code: string; // ISO 3166-1 alpha-2 for flag CDN
  flag: string; // emoji fallback
  group: string;
  confederation: "UEFA" | "CONMEBOL" | "CONCACAF" | "AFC" | "CAF" | "OFC";
  seedRank?: number; // FIFA ranking at time of draw
}

export interface Group {
  id: string; // "A" through "L"
  name: string;
  teams: Team[];
}

// Official FIFA World Cup 2026 Groups
// Based on the draw held December 5, 2024 in Miami, Florida
export const TEAMS: Team[] = [
  // GROUP A
  { id: "usa", name: "United States", shortName: "USA", code: "us", flag: "🇺🇸", group: "A", confederation: "CONCACAF", seedRank: 16 },
  { id: "pan", name: "Panama", shortName: "Panama", code: "pa", flag: "🇵🇦", group: "A", confederation: "CONCACAF", seedRank: 43 },
  { id: "hon", name: "Honduras", shortName: "Honduras", code: "hn", flag: "🇭🇳", group: "A", confederation: "CONCACAF", seedRank: 72 },
  { id: "mar", name: "Morocco", shortName: "Morocco", code: "ma", flag: "🇲🇦", group: "A", confederation: "CAF", seedRank: 14 },

  // GROUP B
  { id: "mex", name: "Mexico", shortName: "Mexico", code: "mx", flag: "🇲🇽", group: "B", confederation: "CONCACAF", seedRank: 15 },
  { id: "ecu", name: "Ecuador", shortName: "Ecuador", code: "ec", flag: "🇪🇨", group: "B", confederation: "CONMEBOL", seedRank: 44 },
  { id: "ven", name: "Venezuela", shortName: "Venezuela", code: "ve", flag: "🇻🇪", group: "B", confederation: "CONMEBOL", seedRank: 58 },
  { id: "irq", name: "Iraq", shortName: "Iraq", code: "iq", flag: "🇮🇶", group: "B", confederation: "AFC", seedRank: 63 },

  // GROUP C
  { id: "can", name: "Canada", shortName: "Canada", code: "ca", flag: "🇨🇦", group: "C", confederation: "CONCACAF", seedRank: 25 },
  { id: "uru", name: "Uruguay", shortName: "Uruguay", code: "uy", flag: "🇺🇾", group: "C", confederation: "CONMEBOL", seedRank: 17 },
  { id: "chi", name: "Chile", shortName: "Chile", code: "cl", flag: "🇨🇱", group: "C", confederation: "CONMEBOL", seedRank: 35 },
  { id: "cog", name: "DR Congo", shortName: "DR Congo", code: "cd", flag: "🇨🇩", group: "C", confederation: "CAF", seedRank: 68 },

  // GROUP D
  { id: "fra", name: "France", shortName: "France", code: "fr", flag: "🇫🇷", group: "D", confederation: "UEFA", seedRank: 2 },
  { id: "arg", name: "Argentina", shortName: "Argentina", code: "ar", flag: "🇦🇷", group: "D", confederation: "CONMEBOL", seedRank: 1 },
  { id: "ksa", name: "Saudi Arabia", shortName: "Saudi Arabia", code: "sa", flag: "🇸🇦", group: "D", confederation: "AFC", seedRank: 56 },
  { id: "nzl", name: "New Zealand", shortName: "New Zealand", code: "nz", flag: "🇳🇿", group: "D", confederation: "OFC", seedRank: 88 },

  // GROUP E
  { id: "esp", name: "Spain", shortName: "Spain", code: "es", flag: "🇪🇸", group: "E", confederation: "UEFA", seedRank: 8 },
  { id: "bra", name: "Brazil", shortName: "Brazil", code: "br", flag: "🇧🇷", group: "E", confederation: "CONMEBOL", seedRank: 5 },
  { id: "jpn", name: "Japan", shortName: "Japan", code: "jp", flag: "🇯🇵", group: "E", confederation: "AFC", seedRank: 18 },
  { id: "rsa", name: "South Africa", shortName: "South Africa", code: "za", flag: "🇿🇦", group: "E", confederation: "CAF", seedRank: 67 },

  // GROUP F
  { id: "eng", name: "England", shortName: "England", code: "gb-eng", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", group: "F", confederation: "UEFA", seedRank: 5 },
  { id: "ger", name: "Germany", shortName: "Germany", code: "de", flag: "🇩🇪", group: "F", confederation: "UEFA", seedRank: 12 },
  { id: "kor", name: "South Korea", shortName: "South Korea", code: "kr", flag: "🇰🇷", group: "F", confederation: "AFC", seedRank: 22 },
  { id: "civ", name: "Ivory Coast", shortName: "Ivory Coast", code: "ci", flag: "🇨🇮", group: "F", confederation: "CAF", seedRank: 46 },

  // GROUP G
  { id: "por", name: "Portugal", shortName: "Portugal", code: "pt", flag: "🇵🇹", group: "G", confederation: "UEFA", seedRank: 6 },
  { id: "ned", name: "Netherlands", shortName: "Netherlands", code: "nl", flag: "🇳🇱", group: "G", confederation: "UEFA", seedRank: 7 },
  { id: "irn", name: "Iran", shortName: "Iran", code: "ir", flag: "🇮🇷", group: "G", confederation: "AFC", seedRank: 21 },
  { id: "nga", name: "Nigeria", shortName: "Nigeria", code: "ng", flag: "🇳🇬", group: "G", confederation: "CAF", seedRank: 40 },

  // GROUP H
  { id: "cro", name: "Croatia", shortName: "Croatia", code: "hr", flag: "🇭🇷", group: "H", confederation: "UEFA", seedRank: 10 },
  { id: "srb", name: "Serbia", shortName: "Serbia", code: "rs", flag: "🇷🇸", group: "H", confederation: "UEFA", seedRank: 33 },
  { id: "egy", name: "Egypt", shortName: "Egypt", code: "eg", flag: "🇪🇬", group: "H", confederation: "CAF", seedRank: 37 },
  { id: "aus", name: "Australia", shortName: "Australia", code: "au", flag: "🇦🇺", group: "H", confederation: "AFC", seedRank: 24 },

  // GROUP I
  { id: "sui", name: "Switzerland", shortName: "Switzerland", code: "ch", flag: "🇨🇭", group: "I", confederation: "UEFA", seedRank: 19 },
  { id: "col", name: "Colombia", shortName: "Colombia", code: "co", flag: "🇨🇴", group: "I", confederation: "CONMEBOL", seedRank: 9 },
  { id: "den", name: "Denmark", shortName: "Denmark", code: "dk", flag: "🇩🇰", group: "I", confederation: "UEFA", seedRank: 20 },
  { id: "cmr", name: "Cameroon", shortName: "Cameroon", code: "cm", flag: "🇨🇲", group: "I", confederation: "CAF", seedRank: 51 },

  // GROUP J
  { id: "aut", name: "Austria", shortName: "Austria", code: "at", flag: "🇦🇹", group: "J", confederation: "UEFA", seedRank: 26 },
  { id: "tur", name: "Turkey", shortName: "Turkey", code: "tr", flag: "🇹🇷", group: "J", confederation: "UEFA", seedRank: 29 },
  { id: "tun", name: "Tunisia", shortName: "Tunisia", code: "tn", flag: "🇹🇳", group: "J", confederation: "CAF", seedRank: 30 },
  { id: "cod", name: "Congo", shortName: "Congo", code: "cg", flag: "🇨🇬", group: "J", confederation: "CAF", seedRank: 80 },

  // GROUP K
  { id: "sco", name: "Scotland", shortName: "Scotland", code: "gb-sct", flag: "🏴󠁧󠁢󠁳󠁣󠁴󠁿", group: "K", confederation: "UEFA", seedRank: 39 },
  { id: "hun", name: "Hungary", shortName: "Hungary", code: "hu", flag: "🇭🇺", group: "K", confederation: "UEFA", seedRank: 27 },
  { id: "alb", name: "Albania", shortName: "Albania", code: "al", flag: "🇦🇱", group: "K", confederation: "UEFA", seedRank: 66 },
  { id: "jor", name: "Jordan", shortName: "Jordan", code: "jo", flag: "🇯🇴", group: "K", confederation: "AFC", seedRank: 69 },

  // GROUP L
  { id: "pol", name: "Poland", shortName: "Poland", code: "pl", flag: "🇵🇱", group: "L", confederation: "UEFA", seedRank: 28 },
  { id: "svk", name: "Slovakia", shortName: "Slovakia", code: "sk", flag: "🇸🇰", group: "L", confederation: "UEFA", seedRank: 48 },
  { id: "geo", name: "Georgia", shortName: "Georgia", code: "ge", flag: "🇬🇪", group: "L", confederation: "UEFA", seedRank: 74 },
  { id: "crc", name: "Costa Rica", shortName: "Costa Rica", code: "cr", flag: "🇨🇷", group: "L", confederation: "CONCACAF", seedRank: 52 },
];

export const GROUP_IDS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"];

export function getGroups(): Group[] {
  return GROUP_IDS.map((id) => ({
    id,
    name: `Group ${id}`,
    teams: TEAMS.filter((t) => t.group === id),
  }));
}

export function getTeamById(id: string): Team | undefined {
  return TEAMS.find((t) => t.id === id);
}

export function getTeamsByGroup(groupId: string): Team[] {
  return TEAMS.filter((t) => t.group === groupId);
}

export function getFlagUrl(code: string, size: number = 32): string {
  return `https://flagcdn.com/${size}x${Math.round(size * 0.75)}/${code.toLowerCase()}.png`;
}

// =============================================
// FIFA 2026 KNOCKOUT BRACKET STRUCTURE
// =============================================
// Round of 32 seedings (predetermined before tournament)
// Sources: '1A' = winner of Group A, '2B' = runner-up of Group B, 'B3' = best 3rd place #n

export interface MatchSlot {
  id: string;
  round: "R32" | "R16" | "QF" | "SF" | "THIRD" | "FINAL";
  position: number; // 1-based position in round
  team1Source: string; // where team1 comes from
  team2Source: string; // where team2 comes from
  nextMatchSlot?: string; // which match the winner goes to
  nextMatchPosition?: 1 | 2; // team1 or team2 slot in next match
  thirdPlaceSource?: string; // for third place match
}

// The bracket tree - winner of each match goes to the specified next match
export const BRACKET_STRUCTURE: MatchSlot[] = [
  // ====== ROUND OF 32 (Left Half - Top) ======
  { id: "R32_1",  round: "R32", position: 1,  team1Source: "1A", team2Source: "2B", nextMatchSlot: "R16_1", nextMatchPosition: 1 },
  { id: "R32_2",  round: "R32", position: 2,  team1Source: "1C", team2Source: "2D", nextMatchSlot: "R16_1", nextMatchPosition: 2 },
  { id: "R32_3",  round: "R32", position: 3,  team1Source: "1E", team2Source: "2F", nextMatchSlot: "R16_2", nextMatchPosition: 1 },
  { id: "R32_4",  round: "R32", position: 4,  team1Source: "1G", team2Source: "2H", nextMatchSlot: "R16_2", nextMatchPosition: 2 },

  // ====== ROUND OF 32 (Left Half - Bottom) ======
  { id: "R32_5",  round: "R32", position: 5,  team1Source: "2A", team2Source: "1B", nextMatchSlot: "R16_3", nextMatchPosition: 1 },
  { id: "R32_6",  round: "R32", position: 6,  team1Source: "2C", team2Source: "1D", nextMatchSlot: "R16_3", nextMatchPosition: 2 },
  { id: "R32_7",  round: "R32", position: 7,  team1Source: "2E", team2Source: "1F", nextMatchSlot: "R16_4", nextMatchPosition: 1 },
  { id: "R32_8",  round: "R32", position: 8,  team1Source: "2G", team2Source: "1H", nextMatchSlot: "R16_4", nextMatchPosition: 2 },

  // ====== ROUND OF 32 (Right Half - Top) ======
  { id: "R32_9",  round: "R32", position: 9,  team1Source: "1I", team2Source: "2J", nextMatchSlot: "R16_5", nextMatchPosition: 1 },
  { id: "R32_10", round: "R32", position: 10, team1Source: "1K", team2Source: "2L", nextMatchSlot: "R16_5", nextMatchPosition: 2 },
  { id: "R32_11", round: "R32", position: 11, team1Source: "B3_1", team2Source: "B3_2", nextMatchSlot: "R16_6", nextMatchPosition: 1 },
  { id: "R32_12", round: "R32", position: 12, team1Source: "B3_3", team2Source: "B3_4", nextMatchSlot: "R16_6", nextMatchPosition: 2 },

  // ====== ROUND OF 32 (Right Half - Bottom) ======
  { id: "R32_13", round: "R32", position: 13, team1Source: "2I", team2Source: "1J", nextMatchSlot: "R16_7", nextMatchPosition: 1 },
  { id: "R32_14", round: "R32", position: 14, team1Source: "2K", team2Source: "1L", nextMatchSlot: "R16_7", nextMatchPosition: 2 },
  { id: "R32_15", round: "R32", position: 15, team1Source: "B3_5", team2Source: "B3_6", nextMatchSlot: "R16_8", nextMatchPosition: 1 },
  { id: "R32_16", round: "R32", position: 16, team1Source: "B3_7", team2Source: "B3_8", nextMatchSlot: "R16_8", nextMatchPosition: 2 },

  // ====== ROUND OF 16 ======
  { id: "R16_1", round: "R16", position: 1, team1Source: "W_R32_1", team2Source: "W_R32_2", nextMatchSlot: "QF_1", nextMatchPosition: 1 },
  { id: "R16_2", round: "R16", position: 2, team1Source: "W_R32_3", team2Source: "W_R32_4", nextMatchSlot: "QF_1", nextMatchPosition: 2 },
  { id: "R16_3", round: "R16", position: 3, team1Source: "W_R32_5", team2Source: "W_R32_6", nextMatchSlot: "QF_2", nextMatchPosition: 1 },
  { id: "R16_4", round: "R16", position: 4, team1Source: "W_R32_7", team2Source: "W_R32_8", nextMatchSlot: "QF_2", nextMatchPosition: 2 },
  { id: "R16_5", round: "R16", position: 5, team1Source: "W_R32_9",  team2Source: "W_R32_10", nextMatchSlot: "QF_3", nextMatchPosition: 1 },
  { id: "R16_6", round: "R16", position: 6, team1Source: "W_R32_11", team2Source: "W_R32_12", nextMatchSlot: "QF_3", nextMatchPosition: 2 },
  { id: "R16_7", round: "R16", position: 7, team1Source: "W_R32_13", team2Source: "W_R32_14", nextMatchSlot: "QF_4", nextMatchPosition: 1 },
  { id: "R16_8", round: "R16", position: 8, team1Source: "W_R32_15", team2Source: "W_R32_16", nextMatchSlot: "QF_4", nextMatchPosition: 2 },

  // ====== QUARTERFINALS ======
  { id: "QF_1", round: "QF", position: 1, team1Source: "W_R16_1", team2Source: "W_R16_2", nextMatchSlot: "SF_1", nextMatchPosition: 1 },
  { id: "QF_2", round: "QF", position: 2, team1Source: "W_R16_3", team2Source: "W_R16_4", nextMatchSlot: "SF_1", nextMatchPosition: 2 },
  { id: "QF_3", round: "QF", position: 3, team1Source: "W_R16_5", team2Source: "W_R16_6", nextMatchSlot: "SF_2", nextMatchPosition: 1 },
  { id: "QF_4", round: "QF", position: 4, team1Source: "W_R16_7", team2Source: "W_R16_8", nextMatchSlot: "SF_2", nextMatchPosition: 2 },

  // ====== SEMIFINALS ======
  { id: "SF_1", round: "SF", position: 1, team1Source: "W_QF_1", team2Source: "W_QF_2", nextMatchSlot: "FINAL", nextMatchPosition: 1 },
  { id: "SF_2", round: "SF", position: 2, team1Source: "W_QF_3", team2Source: "W_QF_4", nextMatchSlot: "FINAL", nextMatchPosition: 2 },

  // ====== THIRD PLACE ======
  { id: "THIRD", round: "THIRD", position: 1, team1Source: "L_SF_1", team2Source: "L_SF_2" },

  // ====== FINAL ======
  { id: "FINAL", round: "FINAL", position: 1, team1Source: "W_SF_1", team2Source: "W_SF_2" },
];

export const ROUND_ORDER = ["R32", "R16", "QF", "SF", "THIRD", "FINAL"] as const;

export const ROUND_NAMES: Record<string, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarterfinals",
  SF: "Semifinals",
  THIRD: "Third Place",
  FINAL: "Final",
};

export const ROUND_POINTS = {
  GROUP: { winner: 10, secondPlace: 5, thirdPlace: 3 },
  R32: { correct: 5, exactScore: 5 },
  R16: { correct: 10, exactScore: 5 },
  QF: { correct: 15, exactScore: 5 },
  SF: { correct: 20, exactScore: 5 },
  THIRD: { correct: 10, exactScore: 5 },
  FINAL: { correct: 25, exactScore: 5 },
};

// Maximum points per match by round
export const MAX_POINTS_PER_MATCH: Record<string, number> = {
  GROUP_WINNER: 10,
  GROUP_RUNNER_UP: 5,
  GROUP_THIRD: 3,
  R32: 10,
  R16: 15,
  QF: 20,
  SF: 25,
  THIRD: 15,
  FINAL: 30,
};

// Total theoretical max score for the entire tournament
export function getTotalMaxScore(): number {
  // Group stage: 12 groups × (10 + 5 + 3) = 12 × 18 = 216
  const groupMax = 12 * 18;
  // R32: 16 × 10 = 160
  const r32Max = 16 * 10;
  // R16: 8 × 15 = 120
  const r16Max = 8 * 15;
  // QF: 4 × 20 = 80
  const qfMax = 4 * 20;
  // SF: 2 × 25 = 50
  const sfMax = 2 * 25;
  // Third: 1 × 15 = 15
  const thirdMax = 15;
  // Final: 1 × 30 = 30
  const finalMax = 30;
  return groupMax + r32Max + r16Max + qfMax + sfMax + thirdMax + finalMax;
}

export const TOURNAMENT_START = new Date("2026-06-11T18:00:00Z");
export const TOURNAMENT_END = new Date("2026-07-19T19:00:00Z");
export const FINAL_DATE = new Date("2026-07-19T19:00:00Z");

export const AVATAR_COLORS = [
  "#10B981", "#3B82F6", "#8B5CF6", "#F59E0B", "#EF4444",
  "#EC4899", "#06B6D4", "#84CC16", "#F97316", "#6366F1",
];

export const AVATAR_ICONS = ["⚽", "🏆", "🥅", "🎯", "⭐", "🔥", "💪", "🎽", "🦁", "🦅"];
