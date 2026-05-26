"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Trophy, Users, Zap, Star, ChevronRight, Globe } from "lucide-react";
import { TOURNAMENT_START, TEAMS } from "@/lib/data";
import { LeaderboardPreview } from "@/components/leaderboard/LeaderboardPreview";

function Countdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [started, setStarted] = useState(false);

  useEffect(() => {
    function update() {
      const now = new Date();
      const diff = TOURNAMENT_START.getTime() - now.getTime();
      if (diff <= 0) {
        setStarted(true);
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    }
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  if (started) {
    return (
      <div className="text-center">
        <span className="gradient-text text-2xl font-black">🏆 Tournament is LIVE!</span>
      </div>
    );
  }

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Mins", value: timeLeft.minutes },
    { label: "Secs", value: timeLeft.seconds },
  ];

  return (
    <div className="flex items-center gap-4 justify-center flex-wrap">
      {units.map(({ label, value }, i) => (
        <div key={label} className="flex items-center gap-4">
          <div className="text-center">
            <div className="glass rounded-xl px-5 py-3 min-w-[72px]">
              <div className="text-3xl font-black tabular-nums text-white">
                {String(value).padStart(2, "0")}
              </div>
              <div className="text-xs text-white/50 font-medium mt-0.5">{label}</div>
            </div>
          </div>
          {i < units.length - 1 && (
            <span className="text-white/30 text-2xl font-bold -mt-3">:</span>
          )}
        </div>
      ))}
    </div>
  );
}

const FEATURE_CARDS = [
  {
    icon: "🏆",
    title: "Full Bracket",
    desc: "48 teams, 12 groups, complete knockout path from R32 to Final",
    color: "from-yellow-500/20 to-yellow-600/5",
    border: "border-yellow-500/30",
  },
  {
    icon: "📊",
    title: "Live Scoring",
    desc: "Real-time points, exact score bonuses, and live leaderboard updates",
    color: "from-emerald-500/20 to-emerald-600/5",
    border: "border-emerald-500/30",
  },
  {
    icon: "🎯",
    title: "Max Possible Score",
    desc: "See exactly how many points you can still earn — is your bracket alive?",
    color: "from-blue-500/20 to-blue-600/5",
    border: "border-blue-500/30",
  },
  {
    icon: "🔥",
    title: "Office Rivalry",
    desc: "Compete with coworkers and friends. Podium display for the top 3.",
    color: "from-red-500/20 to-red-600/5",
    border: "border-red-500/30",
  },
];

const PARTICIPATING_TEAMS = TEAMS.slice(0, 16);

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* ===== HERO ===== */}
      <section className="relative min-h-screen flex flex-col items-center justify-center pt-16 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-yellow-500/6 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 left-1/2 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl" />
          {/* Stadium-like grid lines */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full text-sm font-medium mb-8"
          >
            <Globe className="w-4 h-4 text-emerald-400" />
            <span className="text-white/80">USA · Canada · Mexico 2026</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          </motion.div>

          {/* Main headline */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-black leading-none mb-4">
              <span className="text-white">World Cup</span>
              <br />
              <span className="gradient-text-gold">2026</span>
            </h1>
            <p className="text-2xl sm:text-3xl font-bold text-white/90 mb-3">
              Bracket Challenge
            </p>
            <p className="text-lg text-white/50 max-w-2xl mx-auto">
              Predict every match. Climb the leaderboard. Claim the glory.
              <br className="hidden sm:block" />
              48 teams · 64 matches · One champion.
            </p>
          </motion.div>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="my-10"
          >
            <p className="text-sm text-white/40 uppercase tracking-widest font-semibold mb-4">
              Tournament Kicks Off In
            </p>
            <Countdown />
            <p className="text-sm text-white/40 mt-3">June 11, 2026 · Mexico City</p>
          </motion.div>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <Link href="/bracket/create" className="btn-gold flex items-center gap-2 text-lg px-8 py-4">
              <Trophy className="w-5 h-5" />
              Create My Bracket
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link href="/leaderboard" className="btn-primary flex items-center gap-2 text-lg px-8 py-4">
              <Users className="w-5 h-5" />
              View Leaderboard
            </Link>
          </motion.div>

          {/* Floating team flags */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="mt-16 flex flex-wrap justify-center gap-3 max-w-3xl mx-auto"
          >
            {PARTICIPATING_TEAMS.map((team, i) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + i * 0.03, duration: 0.3 }}
                className="glass px-3 py-1.5 rounded-full flex items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-default"
              >
                <span className="text-base">{team.flag}</span>
                <span className="hidden sm:inline">{team.shortName}</span>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              className="glass px-3 py-1.5 rounded-full text-sm text-white/40"
            >
              +32 more teams
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, 8, 0] }}
          transition={{ delay: 1.5, repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30 text-sm flex flex-col items-center gap-2"
        >
          <span className="uppercase tracking-widest text-xs">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </section>

      {/* ===== FEATURES ===== */}
      <section className="py-24 px-4">
        <div className="container mx-auto max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-black text-white mb-4">How It Works</h2>
            <p className="text-white/50 text-lg max-w-xl mx-auto">
              Create your bracket, make your predictions, and watch your score climb in real time.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURE_CARDS.map((card, i) => (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`glass-card p-6 bg-gradient-to-b ${card.color} border ${card.border} hover:scale-105 transition-transform cursor-default`}
              >
                <div className="text-4xl mb-4">{card.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2">{card.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW SCORING WORKS ===== */}
      <section className="py-16 px-4 border-y border-white/5">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-black text-white mb-3">Scoring System</h2>
            <p className="text-white/50">Every prediction counts. Every point matters.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Group Stage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-bold text-emerald-400 mb-4 flex items-center gap-2">
                <span>🏟️</span> Group Stage
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Correct group winner", pts: "10 pts" },
                  { label: "Correct runner-up", pts: "5 pts" },
                  { label: "Correct 3rd place qualifier", pts: "3 pts" },
                ].map(({ label, pts }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-white/70 text-sm">{label}</span>
                    <span className="text-emerald-400 font-bold text-sm">{pts}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Knockout Stage */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-6"
            >
              <h3 className="text-lg font-bold text-yellow-400 mb-4 flex items-center gap-2">
                <span>⚡</span> Knockout Stage
              </h3>
              <div className="space-y-3">
                {[
                  { label: "Round of 32 winner", pts: "5 + 5" },
                  { label: "Round of 16 winner", pts: "10 + 5" },
                  { label: "Quarterfinal winner", pts: "15 + 5" },
                  { label: "Semifinal winner", pts: "20 + 5" },
                  { label: "World Cup Champion", pts: "25 + 5" },
                ].map(({ label, pts }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-white/70 text-sm">{label}</span>
                    <span className="text-yellow-400 font-bold text-sm">{pts}</span>
                  </div>
                ))}
              </div>
              <p className="text-white/40 text-xs mt-3">Format: correct winner + exact score bonus</p>
            </motion.div>
          </div>

          {/* Max possible score callout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-6 glass-card p-6 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border-indigo-500/30 text-center"
          >
            <Zap className="w-8 h-8 text-indigo-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-white mb-2">Max Possible Score Tracker</h3>
            <p className="text-white/60 max-w-2xl mx-auto">
              As the tournament progresses, we calculate the maximum points each player can still earn.
              If your predicted champion is eliminated, those future points disappear from your ceiling.
              Watch the <span className="text-indigo-400 font-semibold">still alive</span> indicators to stay in the hunt.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ===== LEADERBOARD PREVIEW ===== */}
      <section className="py-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-black text-white mb-4">
              Live Leaderboard
            </h2>
            <p className="text-white/50 text-lg">Where do you stand?</p>
          </motion.div>
          <LeaderboardPreview />
          <div className="text-center mt-8">
            <Link href="/leaderboard" className="btn-primary inline-flex items-center gap-2">
              <Users className="w-4 h-4" />
              Full Leaderboard
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-24 px-4">
        <div className="container mx-auto max-w-2xl text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-12 bg-gradient-to-b from-emerald-500/10 to-teal-500/5 border-emerald-500/30"
          >
            <div className="text-6xl mb-6">🏆</div>
            <h2 className="text-4xl font-black text-white mb-4">
              Ready to Compete?
            </h2>
            <p className="text-white/60 mb-8 text-lg">
              It only takes a minute. Enter your name, build your bracket,
              and may the best predictor win.
            </p>
            <Link href="/bracket/create" className="btn-gold inline-flex items-center gap-2 text-xl px-10 py-5">
              <Star className="w-6 h-6" />
              Create My Bracket Now
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
