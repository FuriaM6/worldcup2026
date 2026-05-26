# ⚽ World Cup 2026 Bracket Challenge

A full-stack FIFA World Cup 2026 bracket prediction web app for office/friends competition.

Built with **Next.js 15**, **TypeScript**, **TailwindCSS**, **Prisma**, **Framer Motion**.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ ([download](https://nodejs.org))
- npm 9+

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env if needed (default uses SQLite)

# 3. Initialize database
npm run db:push

# 4. Seed database
npm run db:seed

# 5. Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📂 Project Structure

```
worldcup2026/
├── app/
│   ├── page.tsx              → Landing page (hero, countdown, leaderboard preview)
│   ├── bracket/
│   │   ├── create/page.tsx   → 4-step bracket creator
│   │   └── [userId]/page.tsx → View any bracket
│   ├── leaderboard/page.tsx  → Live leaderboard with max possible scores
│   ├── admin/page.tsx        → Admin panel (enter results, lock, recalculate)
│   └── api/                  → REST API routes
├── components/
│   ├── shared/               → Navbar, TeamFlag
│   ├── leaderboard/          → LeaderboardPreview
│   └── ui/                   → shadcn/ui components
├── lib/
│   ├── data.ts               → FIFA 2026 teams, groups, bracket structure
│   ├── scoring.ts            → Point calculation engine
│   ├── maxScore.ts           → Max possible score calculator
│   ├── bracketLogic.ts       → Group → knockout bracket resolver
│   └── db.ts                 → Prisma client
├── hooks/
│   └── useUser.ts            → User identity (localStorage)
└── prisma/
    ├── schema.prisma         → Database schema
    └── seed.ts               → Initial seed data
```

---

## 🎮 Features

### For Players
- **No login required** — just enter a display name and pick an avatar
- **Group Stage Predictions** — rank all 12 groups (A-L) with up/down buttons
- **Knockout Bracket** — auto-generated from your group predictions, click to pick winners + enter scores
- **Shareable bracket URL** — `/bracket/[userId]`

### Leaderboard
- **Live rankings** with auto-refresh every 30s
- **Podium display** for top 3
- **Max Possible Score** — the "still alive" engine
  - Tracks dependency tree: if your predicted team is eliminated, all future points dependent on them disappear from your ceiling
  - Status indicators: 🟢 Still Alive · ⚡ Can Still Win · 🙏 Needs a Miracle · 💀 Mathematically Eliminated

### Admin Panel (`/admin`)
- Password protected (`ADMIN_PASSWORD` env var, default: `worldcup2026admin`)
- Enter official group results
- Enter official knockout match results (with scores)
- Lock/unlock bracket submissions
- Set tournament phase
- Recalculate all scores

---

## 📊 Scoring System

| Prediction | Points |
|------------|--------|
| Correct group winner | 10 pts |
| Correct group runner-up | 5 pts |
| Correct 3rd place qualifier | 3 pts |
| Round of 32 — correct winner | 5 pts |
| Round of 32 — exact score | +5 pts |
| Round of 16 — correct winner | 10 pts |
| Round of 16 — exact score | +5 pts |
| Quarterfinal — correct winner | 15 pts |
| Quarterfinal — exact score | +5 pts |
| Semifinal — correct winner | 20 pts |
| Semifinal — exact score | +5 pts |
| Final — correct winner (Champion) | 25 pts |
| Final — exact score | +5 pts |
| Third place — correct winner | 10 pts |
| Third place — exact score | +5 pts |

**Max theoretical score: 686 points**

---

## 🌐 Deploy on Vercel

1. Push to GitHub
2. Connect to [Vercel](https://vercel.com)
3. Add environment variables:
   - `DATABASE_URL` — PostgreSQL connection string (use [Neon](https://neon.tech) or Vercel Postgres)
   - `ADMIN_PASSWORD` — your admin password
4. In `prisma/schema.prisma`, change `provider = "sqlite"` to `provider = "postgresql"`
5. Deploy!

---

## 🏟️ FIFA World Cup 2026 Format

- **48 teams** in **12 groups** (Groups A–L)
- Top 2 from each group + **best 8 third-place teams** advance
- **32 teams** in the knockout stage
- Rounds: R32 → R16 → QF → SF → Third Place + Final

---

## 🛠️ Tech Stack

| Technology | Use |
|-----------|-----|
| Next.js 15 | App Router, Server Actions |
| TypeScript | Full type safety |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Prisma | ORM |
| SQLite (dev) / PostgreSQL (prod) | Database |
| Zustand | State management |
| Lucide React | Icons |

---

## 📝 Admin Workflow

1. Before tournament: Open `/admin`, make sure submissions are **unlocked**
2. Share the URL with coworkers — everyone creates their bracket
3. Before group stage ends: **Lock** submissions in admin
4. After each match: Enter results in `/admin`
5. After entering group results: Hit **Recalculate Scores**
6. After entering each knockout round: **Recalculate** again
7. The leaderboard + max possible scores update automatically

---

*Built for the FIFA World Cup 2026. Not affiliated with FIFA.*
