"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { RefreshCw, Trophy, Zap, Target, Crown } from "lucide-react";
import { TEAMS } from "@/lib/data";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  displayName: string;
  avatarColor: string;
  avatarIcon: string;
  currentScore: number;
  maxPossibleScore: number;
  remainingPossible: number;
  championPredictionId: string | null;
  exactScores: number;
  correctPredictions: number;
  hasSubmitted: boolean;
}

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  alive: { label: "Still Alive", color: "status-alive", icon: "🟢" },
  can_win: { label: "Can Still Win!", color: "status-can-win", icon: "⚡" },
  needs_miracle: { label: "Needs a Miracle", color: "status-miracle", icon: "🙏" },
  eliminated: { label: "Mathematically Eliminated", color: "status-eliminated", icon: "💀" },
};

function getStatus(entry: LeaderboardEntry): { label: string; color: string; icon: string } {
  if (entry.remainingPossible === 0) return STATUS_MAP.eliminated;
  if (entry.remainingPossible < 20) return STATUS_MAP.needs_miracle;
  if (entry.remainingPossible >= 80) return STATUS_MAP.can_win;
  return STATUS_MAP.alive;
}

function PodiumCard({
  entry,
  place,
}: {
  entry: LeaderboardEntry;
  place: 1 | 2 | 3;
}) {
  const heights = { 1: "h-40", 2: "h-32", 3: "h-24" };
  const labels = { 1: "🥇", 2: "🥈", 3: "🥉" };
  const baseColors = {
    1: "podium-gold",
    2: "podium-silver",
    3: "podium-bronze",
  };
  const champion = entry.championPredictionId
    ? TEAMS.find(t => t.id === entry.championPredictionId)
    : null;
  const status = getStatus(entry);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: place * 0.1, duration: 0.5, type: "spring" }}
      className={cn(
        "glass-card border flex flex-col items-center p-6 text-center",
        place === 1 ? "mt-0 order-2" : place === 2 ? "mt-8 order-1" : "mt-16 order-3",
        baseColors[place]
      )}
    >
      {/* Place badge */}
      <div className="text-4xl mb-3">{labels[place]}</div>

      {/* Avatar */}
      <div
        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-3 shadow-lg"
        style={{
          backgroundColor: entry.avatarColor + "33",
          border: `3px solid ${entry.avatarColor}`,
          boxShadow: `0 0 20px ${entry.avatarColor}44`,
        }}
      >
        {entry.avatarIcon}
      </div>

      {/* Name */}
      <div className="font-black text-white text-lg mb-1 truncate max-w-full">{entry.displayName}</div>

      {/* Score */}
      <div className="text-3xl font-black mb-1" style={{ color: entry.avatarColor }}>
        {entry.currentScore}
      </div>
      <div className="text-xs text-white/40 mb-3">points</div>

      {/* Max score */}
      <div className="text-xs text-white/50 mb-2">
        Max: <span className="text-yellow-400 font-bold">{entry.maxPossibleScore}</span>
      </div>

      {/* Champion */}
      {champion && (
        <div className="flex items-center gap-1.5 text-xs text-white/60 mt-1">
          <span>{champion.flag}</span>
          <span>{champion.shortName}</span>
        </div>
      )}

      {/* Status */}
      <div className={cn(
        "mt-3 px-2 py-1 rounded-full text-xs font-semibold border",
        status.color
      )}>
        {status.icon} {status.label}
      </div>
    </motion.div>
  );
}

