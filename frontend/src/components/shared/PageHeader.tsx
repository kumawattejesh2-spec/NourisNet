import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  description,
  action
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div className="space-y-1.5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#16865A]">
          {eyebrow}
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#101713] tracking-tight">
          {title}
        </h1>
        <p className="text-sm text-[#46544C] max-w-2xl leading-relaxed">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
