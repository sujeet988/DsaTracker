import type { Item } from "@/types";

/** Placeholder for item kinds that are not built yet (coding, ai). Replace with a real renderer later. */
export function ComingSoonRenderer({ item }: { item: Item }) {
  return (
    <span className="text-body-secondary">
      {item.title} <span className="badge text-bg-secondary">Soon</span>
    </span>
  );
}
