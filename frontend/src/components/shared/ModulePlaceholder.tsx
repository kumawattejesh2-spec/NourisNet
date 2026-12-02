import { PageHeader } from "./PageHeader";
import { Card } from "../ui/Card";
import { DemoDataBadge } from "./DemoDataBadge";
export function ModulePlaceholder({ eyebrow, title, description, bullets = [] }: { eyebrow: string; title: string; description: string; bullets?: string[] }) {
  return <><PageHeader eyebrow={eyebrow} title={title} description={description} action={<DemoDataBadge />} /><Card className="module-card"><h3>Module workspace</h3><p className="muted">This area is scaffolded and ready for implementation.</p>{bullets.length > 0 && <ul className="check-list">{bullets.map(item=><li key={item}>{item}</li>)}</ul>}</Card></>;
}
