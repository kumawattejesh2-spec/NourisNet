import { Clock3 } from "lucide-react";
import { Card } from "../ui/Card";
export function MealCard({ name, time, items, tag }: { name: string; time: string; items: string[]; tag: string }) {
  return <Card className="meal-card"><div className="meal-head"><span className="meal-icon">✳</span><span className="meal-tag">{tag}</span></div><h3>{name}</h3><p className="muted"><Clock3 size={14} /> {time}</p><div className="meal-items">{items.map(item => <span key={item}>{item}</span>)}</div></Card>;
}
