import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { AVATAR_COLORS, AVATAR_ICONS } from "@/lib/data";

// POST /api/users - create or get user
export async function POST(req: NextRequest) {
  try {
    const { displayName, avatarColor, avatarIcon } = await req.json();

    if (!displayName || displayName.trim().length < 2) {
      return NextResponse.json({ error: "Display name must be at least 2 characters" }, { status: 400 });
    }

    const user = await prisma.user.create({
      data: {
        displayName: displayName.trim().substring(0, 30),
        avatarColor: avatarColor ?? AVATAR_COLORS[0],
        avatarIcon: avatarIcon ?? AVATAR_ICONS[0],
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ error: "Failed to create user" }, { status: 500 });
  }
}

// GET /api/users?id=xxx - get user by id
export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

    const user = await prisma.user.findUnique({
      where: { id },
      include: { bracket: true },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });
    return NextResponse.json(user);
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: "Failed to get user" }, { status: 500 });
  }
}
