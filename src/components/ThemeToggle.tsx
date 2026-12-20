import { useUi } from "@/core/ui";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useUi();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className={`btn btn-icon ${className}`} onClick={toggleTheme} aria-label={`Switch to ${next} mode`}>
      <i className={`bi bi-${theme === "dark" ? "sun" : "moon-stars"}`} aria-hidden="true" />
    </button>
  );
}
