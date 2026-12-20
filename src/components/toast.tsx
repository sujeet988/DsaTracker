import { Toast, ToastContainer } from "react-bootstrap";
import { create } from "zustand";

interface ToastMsg {
  id: number;
  text: string;
  variant: "success" | "danger" | "info";
}

interface ToastState {
  toasts: ToastMsg[];
  push(text: string, variant?: ToastMsg["variant"]): void;
  dismiss(id: number): void;
}

let seq = 0;
export const useToasts = create<ToastState>((set) => ({
  toasts: [],
  push: (text, variant = "success") => set((s) => ({ toasts: [...s.toasts, { id: ++seq, text, variant }] })),
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export const toast = {
  success: (t: string) => useToasts.getState().push(t, "success"),
  error: (e: unknown) => useToasts.getState().push(e instanceof Error ? e.message : String(e), "danger"),
  info: (t: string) => useToasts.getState().push(t, "info"),
};

export function Toasts() {
  const { toasts, dismiss } = useToasts();
  return (
    <ToastContainer position="top-end" className="p-3 position-fixed" style={{ zIndex: 1090 }}>
      {toasts.map((t) => (
        <Toast
          key={t.id}
          bg={t.variant}
          onClose={() => dismiss(t.id)}
          delay={3500}
          autohide
          role={t.variant === "danger" ? "alert" : "status"}
        >
          <Toast.Body className="text-white d-flex align-items-center gap-2">
            <span className="flex-grow-1">{t.text}</span>
            <button type="button" className="btn-close btn-close-white" aria-label="Close" onClick={() => dismiss(t.id)} />
          </Toast.Body>
        </Toast>
      ))}
    </ToastContainer>
  );
}
