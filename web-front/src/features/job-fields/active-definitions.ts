import type { JobFieldDefinition } from '@job-tracker/shared';

/** Archived definitions stop rendering; the values applications stored for them are kept. */
export function activeDefinitions(
  definitions: JobFieldDefinition[]
): JobFieldDefinition[] {
  return definitions
    .filter((definition) => definition.archivedAt === null)
    .sort((first, second) => first.sortOrder - second.sortOrder);
}
