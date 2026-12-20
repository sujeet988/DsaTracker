import { useState } from "react";
import type { ID } from "@/types";

/** Which rows are ticked. Small on purpose: easy to read and to test. */
export function useSelection() {
  const [selected, setSelected] = useState<Set<ID>>(new Set());

  return {
    selected,
    toggle(id: ID) {
      setSelected((current) => {
        const next = new Set(current);
        if (!next.delete(id)) next.add(id);
        return next;
      });
    },
    /** Tick or untick several rows at once (a pattern section, or everything shown). */
    setMany(ids: ID[], on: boolean) {
      setSelected((current) => {
        const next = new Set(current);
        ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
        return next;
      });
    },
    clear() {
      setSelected(new Set());
    },
  };
}
