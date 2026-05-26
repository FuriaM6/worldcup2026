"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Lock, Unlock, RefreshCw, Save, Shield, ChevronDown, ChevronUp } from "lucide-react";
import { TEAMS, getGroups, BRACKET_STRUCTURE, ROUND_NAMES } from "@/lib/data";
import { cn } from "@/lib/utils";

const PHASES = ["REGISTRATION", "GROUP", "R32", "R16", "QF", "SF", "FINAL", "COMPLETE"];

interface AdminSettings {
  isLocked: boolean;
  currentPhase: string;
}

interface GroupResultData {
  firstPlaceId: string;
  secondPlaceId: string;
  thirdPlaceId: string;
  fourthPlaceId: string;
}

interface MatchResultData {
  matchSlot: string;
  team1Id: string;
  team2Id: string;
  team1Goals: number;
  team2Goals: number;
  winnerId: string | null;
}

function GroupEditor({
  groupId,
  teamIds,
  savedResult,
  onSave,
}: {
  groupId: string;
  teamIds: string[];
  savedResult?: GroupResultData;
  onSave: (first: string, second: string, third: string, fourth: string) => void;
}) {
  const [first, setFirst] = useState(savedResult?.firstPlaceId ?? "");
  const [second, setSecond] = useState(savedResult?.secondPlaceId ?? "");
  const [third, setThird] = useState(savedResult?.thirdPlaceId ?? "");
  const [fourth, setFourth] = useState(savedResult?.fourthPlaceId ?? "");

  useEffect(() => {
    setFirst(savedResult?.firstPlaceId ?? "");
    setSecond(savedResult?.secondPlaceId ?? "");
    setThird(savedResult?.thirdPlaceId ?? "");
    setFourth(savedResult?.fourthPlaceId ?? "");
  }, [savedResult]);

  const teams = TEAMS.filter(t => teamIds.includes(t.id));

  function Select({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-white/40 w-20 flex-shrink-0">{label}</span>
        <select
          value={value}
          onChange={e => onChange(e.target.value)}
          className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-emerald-500"
        >
          <option value="">— Select team —</option>
          {teams.map(t => (
            <option key={t.id} value={t.id}>{t.flag} {t.shortName}</option>
          ))}
        </select>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-white">Group {groupId}</span>
        {savedResult?.firstPlaceId && <span className="text-xs text-emerald-400">✓ Saved</span>}
      </div>
      <div className="space-y-2 mb-3">
        <Select value={first} onChange={setFirst} label="🥇 1st Place" />
        <Select value={second} onChange={setSecond} label="🥈 2nd Place" />
        <Select value={third} onChange={setThird} label="🥉 3rd Place" />
        <Select value={fourth} onChange={setFourth} label="4th Place" />
      </div>
      <button
        onClick={() => onSave(first, second, third, fourth)}
        disabled={!first || !second || !third || !fourth}
        className="w-full py-2 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 hover:bg-emerald-500/30 disabled:opacity-30 transition-colors flex items-center justify-center gap-1"
      >
        <Save className="w-3 h-3" /> Save Group {groupId}
      </button>
    </div>
  );
}

function MatchEditor({
  slotId,
  savedResult,
  onSave,
}: {
  slotId: string;
  savedResult?: MatchResultData;
  onSave: (t1Id: string, t2Id: string, t1Goals: number, t2Goals: number, winnerId: string) => void;
}) {
  const [t1Id, setT1Id] = useState(savedResult?.team1Id ?? "");
  const [t2Id, setT2Id] = useState(savedResult?.team2Id ?? "");
  const [t1Goals, setT1Goals] = useState(savedResult?.team1Goals ?? 0);
  const [t2Goals, setT2Goals] = useState(savedResult?.team2Goals ?? 0);
  const [winnerId, setWinnerId] = useState(savedResult?.winnerId ?? "");

  useEffect(() => {
    setT1Id(savedResult?.team1Id ?? "");
    setT2Id(savedResult?.team2Id ?? "");
    setT1Goals(savedResult?.team1Goals ?? 0);
    setT2Goals(savedResult?.team2Goals ?? 0);
    setWinnerId(savedResult?.winnerId ?? "");
  }, [savedResult]);

  const t1Team = TEAMS.find(t => t.id === t1Id);
  const t2Team = TEAMS.find(t => t.id === t2Id);

  return (
    <div className="glass rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-white text-sm">{slotId}</span>
        {savedResult?.winnerId && (
          <span className="text-xs text-emerald-400">
            ✓ {TEAMS.find(t => t.id === savedResult.winnerId)?.flag ?? "?"} Won
          </span>
        )}
      </div>
      <div className="space-y-2 mb-3">
        {/* Team 1 row */}
        <div className="flex items-center gap-2">
          <select
            value={t1Id}
            onChange={e => { setT1Id(e.target.value); setWinnerId(""); }}
            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-emerald-500"
          >
            <option value="">— Team 1 —</option>
            {TEAMS.map(t => <option key={t.id} value={t.id}>{t.flag} {t.shortName}</option>)}
          </select>
          <input
            type="number" min="0" max="20" value={t1Goals}
            onChange={e => setT1Goals(parseInt(e.target.value) || 0)}
            className="score-input w-12 h-8 text-xs"
          />
        </div>
        {/* Team 2 row */}
        <div className="flex items-center gap-2">
          <select
            value={t2Id}
            onChange={e => { setT2Id(e.target.value); setWinnerId(""); }}
            className="flex-1 bg-white/10 border border-white/20 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-emerald-500"
          >
            <option value="">— Team 2 —</option>
            {TEAMS.map(t => <option key={t.id} value={t.id}>{t.flag} {t.shortName}</option>)}
          </select>
          <input
            type="number" min="0" max="20" value={t2Goals}
            onChange={e => setT2Goals(parseInt(e.target.value) || 0)}
            className="score-input w-12 h-8 text-xs"
          />
        </div>
        {/* Winner selector */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-xs text-white/40 flex-shrink-0">Winner:</span>
          <button
            onClick={() => setWinnerId(t1Id)}
            disabled={!t1Id}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-xs border transition-colors",
              winnerId === t1Id && t1Id
                ? "bg-emerald-500/30 text-emerald-300 border-emerald-500/50"
                : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10"
            )}
          >
            {t1Team ? `${t1Team.flag} ${t1Team.shortName}` : "T1"}
          </button>
          <button
            onClick={() => setWinnerId(t2Id)}
            disabled={!t2Id}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-xs border transition-colors",
              winnerId === t2Id && t2Id
                ? "bg-emerald-500/30 text-emerald-300 border-emerald-500/50"
                : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10"
            )}
          >
            {t2Team ? `${t2Team.flag} ${t2Team.shortName}` : "T2"}
          </button>
        </div>
      </div>
      <button
        onClick={() => onSave(t1Id, t2Id, t1Goals, t2Goals, winnerId)}
        disabled={!t1Id || !t2Id || !winnerId}
        className="w-full py-2 rounded-lg bg-emerald-500/20 text-emerald-400 text-xs font-semibold border border-emerald-500/30 hover:bg-emerald-500/30 disabled:opacity-30 transition-colors flex items-center justify-center gap-1"
      >
        <Save className="w-3 h-3" /> Save Result
      </button>
    </div>
  );
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [settings, setSettings] = useState<AdminSettings | null>(null);
  const [groupResults, setGroupResults] = useState<Record<string, GroupResultData>>({});
  const [matchResults, setMatchResults] = useState<Record<string, MatchResultData>>({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [expandedSection, setExpandedSection] = useState<string | null>("settings");

  async function apiCall(action: Record<string, unknown>) {
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-admin-password": password,
      },
      body: JSON.stringify(action),
    });
    if (!res.ok) throw new Error((await res.json()).error ?? "Request failed");
    return res.json();
  }

  async function loadState(pwd: string = password) {
    const res = await fetch("/api/admin", {
      headers: { "x-admin-password": pwd },
    });
    if (res.status === 401) {
      setAuthed(false);
      setAuthError("Incorrect password");
      return;
    }
    const data = await res.json();
    setSettings(data.settings ?? { isLocked: false, currentPhase: "REGISTRATION" });
    setGroupResults(Object.fromEntries((data.groupResults ?? []).map((r: any) => [r.groupId, r])));
    setMatchResults(Object.fromEntries((data.matchResults ?? []).map((r: any) => [r.matchSlot, r])));

    if (!data.settings) {
      await fetch("/api/admin", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": pwd },
        body: JSON.stringify({ action: "init_settings" }),
      });
    }
  }

  async function handleAuth() {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin", {
        headers: { "x-admin-password": password },
      });
      if (res.status === 401) {
        setAuthError("Incorrect password");
      } else {
        setAuthed(true);
        const data = await res.json();
        setSettings(data.settings ?? { isLocked: false, currentPhase: "REGISTRATION" });
        setGroupResults(Object.fromEntries((data.groupResults ?? []).map((r: any) => [r.groupId, r])));
        setMatchResults(Object.fromEntries((data.matchResults ?? []).map((r: any) => [r.matchSlot, r])));
      }
    } catch {
      setAuthError("Connection error");
    } finally {
      setLoading(false);
    }
  }

  function showMessage(type: "success" | "error", text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleToggleLock() {
    const action = settings?.isLocked ? "unlock" : "lock";
    await apiCall({ action });
    await loadState();
    showMessage("success", action === "lock" ? "Submissions locked!" : "Submissions unlocked!");
  }

  async function handleSetPhase(phase: string) {
    await apiCall({ action: "set_phase", phase });
    setSettings(prev => prev ? { ...prev, currentPhase: phase } : null);
    showMessage("success", `Phase set to ${phase}`);
  }

  async function handleRecalculate() {
    setLoading(true);
    try {
      await apiCall({ action: "recalculate_scores" });
      showMessage("success", "Scores recalculated for all players!");
    } catch (e: any) {
      showMessage("error", e.message);
    } finally {
      setLoading(false);
    }
  }

  async function saveGroupResult(groupId: string, first: string, second: string, third: string, fourth: string) {
    try {
      await apiCall({ action: "save_group_result", groupId, firstPlaceId: first, secondPlaceId: second, thirdPlaceId: third, fourthPlaceId: fourth });
      setGroupResults(prev => ({ ...prev, [groupId]: { firstPlaceId: first, secondPlaceId: second, thirdPlaceId: third, fourthPlaceId: fourth } }));
      showMessage("success", `Group ${groupId} results saved!`);
    } catch (e: any) {
      showMessage("error", e.message);
    }
  }

  async function saveMatchResult(matchSlot: string, team1Id: string, team2Id: string, team1Goals: number, team2Goals: number, winnerId: string) {
    try {
      await apiCall({ action: "save_match_result", matchSlot, team1Id, team2Id, team1Goals, team2Goals, winnerId: winnerId || null });
      setMatchResults(prev => ({ ...prev, [matchSlot]: { matchSlot, team1Id, team2Id, team1Goals, team2Goals, winnerId: winnerId || null } }));
      showMessage("success", `${matchSlot} result saved!`);
    } catch (e: any) {
      showMessage("error", e.message);
    }
  }

  if (!authed) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-card p-8 max-w-sm w-full mx-4"
        >
          <div className="text-center mb-6">
            <Shield className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h1 className="text-2xl font-black text-white">Admin Panel</h1>
            <p className="text-white/40 text-sm mt-1">Enter admin password to continue</p>
          </div>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleAuth()}
              placeholder="Admin password"
              className="w-full bg-white/8 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/30 focus:outline-none focus:border-emerald-500 transition-all"
            />
            {authError && <p className="text-red-400 text-sm">{authError}</p>}
            <button
              onClick={handleAuth}
              disabled={loading || !password}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {loading && <RefreshCw className="w-4 h-4 animate-spin" />}
              Access Admin
            </button>
          </div>
          <p className="text-white/20 text-xs text-center mt-4">
            Default: worldcup2026admin (set via ADMIN_PASSWORD env var)
          </p>
        </motion.div>
      </div>
    );
  }

  const groups = getGroups();

  function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
    const isOpen = expandedSection === id;
    return (
      <div className="glass-card overflow-hidden">
        <button
          onClick={() => setExpandedSection(isOpen ? null : id)}
          className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-colors"
        >
          <span className="font-bold text-white">{title}</span>
          {isOpen ? <ChevronUp className="w-4 h-4 text-white/40" /> : <ChevronDown className="w-4 h-4 text-white/40" />}
        </button>
        {isOpen && <div className="px-6 pb-6 border-t border-white/10">{children}</div>}
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-white">Admin Panel</h1>
            <p className="text-white/40 text-sm">World Cup 2026 Bracket Challenge</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-400 text-xs font-semibold uppercase tracking-wider">Authenticated</span>
          </div>
        </div>

        {/* Toast */}
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
              "fixed top-20 right-4 z-50 px-4 py-3 rounded-xl font-medium text-sm shadow-lg",
              message.type === "success" ? "bg-emerald-500 text-white" : "bg-red-500 text-white"
            )}
          >
            {message.type === "success" ? "✓" : "✗"} {message.text}
          </motion.div>
        )}

        <div className="space-y-4">
          {/* Settings */}
          <Section id="settings" title="⚙️ Tournament Settings">
            <div className="pt-4 space-y-6">
              {/* Lock */}
              <div className="flex items-center justify-between p-4 glass rounded-xl">
                <div>
                  <div className="font-semibold text-white">Bracket Submissions</div>
                  <div className="text-sm text-white/40">
                    {settings?.isLocked ? "🔒 Locked — no new submissions" : "🔓 Open — accepting predictions"}
                  </div>
                </div>
                <button
                  onClick={handleToggleLock}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-sm transition-all border",
                    settings?.isLocked
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30 hover:bg-red-500/30"
                  )}
                >
                  {settings?.isLocked ? <><Unlock className="w-4 h-4" /> Unlock</> : <><Lock className="w-4 h-4" /> Lock</>}
                </button>
              </div>

              {/* Phase */}
              <div>
                <div className="font-semibold text-white mb-3">Tournament Phase</div>
                <div className="flex flex-wrap gap-2">
                  {PHASES.map(phase => (
                    <button
                      key={phase}
                      onClick={() => handleSetPhase(phase)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-sm font-medium transition-all border",
                        settings?.currentPhase === phase
                          ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                          : "bg-white/5 text-white/50 border-white/10 hover:bg-white/10"
                      )}
                    >
                      {phase}
                    </button>
                  ))}
                </div>
              </div>

              {/* Recalculate */}
              <div className="flex items-center justify-between p-4 glass rounded-xl">
                <div>
                  <div className="font-semibold text-white">Recalculate All Scores</div>
                  <div className="text-sm text-white/40">Run after entering results to update the leaderboard</div>
                </div>
                <button
                  onClick={handleRecalculate}
                  disabled={loading}
                  className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                >
                  <RefreshCw className={cn("w-4 h-4", loading && "animate-spin")} />
                  Recalculate
                </button>
              </div>
            </div>
          </Section>

          {/* Group Results */}
          <Section id="groups" title="🏟️ Group Stage Results">
            <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {groups.map(group => (
                <GroupEditor
                  key={group.id}
                  groupId={group.id}
                  teamIds={group.teams.map(t => t.id)}
                  savedResult={groupResults[group.id]}
                  onSave={(f, s, t, fo) => saveGroupResult(group.id, f, s, t, fo)}
                />
              ))}
            </div>
          </Section>

          {/* Knockout Rounds */}
          {(["R32", "R16", "QF", "SF", "THIRD", "FINAL"] as const).map(round => (
            <Section key={round} id={round} title={`${round === "FINAL" ? "⭐" : "⚔️"} ${ROUND_NAMES[round]} Results`}>
              <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {BRACKET_STRUCTURE.filter(s => s.round === round).map(slot => (
                  <MatchEditor
                    key={slot.id}
                    slotId={slot.id}
                    savedResult={matchResults[slot.id]}
                    onSave={(t1, t2, g1, g2, w) => saveMatchResult(slot.id, t1, t2, g1, g2, w)}
                  />
                ))}
              </div>
            </Section>
          ))}
        </div>
      </div>
    </div>
  );
}
