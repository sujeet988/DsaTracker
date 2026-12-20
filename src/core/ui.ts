import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark";

interface UiState {
  theme: Theme;
  drawerOpen: boolean;
  toggleTheme(): void;
  setDrawer(open: boolean): void;
}

const prefersDark = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      theme: prefersDark() ? "dark" : "light",
      drawerOpen: false,
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setDrawer: (drawerOpen) => set({ drawerOpen }),
    }),
    { name: "dsa:v1:theme", partialize: (s) => ({ theme: s.theme }) },
  ),
);
