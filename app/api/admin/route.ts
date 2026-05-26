import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scoreGroupPrediction, scoreKnockoutPrediction } from "@/lib/scoring";
import { calculateMaxPossibleScore } from "@/lib/maxScore";

function checkAdmin(req: NextRequest): boolean {
  const pwd = req.headers.get("x-admin-password");
  return pwd === (process.env.ADMIN_PASSWORD ?? "worldcup2026admin");
}

// GET /api/admin - get tournament settings and results
export async function GET(req: NextRequest) {
  if (!checkAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const [settings, groupResults, matchResults] = await Promise.all([
    prisma.tournamentSettings.findUnique({ where: { id: "singleton" } }),
    prisma.groupResult.findMany(),
    prisma.matchResult.findMany(),
  ]);

  return NextResponse.json({ settings, groupResults, matchResults });
}

// POST /api/admin - admin actions
export async function POST(req: NextRequest) {
  if (!checkAdmin(req)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { action } = body;

  if (action === "init_settings") {
    const settings = await prisma.tournamentSettings.upsert({
      where: { id: "singleton" },
      create: { id: "singleton" },
      update: {},
    });
    return NextResponse.json(settings);
  }

  if (action === "lock") {
    await prisma.tournamentSettings.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", isLocked: true },
      update: { isLocked: true },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "unlock") {
    await prisma.tournamentSettings.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", isLocked: false },
      update: { isLocked: false },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "set_phase") {
    const { phase } = body;
    await prisma.tournamentSettings.upsert({
      where: { id: "singleton" },
      create: { id: "singleton", currentPhase: phase },
      update: { currentPhase: phase },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "save_group_result") {
    const { groupId, firstPlaceId, secondPlaceId, thirdPlaceId, fourthPlaceId } = body;
    await prisma.groupResult.upsert({
      where: { groupId },
      create: { groupId, firstPlaceId, secondPlaceId, thirdPlaceId, fourthPlaceId },
      update: { firstPlaceId, secondPlaceId, thirdPlaceId, fourthPlaceId },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "save_match_result") {
    const { matchSlot, team1Id, team2Id, team1Goals, team2Goals, winnerId } = body;
    await prisma.matchResult.upsert({
      where: { matchSlot },
      create: { matchSlot, team1Id, team2Id, team1Goals, team2Goals, winnerId },
      update: { team1Goals, team2Goals, winnerId },
    });
    return NextResponse.json({ success: true });
  }

  if (action === "recalculate_scores") {
    await recalculateAllScores();
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Unknown action" }, { status: 400 });
}

async function recalculateAllScores() {
  const [brackets, groupResults, matchResults] = await Promise.all([
    prisma.bracket.findMany({
      include: { groupPredictions: true, knockoutPredictions: true },
    }),
    prisma.groupResult.findMany(),
    prisma.matchResult.findMany(),
  ]);

  const groupResultsMap = Object.fromEntries(groupResults.map(r => [r.groupId, r]));
  const matchResultsMap = Object.fromEntries(matchResults.map(r => [r.matchSlot, r]));

  const eliminatedTeams = new Set<string>();
  for (const result of matchResults) {
    if (result.winnerId && result.team1Id && result.team2Id) {
      const loser = result.winnerId === result.team1Id ? result.team2Id : result.team1Id;
      eliminatedTeams.add(loser);
    }
  }

  for (const bracket of brackets) {
    let totalScore = 0;

    // Score group predictions
    for (const gp of bracket.groupPredictions) {
      const official = groupResultsMap[gp.groupId];
      if (official) {
        totalScore += scoreGroupPrediction(
          { groupId: gp.groupId, firstPlaceId: gp.firstPlaceId, secondPlaceId: gp.secondPlaceId, thirdPlaceId: gp.thirdPlaceId },
          { groupId: official.groupId, firstPlaceId: official.firstPlaceId, secondPlaceId: official.secondPlaceId, thirdPlaceId: official.thirdPlaceId }
        );
      }
    }

    // Score knockout predictions
    for (const kp of bracket.knockoutPredictions) {
      const official = matchResultsMap[kp.matchSlot];
      if (official) {
        const pts = scoreKnockoutPrediction(
          { matchSlot: kp.matchSlot, round: kp.matchSlot.split("_")[0], winnerId: kp.winnerId, winnerScore: kp.winnerScore, loserScore: kp.loserScore },
          { matchSlot: kp.matchSlot, round: kp.matchSlot.split("_")[0], winnerId: official.winnerId ?? "", team1Goals: official.team1Goals, team2Goals: official.team2Goals }
        );
        totalScore += pts;
        await prisma.knockoutPrediction.update({
          where: { id: kp.id },
          data: { pointsEarned: pts, isResolved: true },
        });
      }
    }

    // Calculate max possible
    const groupPredMap = Object.fromEntries(bracket.groupPredictions.map(gp => [gp.groupId, gp]));
    const knockPredMap = Object.fromEntries(bracket.knockoutPredictions.map(kp => [kp.matchSlot, {
      winnerId: kp.winnerId,
      winnerScore: kp.winnerScore,
      loserScore: kp.loserScore,
      round: kp.matchSlot.split("_")[0],
    }]));

    const maxResult = calculateMaxPossibleScore(
      { groupPredictions: groupPredMap, knockoutPredictions: knockPredMap },
      { groupResults: groupResultsMap, knockoutResults: Object.fromEntries(matchResults.filter(r => r.winnerId).map(r => [r.matchSlot, { winnerId: r.winnerId!, loserId: r.winnerId === r.team1Id ? r.team2Id : r.team1Id, team1Goals: r.team1Goals, team2Goals: r.team2Goals }])), eliminatedTeams },
      totalScore
    );

    await prisma.bracket.update({
      where: { id: bracket.id },
      data: { currentScore: totalScore, maxPossibleScore: maxResult.maxPossibleScore },
    });
  }
}
