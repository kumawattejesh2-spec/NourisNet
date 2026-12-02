import type { ReactNode } from "react";
import { Card } from "../ui/Card";
export function ChartCard({ title, children }: { title: string; children: ReactNode }) { return <Card><h3>{title}</h3>{children}</Card>; }
