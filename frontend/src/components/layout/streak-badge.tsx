import React from "react";

interface StreakBadgeProps {
  days: number;
  variant?: "pill" | "avatar" | "inline";
  showLabel?: boolean;
}

export function getStreakTier(days: number) {
  if (days >= 200) {
    return {
      name: "Mythic Gold (200+ Hari)",
      outerFill: "#EAB308",
      innerFill: "#FEF08A",
      badgeBg: "bg-[#FEF9C3]",
      textColor: "text-[#111111]",
    };
  }
  if (days >= 100) {
    return {
      name: "Blue Flame (100+ Hari)",
      outerFill: "#0284C7",
      innerFill: "#7DD3FC",
      badgeBg: "bg-[#E0F2FE]",
      textColor: "text-[#0369A1]",
    };
  }
  if (days >= 30) {
    return {
      name: "Violet Flame (30+ Hari)",
      outerFill: "#9333EA",
      innerFill: "#F472B6",
      badgeBg: "bg-[#F3E8FF]",
      textColor: "text-[#7E22CE]",
    };
  }
  if (days >= 3) {
    return {
      name: "Orange Flame (3+ Hari)",
      outerFill: "#FF5D00",
      innerFill: "#FACC15",
      badgeBg: "bg-[#FFF0E5]",
      textColor: "text-[#111111]",
    };
  }
  return {
    name: "Starter Flame (1-2 Hari)",
    outerFill: "#71717A",
    innerFill: "#E4E4E7",
    badgeBg: "bg-[#FAF6EC]",
    textColor: "text-[#3F3F46]",
  };
}

export function DynamicFlameIcon({
  days,
  className = "h-4 w-4",
}: {
  days: number;
  className?: string;
}) {
  const tier = getStreakTier(days);
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12.5 2C12.5 2 18 6.5 18 12.5C18 16.5 15.3 20 12 20C8.7 20 6 16.8 6 13C6 10.2 7.5 8 8.5 6.8C8.5 6.8 8.7 9.4 10.2 9.8C9.8 6.5 12.5 2 12.5 2Z"
        fill={tier.outerFill}
        stroke="#111111"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M12.2 11.5C12.2 11.5 14.5 13.4 14.5 15.8C14.5 17.5 13.4 18.8 12 18.8C10.6 18.8 9.5 17.5 9.5 15.8C9.5 14.2 10.8 12.6 12.2 11.5Z"
        fill={tier.innerFill}
      />
    </svg>
  );
}

export function StreakBadge({
  days,
  variant = "pill",
  showLabel = false,
}: StreakBadgeProps) {
  const tier = getStreakTier(days);

  if (variant === "inline") {
    return (
      <span
        title={`${days} Hari Streak • ${tier.name}`}
        className={`inline-flex items-center gap-1 font-mono text-xs font-bold ${tier.textColor}`}
      >
        <DynamicFlameIcon days={days} className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums">
          {days}
          {showLabel ? " Hari Streak" : ""}
        </span>
      </span>
    );
  }

  if (variant === "avatar") {
    return (
      <span
        title={`${days} Hari Streak • ${tier.name}`}
        className={`inline-flex items-center gap-1 rounded-md border-[1.5px] border-[#111111] ${tier.badgeBg} px-2 py-0.5 font-mono text-[11px] font-bold ${tier.textColor} whitespace-nowrap shadow-[1.5px_1.5px_0px_#111111]`}
      >
        <DynamicFlameIcon days={days} className="h-3.5 w-3.5 shrink-0" />
        <span className="tabular-nums">{days}</span>
      </span>
    );
  }

  return (
    <div
      title={`${days} Hari Streak • ${tier.name}`}
      className={`flex items-center gap-1 rounded-lg border-2 border-[#111111] ${tier.badgeBg} px-2.5 py-1.5 font-mono text-xs font-bold ${tier.textColor} shadow-brutal-xs whitespace-nowrap`}
    >
      <DynamicFlameIcon days={days} className="h-4 w-4 shrink-0" />
      <span className="tabular-nums">
        {days}
        {showLabel ? " Hari Streak" : ""}
      </span>
    </div>
  );
}
