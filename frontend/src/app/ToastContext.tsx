import { createContext, useContext, useState, ReactNode } from "react";

type ToastKind = "success" | "error" | "info";
type ToastApi = { showToast: (message: string, kind?: ToastKind) => void };
const ToastContext = createContext<ToastApi>({ showToast: () => undefined });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ message: string; kind: ToastKind } | null>(null);
  const showToast = (message: string, kind: ToastKind = "info") => {
    setToast({ message, kind });
    window.setTimeout(() => setToast(current => current?.message === message ? null : current), 2600);
  };
  return <ToastContext.Provider value={{ showToast }}>{children}{toast && <div className={`toast toast-${toast.kind}`} role="status">{toast.message}</div>}</ToastContext.Provider>;
}

export const useToast = () => useContext(ToastContext);
