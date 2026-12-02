export function DemoDataBadge({ children = "Demo data" }: { children?: string }) {
  return <span className="demo-badge"><i />{children}</span>;
}
