"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getTeamById } from "@/lib/data";
import { TeamFlag } from "@/components/shared/TeamFlag";
import { Trophy } from "lucide-react";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarColor: string;
  avatarIcon: string;
  currentScore: number;
  maxPossibleScore: number;
  championPredictionId: string | null;
}

// Demo data for before any entries exist
const DEMO_ENTRIES: LeaderboardEntry[] = [
  { rank: 1, userId: "1", displayName: "PredictionKing", avatarColor: "#F59E0B", avatarIcon: "🏆", currentScore: 127, maxPossibleScore: 287, championPredictionId: "bra" },
  { rank: 2, userId: "2", displayName: "SoccerWizard", avatarColor: "#10B981", avatarIcon: "⚽", currentScore: 118, maxPossibleScore: 253, championPredictionId: "fra" },
  { rank: 3, userId: "3", displayName: "GoalGuru", avatarColor: "#6366F1", avatarIcon: "🎯", currentScore: 104, maxPossibleScore: 244, championPredictionId: "arg" },
  { rank: 4, userId: "4", displayName: "TacticsNerd", avatarColor: "#EF4444", avatarIcon: "🔥", currentScore: 98, maxPossibleScore: 198, championPredictionId: "eng" },
  { rank: 5, userId: "5", displayName: "OfficeChamp", avatarColor: "#8B5CF6", avatarIcon: "💪", currentScore: 91, maxPossibleScore: 171, championPredictionId: "esp" },
];

export function LeaderboardPreview() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setEntries(data.slice(0, 5));
        } else {
          setEntries(DEMO_ENTRIES);
        }
      })
      .catch(() => setEntries(DEMO_ENTRIES))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="glass-card p-8 space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-14 rounded-lg shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-400" />
          Top Players
        </h3>
        <span className="text-white/40 text-xs">Live Rankings</span>
      </div>
      <div className="divide-y divide-white/5">
        {entries.map((entry, i) => {
          const champion = entry.championPredictionId ? getTeamById(entry.championPredictionId) : null;
          return (
            <motion.div
              key={entry.userId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="flex items-center gap-4 px-6 py-4 hover:bg-white/5 transition-colors"
            >
              {/* Rank */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0 ${
                i === 0 ? "bg-yellow-400/20 text-yellow-400" :
                i === 1 ? "bg-gray-400/20 text-gray-400" :
                i === 2 ? "bg-orange-600/20 text-orange-400" :
                "bg-white/10 text-white/50"
              }`}>
                {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : entry.rank}
              </div>

              {/* Avatar */}
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-lg flex-shrink-0"
                style={{ backgroundColor: entry.avatarColor + "33", border: `2px solid ${entry.avatarColor}66` }}
              >
                {entry.avatarIcon}
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-white truncate">{entry.displayName}</div>
                {champion && (
                  <div className="flex items-center gap-1 text-xs text-white/40">
                    <span>Backing</span>
                    <span>{champion.flag}</span>
                    <span>{champion.shortName}</span>
                  </div>
                )}
              </div>

              {/* Score */}
              <div className="text-right flex-shrink-0">
                <div className="font-black text-white">{entry.currentScore}</div>
                <div className="text-xs text-white/40">pts</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
