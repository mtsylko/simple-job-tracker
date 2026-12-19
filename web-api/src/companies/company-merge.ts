import type { CompanyEntity } from './company.entity';

type MergedFields = Pick<
  CompanyEntity,
  'website' | 'notes' | 'blacklistedAt' | 'blacklistReason'
>;

/** What merged companies keep, from their rows with the kept one first. */
export function mergedFields(rows: CompanyEntity[]): MergedFields {
  const blacklisted = rows.filter((row) => row.blacklistedAt);
  const blacklistedTimes = blacklisted.flatMap((row) =>
    row.blacklistedAt ? [row.blacklistedAt.getTime()] : []
  );
  return {
    website: rows.find((row) => row.website)?.website ?? null,
    notes: joinDistinct(
      rows.map((row) => row.notes),
      '\n\n'
    ),
    blacklistedAt:
      blacklistedTimes.length > 0
        ? new Date(Math.min(...blacklistedTimes))
        : null,
    blacklistReason: joinDistinct(
      blacklisted.map((row) => row.blacklistReason),
      '; '
    )
  };
}

function joinDistinct(
  texts: (string | null)[],
  separator: string
): string | null {
  const distinct = [
    ...new Set(texts.filter((text): text is string => Boolean(text)))
  ];
  return distinct.length > 0 ? distinct.join(separator) : null;
}
