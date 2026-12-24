/** Joins CSS class names, skipping the empty ones (`false`, `null`, `undefined`, `""`). */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
