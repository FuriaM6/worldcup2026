"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import Link from "next/link";
import { Share2, Edit, Trophy, ArrowLeft } from "lucide-react";
import { TEAMS, BRACKET_STRUCTURE, ROUND_NAMES, type Team } from "@/lib/data";
import { resolveTeamSource, type GroupStandings } from "@/lib/bracketLogic";
import { TeamFlag } from "@/components/shared/TeamFlag";
import { cn } from "@/lib/utils";

interface BracketData {
  id: string;
  userId: string;
  currentScore: number;
  maxPossibleScore: number;
  user: { displayName: string; avatarColor: string; avatarIcon: string };
  groupPredictions: Array<{
    groupId: string;
    firstPlaceId: string;
    secondPlaceId: string;
    thirdPlaceId: string;
    fourthPlaceId: string;
  }>;
  knockoutPredictions: Array<{
    matchSlot: string;
    winnerId: string;
    winnerScore: number;
    loserScore: number;
    pointsEarned: number;
    isResolved: boolean;
  }>;
}

function VisualMatchCard({
  slotId,
  team1,
  team2,
  winner,
  winnerScore,
  loserScore,
  isResolved,
  pointsEarned,
}: {
  slotId: string;
  team1: Team | null;
  team2: Team | null;
  winner: Team | null;
  winnerScore: number;
  loserScore: number;
  isResolved: boolean;
  pointsEarned: number;
}) {
  const isFinal = slotId === "FINAL";

  return (
    <div className={cn(
      "match-card w-48 flex-shrink-0 relative overflow-visible",
      isFinal && "border-yellow-500/40 shadow-xl shadow-yellow-500/10",
      isResolved && pointsEarned > 0 && "border-emerald-500/40",
      isResolved && pointsEarned === 0 && "border-red-500/20 opacity-70",
    )}>
      {/* Points badge */}
      {isResolved && (
        <div className={cn(
          "absolute -top-2.5 -right-2.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-black border",
          pointsEarned > 0
            ? "bg-emerald-500 text-white border-emerald-400"
            : "bg-red-500/30 text-red-400 border-red-500/50"
        )}>
          {pointsEarned > 0 ? `+${pointsEarned}` : "✗"}
        </div>
      )}

      {/* Team rows */}
      <div className={cn(
        "px-3 py-2.5 border-b border-white/5 flex items-center gap-2",
        winner?.id === team1?.id ? "bg-emerald-500/15" : ""
      )}>
        <TeamFlag team={team1 || null as any} size="sm" />
        <span className="text-xs font-semibold text-white truncate flex-1">
          {team1?.shortName ?? "TBD"}
        </span>
        {winner?.id === team1?.id && (
          <span className="text-xs text-white/50 tabular-nums">{winnerScore}-{loserScore}</span>
        )}
      </div>

      <div className="px-3 py-1 flex items-center justify-center border-b border-white/5 bg-white/3">
        <span className="text-xs text-white/20 font-bold">VS</span>
      </div>

      <div className={cn(
        "px-3 py-2.5 flex items-center gap-2",
        winner?.id === team2?.id ? "bg-emerald-500/15" : ""
      )}>
        <TeamFlag team={team2 || null as any} size="sm" />
        <span className="text-xs font-semibold text-white truncate flex-1">
          {team2?.shortName ?? "TBD"}
        </span>
        {winner?.id === team2?.id && (
          <span className="text-xs text-white/50 tabular-nums">{winnerScore}-{loserScore}</span>
        )}
      </div>
    </div>
  );
}