function LeaderboardRow({
  entry,
  index,
  isCurrentUser,
}: {
  entry: LeaderboardEntry;
  index: number;
  isCurrentUser: boolean;
}) {
  const champion = entry.championPredictionId
    ? TEAMS.find(t => t.id === entry.championPredictionId)
    : null;
  const status = getStatus(entry);
  const maxPercent = entry.maxPossibleScore > 0
    ? Math.round((entry.currentScore / entry.maxPossibleScore) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className={cn(
        "flex items-center gap-4 px-4 py-4 border-b border-white/5 hover:bg-white/5 transition-all",
        isCurrentUser && "bg-emerald-500/5 border-l-2 border-l-emerald-500 pl-3"
      )}
    >
      {/* Rank */}
      <div className="w-8 text-center flex-shrink-0">
        {entry.rank <= 3 ? (
          <span className="text-lg">
            {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : "🥉"}
          </span>
        ) : (
          <span className="text-white/40 font-bold text-sm">{entry.rank}</span>
        )}
      </div>

      {/* Avatar */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{
          backgroundColor: entry.avatarColor + "22",
          border: `1.5px solid ${entry.avatarColor}55`,
        }}
      >
        {entry.avatarIcon}
      </div>

      {/* Name + champion */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-white truncate">{entry.displayName}</span>
          {isCurrentUser && (
            <span className="text-xs bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full border border-emerald-500/30 flex-shrink-0">
              You
            </span>
          )}
        </div>
        {champion && (
          <div className="flex items-center gap-1 text-xs text-white/40 mt-0.5">
            <span>{champion.flag}</span>
            <span>{champion.shortName}</span>
          </div>
        )}
      </div>

      {/* Stats - hidden on small screens */}
      <div className="hidden lg:flex items-center gap-6 text-sm flex-shrink-0">
        <div className="text-center w-16">
          <div className="font-bold text-white">{entry.correctPredictions}</div>
          <div className="text-xs text-white/30">Correct</div>
        </div>
        <div className="text-center w-16">
          <div className="font-bold text-white">{entry.exactScores}</div>
          <div className="text-xs text-white/30">Exact Score</div>
        </div>
      </div>

      {/* Progress bar + scores */}
      <div className="flex flex-col items-end gap-1 flex-shrink-0 min-w-[140px]">
        <div className="flex items-baseline gap-1">
          <span className="font-black text-white text-lg">{entry.currentScore}</span>
          <span className="text-white/30 text-xs">/ max {entry.maxPossibleScore}</span>
        </div>
        {/* Progress bar */}
        <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500"
            style={{ width: `${maxPercent}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className={cn(
            "text-xs px-2 py-0.5 rounded-full border font-medium",
            status.color
          )}>
            {status.icon} {status.label}
          </span>
        </div>
      </div>

      {/* View bracket */}
      <Link
        href={`/bracket/${entry.userId}`}
        className="hidden md:flex items-center gap-1 text-xs text-white/30 hover:text-emerald-400 transition-colors flex-shrink-0"
      >
        <Target className="w-3 h-3" />
        View
      </Link>
    </motion.div>
  );
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "alive">("all");

  useEffect(() => {
    const saved = localStorage.getItem("wc2026_user");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        setCurrentUserId(user.id);
      } catch {}
    }
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/leaderboard");
      const data = await res.json();
      if (Array.isArray(data)) setEntries(data);
    } catch (e) {
      console.error(e);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
    // Poll every 30 seconds
    const interval = setInterval(fetchLeaderboard, 30000);
    return () => clearInterval(interval);
  }, [fetchLeaderboard]);

  const top3 = entries.slice(0, 3);
  const remaining = entries.slice(3);
  const filtered = filter === "alive"
    ? remaining.filter(e => e.remainingPossible > 0)
    : remaining;

  const submittedCount = entries.filter(e => e.hasSubmitted).length;

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-white/50 animate-pulse">Loading leaderboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-5xl font-black text-white mb-3">
              <span className="gradient-text-gold">Leaderboard</span>
            </h1>
            <p className="text-white/40">
              {submittedCount} player{submittedCount !== 1 ? "s" : ""} competing · Updates live
            </p>
          </motion.div>

          {/* Live indicator */}
          <div className="flex items-center justify-center gap-2 mt-3">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Live</span>
            <button
              onClick={fetchLeaderboard}
              disabled={refreshing}
              className="ml-2 p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            >
              <RefreshCw className={cn("w-3.5 h-3.5", refreshing && "animate-spin")} />
            </button>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-24">
            <div className="text-6xl mb-6">🏆</div>
            <h2 className="text-2xl font-bold text-white mb-3">No brackets yet!</h2>
            <p className="text-white/50 mb-8">Be the first to enter the challenge.</p>
            <Link href="/bracket/create" className="btn-gold inline-flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Create My Bracket
            </Link>
          </div>
        ) : (
          <>
            {/* Podium */}
            {top3.length > 0 && (
              <div className="mb-12">
                <div className="flex justify-center items-end gap-4 max-w-2xl mx-auto">
                  {top3[1] && <PodiumCard entry={top3[1]} place={2} />}
                  {top3[0] && <PodiumCard entry={top3[0]} place={1} />}
                  {top3[2] && <PodiumCard entry={top3[2]} place={3} />}
                </div>
              </div>
            )}

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="glass-card p-4 text-center">
                <Trophy className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                <div className="text-xl font-black text-white">{entries[0]?.currentScore ?? 0}</div>
                <div className="text-xs text-white/40">Leader Score</div>
              </div>
              <div className="glass-card p-4 text-center">
                <Zap className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
                <div className="text-xl font-black text-white">{entries.filter(e => e.remainingPossible > 0).length}</div>
                <div className="text-xs text-white/40">Still Alive</div>
              </div>
              <div className="glass-card p-4 text-center">
                <Crown className="w-5 h-5 text-indigo-400 mx-auto mb-2" />
                <div className="text-xl font-black text-white">{submittedCount}</div>
                <div className="text-xs text-white/40">Players</div>
              </div>
            </div>

            {/* Filter */}
            <div className="flex items-center gap-3 mb-4">
              <span className="text-white/40 text-sm">Show:</span>
              {[
                { id: "all", label: "All Players" },
                { id: "alive", label: "Still Alive" },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id as any)}
                  className={cn(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-colors",
                    filter === f.id
                      ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                      : "text-white/40 hover:text-white glass"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Table header */}
            <div className="glass-card overflow-hidden">
              <div className="px-4 py-2 border-b border-white/10 flex items-center gap-4 text-xs text-white/30 uppercase tracking-wider">
                <span className="w-8">Rank</span>
                <span className="w-9 flex-shrink-0" />
                <span className="flex-1">Player</span>
                <div className="hidden lg:flex items-center gap-6">
                  <span className="w-16 text-center">Correct</span>
                  <span className="w-16 text-center">Exact</span>
                </div>
                <span className="w-36">Score / Max</span>
                <span className="hidden md:block w-12" />
              </div>

              {/* Top 3 in table too */}
              {entries.slice(0, 3).map((entry, i) => (
                <LeaderboardRow
                  key={entry.userId}
                  entry={entry}
                  index={i}
                  isCurrentUser={entry.userId === currentUserId}
                />
              ))}

              {/* Separator */}
              {filtered.length > 0 && (
                <div className="px-4 py-2 bg-white/2 border-b border-white/10">
                  <span className="text-xs text-white/20 uppercase tracking-wider">Chasing the podium</span>
                </div>
              )}

              {/* Rest of the table */}
              <AnimatePresence>
                {filtered.map((entry, i) => (
                  <LeaderboardRow
                    key={entry.userId}
                    entry={entry}
                    index={i + 3}
                    isCurrentUser={entry.userId === currentUserId}
                  />
                ))}
              </AnimatePresence>

              {filtered.length === 0 && entries.length > 3 && (
                <div className="px-4 py-8 text-center text-white/30 text-sm">
                  Everyone else has been eliminated 💀
                </div>
              )}
            </div>

            {/* Current user callout if not in top */}
            {currentUserId && !entries.slice(0, 3).find(e => e.userId === currentUserId) && (
              <div className="mt-4">
                {entries.find(e => e.userId === currentUserId) ? (
                  <div className="glass-card border-emerald-500/20 p-4 flex items-center justify-between">
                    <span className="text-white/60 text-sm">Your position:</span>
                    <span className="text-emerald-400 font-bold">
                      #{entries.find(e => e.userId === currentUserId)?.rank} — {entries.find(e => e.userId === currentUserId)?.currentScore} pts
                    </span>
                  </div>
                ) : (
                  <div className="glass-card p-4 text-center">
                    <p className="text-white/50 text-sm mb-3">You haven&apos;t submitted a bracket yet!</p>
                    <Link href="/bracket/create" className="btn-primary text-sm inline-flex items-center gap-2">
                      <Trophy className="w-4 h-4" />
                      Create My Bracket
                    </Link>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
