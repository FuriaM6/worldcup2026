"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { ChevronRight, ChevronLeft, Trophy, User, Check, Loader2, Save } from "lucide-react";
import { getGroups, TEAMS, AVATAR_COLORS, AVATAR_ICONS, BRACKET_STRUCTURE, type Team } from "@/lib/data";
import { resolveTeamSource, getBestThirdPlaceTeams, type GroupStandings } from "@/lib/bracketLogic";
import { TeamFlag, TeamRow } from "@/components/shared/TeamFlag";
import { cn } from "@/lib/utils";

// ---- Step 1: User identity ----
function StepIdentity({
  displayName, setDisplayName,
  avatarColor, setAvatarColor,
  avatarIcon, setAvatarIcon,
}: {
  displayName: string; setDisplayName: (v: string) => void;
  avatarColor: string; setAvatarColor: (v: string) => void;
  avatarIcon: string; setAvatarIcon: (v: string) => void;
}) {
  return (
    <div className="max-w-md mx-auto space-y-8">
      <div className="text-center">
        <div
          className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center text-4xl shadow-2xl"
          style={{ backgroundColor: avatarColor + "33", border: `3px solid ${avatarColor}` }}
        >
          {avatarIcon}
        </div>
        <h2 className="text-2xl font-black text-white">Who Are You?</h2>
        <p className="text-white/50 text-sm mt-1">No password needed — just your name</p>
      </div>

      {/* Name input */}
      <div>
        <label className="block text-sm font-semibold text-white/70 mb-2">Display Name</label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value.slice(0, 30))}
          placeholder="e.g. SoccerWizard99"
          maxLength={30}
          className="w-full bg-white/8 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-emerald-500 focus:bg-white/12 transition-all text-lg"
        />
        <p className="text-xs text-white/30 mt-1">{displayName.length}/30 characters</p>
      </div>

      {/* Avatar icon */}
      <div>
        <label className="block text-sm font-semibold text-white/70 mb-3">Pick Your Icon</label>
        <div className="flex flex-wrap gap-3">
          {AVATAR_ICONS.map((icon) => (
            <button
              key={icon}
              onClick={() => setAvatarIcon(icon)}
              className={cn(
                "w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition-all border-2",
                avatarIcon === icon
                  ? "border-emerald-500 bg-emerald-500/20 scale-110 shadow-lg shadow-emerald-500/30"
                  : "border-white/10 bg-white/5 hover:border-white/30 hover:scale-105"
              )}
            >
              {icon}
            </button>
          ))}
        </div>
      </div>

      {/* Avatar color */}
      <div>
        <label className="block text-sm font-semibold text-white/70 mb-3">Pick Your Color</label>
        <div className="flex flex-wrap gap-3">
          {AVATAR_COLORS.map((color) => (
            <button
              key={color}
              onClick={() => setAvatarColor(color)}
              className={cn(
                "w-10 h-10 rounded-full transition-all border-2",
                avatarColor === color
                  ? "scale-125 shadow-lg border-white"
                  : "border-transparent hover:scale-110"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// ---- Step 2: Group Stage Predictions ----
function GroupCard({
  group, standings, onChange,
}: {
  group: { id: string; name: string; teams: Team[] };
  standings: string[];
  onChange: (groupId: string, newOrder: string[]) => void;
}) {
  const [localOrder, setLocalOrder] = useState(standings);

  useEffect(() => {
    setLocalOrder(standings);
  }, [standings]);

  function moveUp(index: number) {
    if (index === 0) return;
    const newOrder = [...localOrder];
    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
    setLocalOrder(newOrder);
    onChange(group.id, newOrder);
  }

  function moveDown(index: number) {
    if (index === localOrder.length - 1) return;
    const newOrder = [...localOrder];
    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
    setLocalOrder(newOrder);
    onChange(group.id, newOrder);
  }

  const PLACE_LABELS = ["🥇 1st", "🥈 2nd", "🥉 3rd (may qualify)", "4th"];
  const PLACE_COLORS = [
    "border-l-yellow-400",
    "border-l-gray-400",
    "border-l-orange-400",
    "border-l-white/10",
  ];

  return (
    <div className="glass-card overflow-hidden">
      <div className="px-4 py-3 bg-white/5 border-b border-white/10">
        <h3 className="font-bold text-white text-sm">Group {group.id}</h3>
      </div>
      <div className="p-3 space-y-1">
        {localOrder.map((teamId, idx) => {
          const team = TEAMS.find(t => t.id === teamId);
          if (!team) return null;
          return (
            <div
              key={teamId}
              className={cn(
                "flex items-center gap-2 p-2 rounded-lg border-l-4 bg-white/3 hover:bg-white/6 transition-colors",
                PLACE_COLORS[idx]
              )}
            >
              <span className="text-xs text-white/40 w-24 flex-shrink-0">{PLACE_LABELS[idx]}</span>
              <TeamFlag team={team} size="sm" />
              <span className="text-sm text-white flex-1 truncate">{team.shortName}</span>
              <div className="flex gap-1 flex-shrink-0">
                <button
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed text-white text-xs flex items-center justify-center transition-colors"
                >↑</button>
                <button
                  onClick={() => moveDown(idx)}
                  disabled={idx === localOrder.length - 1}
                  className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 disabled:opacity-20 disabled:cursor-not-allowed text-white text-xs flex items-center justify-center transition-colors"
                >↓</button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="px-3 pb-3">
        <div className="text-xs text-white/30 flex gap-3">
          <span>✓ Top 2 advance</span>
          <span>· 3rd may advance (best 8)</span>
        </div>
      </div>
    </div>
  );
}

function StepGroups({
  groupPredictions,
  setGroupPredictions,
}: {
  groupPredictions: Record<string, string[]>;
  setGroupPredictions: (p: Record<string, string[]>) => void;
}) {
  const groups = getGroups();

  const handleChange = useCallback((groupId: string, newOrder: string[]) => {
    setGroupPredictions({ ...groupPredictions, [groupId]: newOrder });
  }, [groupPredictions, setGroupPredictions]);

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-white">Group Stage Predictions</h2>
        <p className="text-white/50 text-sm mt-1">Rank each group's teams using ↑↓ arrows</p>
        <p className="text-white/40 text-xs mt-1">Top 2 qualify · Best 8 third-place teams also advance</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {groups.map((group) => (
          <GroupCard
            key={group.id}
            group={group}
            standings={groupPredictions[group.id] ?? group.teams.map(t => t.id)}
            onChange={handleChange}
          />
        ))}
      </div>
    </div>
  );
}

// ---- Step 3: Knockout Stage ----
interface KnockoutPred {
  winnerId: string;
  winnerScore: number;
  loserScore: number;
}

function MatchCard({
  slotId,
  round,
  team1Id,
  team2Id,
  prediction,
  onPick,
}: {
  slotId: string;
  round: string;
  team1Id: string | null;
  team2Id: string | null;
  prediction?: KnockoutPred;
  onPick: (slotId: string, winnerId: string, winnerScore: number, loserScore: number) => void;
}) {
  const team1 = team1Id ? TEAMS.find(t => t.id === team1Id) : null;
  const team2 = team2Id ? TEAMS.find(t => t.id === team2Id) : null;
  const winner = prediction?.winnerId ? TEAMS.find(t => t.id === prediction.winnerId) : null;

  const [scoreA, setScoreA] = useState(prediction?.winnerScore ?? 1);
  const [scoreB, setScoreB] = useState(prediction?.loserScore ?? 0);

  useEffect(() => {
    setScoreA(prediction?.winnerScore ?? 1);
    setScoreB(prediction?.loserScore ?? 0);
  }, [prediction]);

  function pickTeam(teamId: string) {
    onPick(slotId, teamId, scoreA, scoreB);
  }

  function updateScore(which: "a" | "b", val: string) {
    const n = Math.max(0, Math.min(20, parseInt(val) || 0));
    if (which === "a") {
      setScoreA(n);
      if (prediction?.winnerId) onPick(slotId, prediction.winnerId, n, scoreB);
    } else {
      setScoreB(n);
      if (prediction?.winnerId) onPick(slotId, prediction.winnerId, scoreA, n);
    }
  }

  const bothTeams = team1 && team2;

  return (
    <div className={cn(
      "match-card w-44 flex-shrink-0",
      prediction?.winnerId ? "match-card-active" : "",
      !bothTeams ? "opacity-50" : ""
    )}>
      {/* Team 1 */}
      <button
        onClick={() => team1 && pickTeam(team1.id)}
        disabled={!bothTeams}
        className={cn(
          "w-full px-3 py-2.5 flex items-center gap-2 transition-all border-b border-white/5 hover:bg-white/8",
          winner?.id === team1?.id ? "bg-emerald-500/15" : ""
        )}
      >
        <TeamFlag team={team1 || null as any} size="sm" />
        <span className="text-xs font-semibold text-white truncate flex-1 text-left">
          {team1 ? team1.shortName : "TBD"}
        </span>
        {winner?.id === team1?.id && <span className="text-emerald-400 text-xs flex-shrink-0">●</span>}
      </button>

      {/* VS divider with score inputs */}
      <div className="px-3 py-2 flex items-center justify-between bg-white/3 border-b border-white/5">
        <span className="text-xs text-white/30 font-bold">VS</span>
        {prediction?.winnerId && (
          <div className="flex items-center gap-1 text-xs">
            <input
              type="number"
              min="0" max="20"
              value={scoreA}
              onChange={(e) => updateScore("a", e.target.value)}
              className="score-input w-8 text-xs h-6"
            />
            <span className="text-white/30">-</span>
            <input
              type="number"
              min="0" max="20"
              value={scoreB}
              onChange={(e) => updateScore("b", e.target.value)}
              className="score-input w-8 text-xs h-6"
            />
          </div>
        )}
        {!prediction?.winnerId && <span className="text-xs text-white/20">pick →</span>}
      </div>

      {/* Team 2 */}
      <button
        onClick={() => team2 && pickTeam(team2.id)}
        disabled={!bothTeams}
        className={cn(
          "w-full px-3 py-2.5 flex items-center gap-2 transition-all hover:bg-white/8",
          winner?.id === team2?.id ? "bg-emerald-500/15" : ""
        )}
      >
        <TeamFlag team={team2 || null as any} size="sm" />
        <span className="text-xs font-semibold text-white truncate flex-1 text-left">
          {team2 ? team2.shortName : "TBD"}
        </span>
        {winner?.id === team2?.id && <span className="text-emerald-400 text-xs flex-shrink-0">●</span>}
      </button>
    </div>
  );
}

function StepKnockout({
  groupPredictions,
  knockoutPredictions,
  setKnockoutPredictions,
}: {
  groupPredictions: Record<string, string[]>;
  knockoutPredictions: Record<string, KnockoutPred>;
  setKnockoutPredictions: (p: Record<string, KnockoutPred>) => void;
}) {
  // Build group standings from predictions
  const groupStandings: GroupStandings = {};
  for (const [groupId, order] of Object.entries(groupPredictions)) {
    groupStandings[groupId] = {
      first: order[0] ?? "",
      second: order[1] ?? "",
      third: order[2] ?? "",
      fourth: order[3] ?? "",
    };
  }

  // Build knockout winners map
  const knockoutWinners: Record<string, string> = {};
  for (const [slotId, pred] of Object.entries(knockoutPredictions)) {
    knockoutWinners[slotId] = pred.winnerId;
  }

  function getTeamForSource(source: string): string | null {
    return resolveTeamSource(source, groupStandings, knockoutWinners);
  }

  function handlePick(slotId: string, winnerId: string, winnerScore: number, loserScore: number) {
    setKnockoutPredictions({
      ...knockoutPredictions,
      [slotId]: { winnerId, winnerScore, loserScore },
    });
  }

  const rounds = [
    { id: "R32", label: "Round of 32", slots: BRACKET_STRUCTURE.filter(s => s.round === "R32") },
    { id: "R16", label: "Round of 16", slots: BRACKET_STRUCTURE.filter(s => s.round === "R16") },
    { id: "QF", label: "Quarterfinals", slots: BRACKET_STRUCTURE.filter(s => s.round === "QF") },
    { id: "SF", label: "Semifinals", slots: BRACKET_STRUCTURE.filter(s => s.round === "SF") },
    { id: "THIRD", label: "Third Place", slots: BRACKET_STRUCTURE.filter(s => s.round === "THIRD") },
    { id: "FINAL", label: "⭐ Final", slots: BRACKET_STRUCTURE.filter(s => s.round === "FINAL") },
  ];

  // Finalists
  const finalist1 = knockoutPredictions["SF_1"]?.winnerId ? TEAMS.find(t => t.id === knockoutPredictions["SF_1"].winnerId) : null;
  const finalist2 = knockoutPredictions["SF_2"]?.winnerId ? TEAMS.find(t => t.id === knockoutPredictions["SF_2"].winnerId) : null;
  const champion = knockoutPredictions["FINAL"]?.winnerId ? TEAMS.find(t => t.id === knockoutPredictions["FINAL"].winnerId) : null;

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-black text-white">Knockout Stage</h2>
        <p className="text-white/50 text-sm mt-1">Click a team to pick the winner · Enter the score</p>
        <p className="text-white/40 text-xs mt-1">Teams auto-fill from your group predictions</p>
      </div>

      {champion && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8 glass-card p-6 text-center bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/40 max-w-sm mx-auto"
        >
          <div className="text-4xl mb-2">{champion.flag}</div>
          <div className="text-lg font-bold text-yellow-400 mb-1">Your World Cup Champion</div>
          <div className="text-2xl font-black text-white">{champion.name}</div>
        </motion.div>
      )}

      <div className="space-y-10 overflow-x-auto pb-4">
        {rounds.map(({ id, label, slots }) => (
          <div key={id}>
            <h3 className={cn(
              "text-sm font-bold uppercase tracking-widest mb-4 flex items-center gap-2",
              id === "FINAL" ? "text-yellow-400" : "text-white/50"
            )}>
              <span className={cn("w-2 h-2 rounded-full", id === "FINAL" ? "bg-yellow-400" : "bg-white/20")} />
              {label}
              <span className="text-white/20 text-xs normal-case font-normal">({slots.length} match{slots.length > 1 ? "es" : ""})</span>
            </h3>
            <div className="flex flex-wrap gap-3">
              {slots.map((slot) => {
                const team1Id = getTeamForSource(slot.team1Source);
                const team2Id = getTeamForSource(slot.team2Source);
                return (
                  <MatchCard
                    key={slot.id}
                    slotId={slot.id}
                    round={slot.round}
                    team1Id={team1Id}
                    team2Id={team2Id}
                    prediction={knockoutPredictions[slot.id]}
                    onPick={handlePick}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Step 4: Review ----
function StepReview({
  displayName,
  avatarColor,
  avatarIcon,
  groupPredictions,
  knockoutPredictions,
}: {
  displayName: string;
  avatarColor: string;
  avatarIcon: string;
  groupPredictions: Record<string, string[]>;
  knockoutPredictions: Record<string, KnockoutPred>;
}) {
  const champion = knockoutPredictions["FINAL"]?.winnerId
    ? TEAMS.find(t => t.id === knockoutPredictions["FINAL"].winnerId)
    : null;

  const totalGroups = Object.keys(groupPredictions).length;
  const totalKnockout = Object.keys(knockoutPredictions).length;
  const maxKnockout = BRACKET_STRUCTURE.length;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-black text-white">Review Your Bracket</h2>
        <p className="text-white/50 text-sm mt-1">Looks good? Hit submit to lock it in!</p>
      </div>

      {/* Identity */}
      <div className="glass-card p-5 flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
          style={{ backgroundColor: avatarColor + "33", border: `2px solid ${avatarColor}` }}
        >
          {avatarIcon}
        </div>
        <div>
          <div className="font-black text-white text-lg">{displayName}</div>
          <div className="text-white/40 text-sm">Your display name</div>
        </div>
      </div>

      {/* Champion */}
      {champion ? (
        <div className="glass-card p-5 bg-gradient-to-r from-yellow-500/10 to-amber-500/5 border-yellow-500/30 flex items-center gap-4">
          <div className="text-4xl">{champion.flag}</div>
          <div>
            <div className="text-yellow-400 text-xs font-semibold uppercase tracking-wide mb-1">Your World Cup Champion</div>
            <div className="text-white font-black text-xl">{champion.name}</div>
          </div>
        </div>
      ) : (
        <div className="glass-card p-5 border-red-500/30 text-red-400 text-sm">
          ⚠ You haven&#39;t picked a World Cup champion yet. Go back to the knockout stage.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-black text-emerald-400">{totalGroups}/12</div>
          <div className="text-white/50 text-xs mt-1">Groups Predicted</div>
          {totalGroups < 12 && <div className="text-orange-400 text-xs mt-1">⚠ Not all groups set</div>}
        </div>
        <div className="glass-card p-4 text-center">
          <div className="text-2xl font-black text-yellow-400">{totalKnockout}/{maxKnockout}</div>
          <div className="text-white/50 text-xs mt-1">Knockout Picks</div>
          {totalKnockout < maxKnockout && (
            <div className="text-white/30 text-xs mt-1">{maxKnockout - totalKnockout} remaining</div>
          )}
        </div>
      </div>

      {/* Group winners preview */}
      <div className="glass-card p-5">
        <h3 className="font-semibold text-white/60 text-sm uppercase tracking-wide mb-3">Group Winners</h3>
        <div className="grid grid-cols-3 gap-2">
          {["A","B","C","D","E","F","G","H","I","J","K","L"].map(g => {
            const firstId = groupPredictions[g]?.[0];
            const team = firstId ? TEAMS.find(t => t.id === firstId) : null;
            return (
              <div key={g} className="flex items-center gap-2 text-xs">
                <span className="text-white/40 w-4">G{g}</span>
                {team ? (
                  <span className="text-white">{team.flag} {team.shortName}</span>
                ) : (
                  <span className="text-white/20">—</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---- Main Page ----
const STEPS = [
  { id: "identity", label: "Your Profile", icon: "👤" },
  { id: "groups", label: "Group Stage", icon: "🏟️" },
  { id: "knockout", label: "Knockout", icon: "⚔️" },
  { id: "review", label: "Review & Submit", icon: "✅" },
];

function initGroupPredictions(): Record<string, string[]> {
  const groups = getGroups();
  const result: Record<string, string[]> = {};
  for (const g of groups) {
    result[g.id] = g.teams.map(t => t.id);
  }
  return result;
}

export default function CreateBracketPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [displayName, setDisplayName] = useState("");
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [avatarIcon, setAvatarIcon] = useState(AVATAR_ICONS[0]);
  const [groupPredictions, setGroupPredictions] = useState<Record<string, string[]>>(initGroupPredictions);
  const [knockoutPredictions, setKnockoutPredictions] = useState<Record<string, KnockoutPred>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUserId, setSavedUserId] = useState<string | null>(null);

  // Load saved user from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("wc2026_user");
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user.displayName) setDisplayName(user.displayName);
        if (user.avatarColor) setAvatarColor(user.avatarColor);
        if (user.avatarIcon) setAvatarIcon(user.avatarIcon);
        if (user.id) setSavedUserId(user.id);
      } catch {}
    }
  }, []);

  const canGoNext = () => {
    if (step === 0) return displayName.trim().length >= 2;
    if (step === 1) return Object.keys(groupPredictions).length === 12;
    return true;
  };

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      // 1. Create or reuse user
      let userId = savedUserId;
      if (!userId) {
        const userRes = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ displayName, avatarColor, avatarIcon }),
        });
        if (!userRes.ok) throw new Error("Failed to create user");
        const user = await userRes.json();
        userId = user.id;
        localStorage.setItem("wc2026_user", JSON.stringify({ id: userId, displayName, avatarColor, avatarIcon }));
        setSavedUserId(userId);
      }

      // 2. Save bracket
      const groupPredArray = Object.entries(groupPredictions).map(([groupId, order]) => ({
        groupId,
        firstPlaceId: order[0],
        secondPlaceId: order[1],
        thirdPlaceId: order[2],
        fourthPlaceId: order[3],
      }));

      const knockoutPredArray = Object.entries(knockoutPredictions).map(([matchSlot, pred]) => ({
        matchSlot,
        winnerId: pred.winnerId,
        winnerScore: pred.winnerScore,
        loserScore: pred.loserScore,
      }));

      const bracketRes = await fetch("/api/brackets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, groupPredictions: groupPredArray, knockoutPredictions: knockoutPredArray }),
      });

      if (!bracketRes.ok) {
        const err = await bracketRes.json();
        throw new Error(err.error ?? "Failed to save bracket");
      }

      router.push(`/bracket/${userId}`);
    } catch (e: any) {
      setError(e.message ?? "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  const progress = ((step) / (STEPS.length - 1)) * 100;

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-black text-white"
          >
            Create Your Bracket
          </motion.h1>
          <p className="text-white/50 mt-2">FIFA World Cup 2026 · 48 Teams · 12 Groups</p>
        </div>

        {/* Step indicators */}
        <div className="max-w-2xl mx-auto mb-8">
          {/* Progress bar */}
          <div className="h-1 bg-white/10 rounded-full mb-6 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              animate={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            />
          </div>

          {/* Step tabs */}
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => (
              <button
                key={s.id}
                onClick={() => i < step && setStep(i)}
                disabled={i > step}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all",
                  i <= step ? "cursor-pointer" : "cursor-not-allowed opacity-30"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center text-sm border-2 transition-all",
                  i < step ? "bg-emerald-500 border-emerald-500 text-white" :
                  i === step ? "bg-white/10 border-emerald-500 text-white" :
                  "bg-white/5 border-white/20 text-white/40"
                )}>
                  {i < step ? <Check className="w-4 h-4" /> : s.icon}
                </div>
                <span className={cn(
                  "text-xs font-medium hidden sm:block",
                  i === step ? "text-white" : "text-white/40"
                )}>
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Step content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="max-w-7xl mx-auto"
          >
            {step === 0 && (
              <StepIdentity
                displayName={displayName} setDisplayName={setDisplayName}
                avatarColor={avatarColor} setAvatarColor={setAvatarColor}
                avatarIcon={avatarIcon} setAvatarIcon={setAvatarIcon}
              />
            )}
            {step === 1 && (
              <StepGroups
                groupPredictions={groupPredictions}
                setGroupPredictions={setGroupPredictions}
              />
            )}
            {step === 2 && (
              <StepKnockout
                groupPredictions={groupPredictions}
                knockoutPredictions={knockoutPredictions}
                setKnockoutPredictions={setKnockoutPredictions}
              />
            )}
            {step === 3 && (
              <StepReview
                displayName={displayName}
                avatarColor={avatarColor}
                avatarIcon={avatarIcon}
                groupPredictions={groupPredictions}
                knockoutPredictions={knockoutPredictions}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="max-w-2xl mx-auto mt-10 flex items-center justify-between gap-4">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 px-6 py-3 glass rounded-xl hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all font-medium"
          >
            <ChevronLeft className="w-4 h-4" />
            Back
          </button>

          {error && (
            <div className="text-red-400 text-sm text-center flex-1">{error}</div>
          )}

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(step + 1)}
              disabled={!canGoNext()}
              className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting || !knockoutPredictions["FINAL"]?.winnerId}
              className="btn-gold flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {submitting ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
              ) : (
                <><Save className="w-4 h-4" /> Submit Bracket</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
