import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "green",
  className = ""
}: {
  children: ReactNode;
  tone?: "green" | "amber" | "slate" | "gold";
  className?: string;
}) {
  const tones = {
    green: "bg-[#B8E6C8]/35 text-[#123B2A] border-[#16865A]/20",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    slate: "bg-[#ECEFE9] text-[#46544C] border-[#DFE5DE]",
    gold: "bg-[#D6B36A]/15 text-[#7A5D21] border-[#D6B36A]/35"
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
