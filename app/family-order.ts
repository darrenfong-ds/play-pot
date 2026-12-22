// The order staff drag the rows into. It is kept apart from the shift record, so
// moving a row can never change a timer, a count or a family.
export const ORDER_KEY = "play-pot.order";

type Ordered = { id: string };

/**
 * `byDue` is the usual order, newest first. Rows that were dragged keep their
 * place; anyone else joins above the first row that is due before them, so a new
 * family still arrives at the top.
 */
export function arrangeFamilies<T extends Ordered>(byDue: T[], order: string[]): T[] {
  const placed = order.flatMap((id) => byDue.filter((family) => family.id === id));
  if (!placed.length) return byDue;
  const rank = new Map(byDue.map((family, index) => [family.id, index]));
  const rankOf = (family: T) => rank.get(family.id) ?? 0;
  // Soonest due first, so each one can take its place among those already there.
  for (const family of [...byDue].reverse()) {
    if (order.includes(family.id)) continue;
    const next = placed.findIndex((other) => rankOf(other) > rankOf(family));
    placed.splice(next < 0 ? placed.length : next, 0, family);
  }
  return placed;
}

export function readOrder(): string[] {
  try {
    const saved: unknown = JSON.parse(window.localStorage.getItem(ORDER_KEY) ?? "[]");
    return Array.isArray(saved)
      ? [...new Set(saved.filter((id): id is string => typeof id === "string"))]
      : [];
  } catch {
    return [];
  }
}

export function saveOrder(order: string[]) {
  try {
    if (order.length) window.localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    else window.localStorage.removeItem(ORDER_KEY);
  } catch {
    // The rows still move now; this phone just will not remember it.
  }
}
