import type { ComponentType } from "react";
import { Card } from "../ui/Card";

export function StatCard({
  label,
  value,
  note,
  icon: Icon
}: {
  label: string;
  value: string | number;
  note: string;
  icon: ComponentType<{ size?: number | string; className?: string }>;
}) {
  return (
    <Card className="p-5 flex flex-col justify-between gap-3 hover:border-[#CBD6CC] transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6C7B72]">
          {label}
        </span>
        <span className="w-9 h-9 rounded-xl bg-[#ECEFE9] text-[#123B2A] grid place-items-center shrink-0">
          <Icon size={17} />
        </span>
      </div>
      <div>
        <strong className="font-display font-bold text-2xl sm:text-[28px] text-[#101713] tabular-nums tracking-tight block">
          {value}
        </strong>
        <small className="text-xs text-[#6C7B72] mt-1 block">{note}</small>
      </div>
    </Card>
  );
}
