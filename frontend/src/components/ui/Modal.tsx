import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({
  open,
  title,
  children,
  onClose
}: {
  open: boolean;
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101713]/50 backdrop-blur-sm"
      role="presentation"
      onClick={onClose}
    >
      <section
        className="w-full max-w-lg bg-white border border-[#DFE5DE] rounded-2xl shadow-[0_24px_64px_rgba(16,23,19,0.22)] overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-center justify-between px-6 py-4 border-b border-[#ECEFE9] bg-[#F7F8F3]/60">
          <h2 className="font-display font-bold text-base text-[#101713]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-[#6C7B72] hover:text-[#101713] hover:bg-[#ECEFE9] transition"
          >
            <X size={18} />
          </button>
        </header>
        <div className="p-6">{children}</div>
      </section>
    </div>
  );
}