export default function BracketViewPage() {
  const { userId } = useParams<{ userId: string }>();
  const [bracket, setBracket] = useState<BracketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("wc2026_user");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        setIsOwner(user.id === userId);
      } catch {}
    }
  }, [userId]);

  useEffect(() => {
    fetch(`/api/brackets?userId=${userId}`)
      .then(r => r.json())
      .then(data => setBracket(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [userId]);

  function copyShareLink() {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-white/50 text-lg animate-pulse">Loading bracket...</div>
      </div>
    );
  }

  if (!bracket) {
    return (
      <div className="min-h-screen pt-20 flex flex-col items-center justify-center gap-6">
        <div className="text-white/50 text-lg">Bracket not found</div>
        <Link href="/bracket/create" className="btn-primary">Create Bracket</Link>
      </div>
    );
  }

  // Build group standings
  const groupStandings: GroupStandings = {};
  for (const gp of bracket.groupPredictions) {
    groupStandings[gp.groupId] = {
      first: gp.firstPlaceId,
      second: gp.secondPlaceId,
      third: gp.thirdPlaceId,
      fourth: gp.fourthPlaceId,
    };
  }

  // Build knockout maps
  const knockoutWinners: Record<string, string> = {};
  const knockoutMap: Record<string, { winnerId: string; winnerScore: number; loserScore: number; pointsEarned: number; isResolved: boolean }> = {};
  for (const kp of bracket.knockoutPredictions) {
    knockoutWinners[kp.matchSlot] = kp.winnerId;
    knockoutMap[kp.matchSlot] = kp;
  }

  function getTeam(source: string): Team | null {
    const id = resolveTeamSource(source, groupStandings, knockoutWinners);
    return id ? (TEAMS.find(t => t.id === id) ?? null) : null;
  }

  const champion = knockoutMap["FINAL"]?.winnerId
    ? TEAMS.find(t => t.id === knockoutMap["FINAL"].winnerId) ?? null
    : null;

  const rounds = [
    { id: "R32", slots: BRACKET_STRUCTURE.filter(s => s.round === "R32") },
    { id: "R16", slots: BRACKET_STRUCTURE.filter(s => s.round === "R16") },
    { id: "QF", slots: BRACKET_STRUCTURE.filter(s => s.round === "QF") },
    { id: "SF", slots: BRACKET_STRUCTURE.filter(s => s.round === "SF") },
    { id: "THIRD", slots: BRACKET_STRUCTURE.filter(s => s.round === "THIRD") },
    { id: "FINAL", slots: BRACKET_STRUCTURE.filter(s => s.round === "FINAL") },
  ];

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container mx-auto px-4">
        {/* Back */}
        <Link href="/leaderboard" className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Back to Leaderboard
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{
                backgroundColor: bracket.user.avatarColor + "33",
                border: `2px solid ${bracket.user.avatarColor}`,
              }}
            >
              {bracket.user.avatarIcon}
            </div>
            <div>
              <h1 className="text-3xl font-black text-white">{bracket.user.displayName}</h1>
              <p className="text-white/40 text-sm">World Cup 2026 Bracket</p>
            </div>
          </div>

          {/* Score summary */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="glass-card px-4 py-3 text-center min-w-[80px]">
              <div className="text-2xl font-black text-emerald-400">{bracket.currentScore}</div>
              <div className="text-xs text-white/40">Current</div>
            </div>
            <div className="glass-card px-4 py-3 text-center min-w-[80px]">
              <div className="text-2xl font-black text-yellow-400">{bracket.maxPossibleScore}</div>
              <div className="text-xs text-white/40">Max Possible</div>
            </div>
            {champion && (
              <div className="glass-card px-4 py-3 flex items-center gap-3">
                <div className="text-3xl">{champion.flag}</div>
                <div>
                  <div className="text-xs text-yellow-400 font-semibold">Champion Pick</div>
                  <div className="text-sm font-bold text-white">{champion.shortName}</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={copyShareLink}
            className="glass px-4 py-2 rounded-xl flex items-center gap-2 text-sm hover:bg-white/10 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            {copied ? "Copied!" : "Share Bracket"}
          </button>
          {isOwner && (
            <Link href="/bracket/create" className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
              <Edit className="w-4 h-4" />
              Edit Bracket
            </Link>
          )}
        </div>

        {/* Bracket visualization */}
        <div className="overflow-x-auto pb-6">
          <div className="flex gap-8 min-w-max">
            {rounds.map(({ id, slots }) => (
              <div key={id} className="flex flex-col gap-4">
                <h3 className={cn(
                  "text-xs font-bold uppercase tracking-widest text-center mb-2",
                  id === "FINAL" ? "text-yellow-400" : "text-white/40"
                )}>
                  {ROUND_NAMES[id]}
                </h3>
                <div className={cn(
                  "flex flex-col gap-3",
                  id === "R32" ? "gap-2" : id === "R16" ? "gap-4" : id === "QF" ? "gap-8" : id === "SF" ? "gap-20" : "gap-4"
                )}>
                  {slots.map((slot) => {
                    const team1 = getTeam(slot.team1Source);
                    const team2 = getTeam(slot.team2Source);
                    const kp = knockoutMap[slot.id];
                    const winner = kp?.winnerId ? TEAMS.find(t => t.id === kp.winnerId) ?? null : null;
                    return (
                      <VisualMatchCard
                        key={slot.id}
                        slotId={slot.id}
                        team1={team1}
                        team2={team2}
                        winner={winner}
                        winnerScore={kp?.winnerScore ?? 0}
                        loserScore={kp?.loserScore ?? 0}
                        isResolved={kp?.isResolved ?? false}
                        pointsEarned={kp?.pointsEarned ?? 0}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Group Stage Summary */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Group Stage Predictions
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {bracket.groupPredictions.sort((a, b) => a.groupId.localeCompare(b.groupId)).map((gp) => {
              const teams = [gp.firstPlaceId, gp.secondPlaceId, gp.thirdPlaceId, gp.fourthPlaceId];
              const labels = ["🥇", "🥈", "🥉", "4th"];
              return (
                <div key={gp.groupId} className="glass-card p-3">
                  <div className="text-xs font-bold text-white/50 uppercase mb-2">Group {gp.groupId}</div>
                  <div className="space-y-1">
                    {teams.map((teamId, i) => {
                      const team = TEAMS.find(t => t.id === teamId);
                      return (
                        <div key={i} className="flex items-center gap-1.5 text-xs">
                          <span className="text-white/30 w-5 flex-shrink-0">{labels[i]}</span>
                          {team ? (
                            <>
                              <span>{team.flag}</span>
                              <span className="text-white truncate">{team.shortName}</span>
                            </>
                          ) : (
                            <span className="text-white/20">—</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
