import { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`bg-white border border-[#DFE5DE] rounded-2xl shadow-[0_1px_2px_rgba(16,23,19,0.03),0_8px_24px_rgba(18,59,42,0.03)] ${className}`}
    >
      {children}
    </section>
  );
}
