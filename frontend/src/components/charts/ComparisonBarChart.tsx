import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
export function ComparisonBarChart({ data }: { data: { label: string; value: number }[] }) { return <ResponsiveContainer width="100%" height={220}><BarChart data={data}><XAxis dataKey="label"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#1e6b50" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer>; }
