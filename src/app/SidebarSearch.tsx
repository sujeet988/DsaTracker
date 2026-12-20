import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { marketing } from "@/config/marketing";

/** Sidebar search. Sends you to the Questions page filtered by what you typed. */
export function SidebarSearch({ onNavigate }: { onNavigate?: () => void }) {
  const [term, setTerm] = useState("");
  const navigate = useNavigate();
  return (
    <form
      role="search"
      className="position-relative"
      onSubmit={(e) => {
        e.preventDefault();
        const q = term.trim();
        navigate(q ? `/app/questions?q=${encodeURIComponent(q)}` : "/app/questions");
        onNavigate?.();
      }}
    >
      <label htmlFor="sidebar-search" className="visually-hidden">Search questions</label>
      <i className="bi bi-search sidebar-search-icon" aria-hidden="true" />
      <input id="sidebar-search" type="search" className="form-control sidebar-search" placeholder={marketing.sidebar.searchPlaceholder} value={term} onChange={(e) => setTerm(e.target.value)} />
    </form>
  );
}
