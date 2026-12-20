import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Theme = "light" | "dark";

interface UiState {
  theme: Theme;
  drawerOpen: boolean;
  /** Desktop sidebar shrunk to an icon strip. Remembered between visits. */
  sidebarCollapsed: boolean;
  toggleTheme(): void;
  setDrawer(open: boolean): void;
  toggleSidebar(): void;
}

const prefersDark = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches;

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      theme: prefersDark() ? "dark" : "light",
      drawerOpen: false,
      sidebarCollapsed: false,
      toggleTheme: () => set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setDrawer: (drawerOpen) => set({ drawerOpen }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
    }),
    { name: "dsa:v1:theme", partialize: (s) => ({ theme: s.theme, sidebarCollapsed: s.sidebarCollapsed }) },
  ),
);
