/** Empty or whitespace-only text collapses to null rather than a blank value. */
export function normalizeText(raw: string | null | undefined): string | null {
  const trimmed = raw?.trim();
  return trimmed ? trimmed : null;
}
