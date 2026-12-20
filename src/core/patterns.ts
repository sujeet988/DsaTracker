import type { ID, Item } from "@/types";

/**
 * Moves questions into another pattern (module), placing them at the end of it.
 * Items already in that pattern, and items that are not questions, are left alone.
 */
export function moveToModule(items: readonly Item[], ids: readonly ID[], moduleId: ID): Item[] {
  const moving = new Set(ids);
  const stayingOrders = items.filter((item) => item.moduleId === moduleId && !moving.has(item.id)).map((item) => item.order);
  let lastOrder = Math.max(0, ...stayingOrders);

  return items.map((item) => {
    const shouldMove = moving.has(item.id) && item.kind === "question" && item.moduleId !== moduleId;
    if (!shouldMove) return item;
    lastOrder += 1;
    return { ...item, moduleId, order: lastOrder };
  });
}

/** True if another pattern in the list already uses this name (ignoring case and spaces). */
export function patternNameTaken(titles: readonly string[], name: string): boolean {
  const wanted = name.trim().toLowerCase();
  return titles.some((title) => title.trim().toLowerCase() === wanted);
}

/** Order number for a new pattern: one after the last. */
export function nextPatternOrder(orders: readonly number[]): number {
  return Math.max(0, ...orders) + 1;
}
