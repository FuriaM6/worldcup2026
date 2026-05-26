import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// GET /api/leaderboard - full leaderboard with max possible scores
export async function GET() {
  try {
    const brackets = await prisma.bracket.findMany({
      include: {
        user: true,
        knockoutPredictions: true,
        groupPredictions: true,
      },
      orderBy: [
        { currentScore: "desc" },
        { maxPossibleScore: "desc" },
      ],
    });

    const leaderboard = brackets.map((bracket, index) => {
      // Find their champion prediction (winner of FINAL)
      const finalPred = bracket.knockoutPredictions.find(p => p.matchSlot === "FINAL");
      const exactScores = bracket.knockoutPredictions.filter(p => p.pointsEarned >= 10).length;
      const correctPredictions = bracket.knockoutPredictions.filter(p => p.isResolved && p.pointsEarned > 0).length;

      return {
        rank: index + 1,
        userId: bracket.userId,
        displayName: bracket.user.displayName,
        avatarColor: bracket.user.avatarColor,
        avatarIcon: bracket.user.avatarIcon,
        currentScore: bracket.currentScore,
        maxPossibleScore: bracket.maxPossibleScore,
        remainingPossible: bracket.maxPossibleScore - bracket.currentScore,
        championPredictionId: finalPred?.winnerId ?? null,
        exactScores,
        correctPredictions,
        bracketId: bracket.id,
        hasSubmitted: bracket.groupPredictions.length > 0,
      };
    });

    return NextResponse.json(leaderboard);
  } catch (error) {
    console.error("GET /api/leaderboard error:", error);
    return NextResponse.json({ error: "Failed to get leaderboard" }, { status: 500 });
  }
}
