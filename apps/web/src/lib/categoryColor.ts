import { CATEGORY_COLORS } from '@jeopardy/game-core';
import type { CategoryColor } from '@jeopardy/game-core';

const CATEGORY_VAR_BY_COLOR: Record<CategoryColor, string> = {
  [CATEGORY_COLORS[0]]: 'var(--color-cat-1)',
  [CATEGORY_COLORS[1]]: 'var(--color-cat-2)',
  [CATEGORY_COLORS[2]]: 'var(--color-cat-3)',
  [CATEGORY_COLORS[3]]: 'var(--color-cat-4)',
  [CATEGORY_COLORS[4]]: 'var(--color-cat-5)',
};

/**
 * Übersetzt eine Kategoriefarbe aus dem Kernmodell in das passende Design-Token.
 * So greift jedes Theme (Standard, Weihnachten Dunkel/Hell) ohne Änderungen an
 * den Fragensets oder den Kern-Selektoren.
 */
export function themeCategoryColor(color: CategoryColor): string {
  return CATEGORY_VAR_BY_COLOR[color];
}

export function themeCategoryColorAt(index: number): string {
  const slot = ((index % CATEGORY_COLORS.length) + CATEGORY_COLORS.length) % CATEGORY_COLORS.length;
  return `var(--color-cat-${slot + 1})`;
}
