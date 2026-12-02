import type { ReactNode } from "react";
import { Card } from "../ui/Card";

export function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-display font-bold text-base text-[#101713]">{title}</h3>
      {children}
    </Card>
  );
}
