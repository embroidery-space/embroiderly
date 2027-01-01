import type { MenuItem, MenuItems } from "../components/Menu/MenuContent.vue";

/** Returns menu items as groups, wrapping a flat list in a single group. */
export function normalizeMenuItems<T extends MenuItem>(items: MenuItems<T> | undefined): T[][] {
  if (!items?.length) return [];
  if (Array.isArray(items[0])) return items as T[][];
  return [items as T[]];
}
