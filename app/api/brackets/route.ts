import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// POST /api/brackets - create or update a bracket
export async function POST(req: NextRequest) {
  try {
    const { userId, groupPredictions, knockoutPredictions } = await req.json();

    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

    // Check if tournament is locked
    const settings = await prisma.tournamentSettings.findUnique({ where: { id: "singleton" } });
    if (settings?.isLocked) {
      return NextResponse.json({ error: "Bracket submissions are locked" }, { status: 403 });
    }

    // Upsert bracket
    const bracket = await prisma.bracket.upsert({
      where: { userId },
      create: { userId },
      update: { updatedAt: new Date() },
    });

    // Save group predictions
    if (groupPredictions && Array.isArray(groupPredictions)) {
      for (const gp of groupPredictions) {
        await prisma.groupPrediction.upsert({
          where: { bracketId_groupId: { bracketId: bracket.id, groupId: gp.groupId } },
          create: {
            bracketId: bracket.id,
            groupId: gp.groupId,
            firstPlaceId: gp.firstPlaceId,
            secondPlaceId: gp.secondPlaceId,
            thirdPlaceId: gp.thirdPlaceId,
            fourthPlaceId: gp.fourthPlaceId,
          },
          update: {
            firstPlaceId: gp.firstPlaceId,
            secondPlaceId: gp.secondPlaceId,
            thirdPlaceId: gp.thirdPlaceId,
            fourthPlaceId: gp.fourthPlaceId,
          },
        });
      }
    }

    // Save knockout predictions
    if (knockoutPredictions && Array.isArray(knockoutPredictions)) {
      for (const kp of knockoutPredictions) {
        await prisma.knockoutPrediction.upsert({
          where: { bracketId_matchSlot: { bracketId: bracket.id, matchSlot: kp.matchSlot } },
          create: {
            bracketId: bracket.id,
            matchSlot: kp.matchSlot,
            winnerId: kp.winnerId,
            winnerScore: kp.winnerScore ?? 0,
            loserScore: kp.loserScore ?? 0,
          },
          update: {
            winnerId: kp.winnerId,
            winnerScore: kp.winnerScore ?? 0,
            loserScore: kp.loserScore ?? 0,
          },
        });
      }
    }

    return NextResponse.json({ bracketId: bracket.id, success: true });
  } catch (error) {
    console.error("POST /api/brackets error:", error);
    return NextResponse.json({ error: "Failed to save bracket" }, { status: 500 });
  }
}

// GET /api/brackets?userId=xxx - get bracket for a user
export async function GET(req: NextRequest) {
  try {
    const userId = req.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ error: "Missing userId" }, { status: 400 });

    const bracket = await prisma.bracket.findUnique({
      where: { userId },
      include: {
        groupPredictions: true,
        knockoutPredictions: true,
        user: true,
      },
    });

    if (!bracket) return NextResponse.json(null);
    return NextResponse.json(bracket);
  } catch (error) {
    console.error("GET /api/brackets error:", error);
    return NextResponse.json({ error: "Failed to get bracket" }, { status: 500 });
  }
}
