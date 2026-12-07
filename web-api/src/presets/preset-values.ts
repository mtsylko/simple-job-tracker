/** Keeps the offered values that the user left ticked, in the catalog's order. */
export function kept(presetValues: string[], picked: string[]): string[] {
  const pickedSet = new Set(picked);
  return presetValues.filter((value) => pickedSet.has(value));
}
