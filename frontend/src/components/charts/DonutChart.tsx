import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";
export function DonutChart({ data }: { data: { name: string; value: number }[] }) { return <ResponsiveContainer width="100%" height={220}><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} fill="#1e6b50"/><Tooltip/></PieChart></ResponsiveContainer>; }
