"use client";

import Image from "next/image";
import { getFlagUrl, getTeamById, type Team } from "@/lib/data";
import { cn } from "@/lib/utils";

interface TeamFlagProps {
  team: Team | string; // Team object or team id
  size?: "sm" | "md" | "lg";
  showName?: boolean;
  showShortName?: boolean;
  className?: string;
}

const sizeMap = {
  sm: { img: 20, text: "text-xs" },
  md: { img: 28, text: "text-sm" },
  lg: { img: 40, text: "text-base" },
};

export function TeamFlag({
  team: teamOrId,
  size = "md",
  showName = false,
  showShortName = false,
  className,
}: TeamFlagProps) {
  const team = typeof teamOrId === "string" ? getTeamById(teamOrId) : teamOrId;
  if (!team) return null;

  const { img, text } = sizeMap[size];

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div
        className="rounded overflow-hidden flex-shrink-0 flex items-center justify-center"
        style={{ width: img, height: Math.round(img * 0.75) }}
      >
        <Image
          src={getFlagUrl(team.code, img * 2)}
          alt={team.name}
          width={img}
          height={Math.round(img * 0.75)}
          className="object-cover rounded"
          onError={(e) => {
            // Fallback to emoji flag
            const target = e.target as HTMLImageElement;
            target.style.display = "none";
            const parent = target.parentElement;
            if (parent) {
              parent.innerHTML = `<span style="font-size:${img * 0.7}px;line-height:1">${team.flag}</span>`;
            }
          }}
        />
      </div>
      {(showName || showShortName) && (
        <span className={cn("font-medium text-white truncate", text)}>
          {showShortName ? team.shortName : team.name}
        </span>
      )}
    </div>
  );
}

// Compact flag + name for match cards
export function TeamRow({
  teamId,
  isWinner,
  score,
  size = "md",
}: {
  teamId: string | null;
  isWinner?: boolean;
  score?: number;
  size?: "sm" | "md" | "lg";
}) {
  const team = teamId ? getTeamById(teamId) : null;
  const { img, text } = sizeMap[size];

  if (!team) {
    return (
      <div className="flex items-center gap-2 py-1 opacity-40">
        <div
          className="rounded bg-white/10 flex-shrink-0"
          style={{ width: img, height: Math.round(img * 0.75) }}
        />
        <span className={cn(text, "text-white/40")}>TBD</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-between py-1 px-1 rounded transition-all",
        isWinner ? "opacity-100" : score !== undefined ? "opacity-50" : "opacity-90"
      )}
    >
      <div className="flex items-center gap-2">
        <TeamFlag team={team} size={size} />
        <span className={cn("font-medium", text, isWinner ? "text-white" : "text-white/80")}>
          {team.shortName}
        </span>
        {isWinner && <span className="text-emerald-400 text-xs">✓</span>}
      </div>
      {score !== undefined && (
        <span className={cn("font-bold tabular-nums", text, isWinner ? "text-white" : "text-white/50")}>
          {score}
        </span>
      )}
    </div>
  );
}
