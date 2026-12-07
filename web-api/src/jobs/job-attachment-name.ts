import path from 'node:path';
import { JOB_ATTACHMENT_TYPES } from '@job-tracker/shared';

const MAX_FILE_NAME_LENGTH = 200;

// Control characters and path separators never reach the stored name.
export function cleanFileName(name: string): string {
  const cleaned = path
    .basename(name.replace(/\\/g, '/'))
    .replace(/[\p{Cc}"]/gu, '')
    .trim();
  if (!cleaned) return 'attachment';

  // Trim the stem by code point so the extension and surrogate pairs survive.
  const chars = Array.from(cleaned);
  if (chars.length <= MAX_FILE_NAME_LENGTH) return cleaned;
  const ext = Array.from(path.extname(cleaned)).slice(0, 16);
  const stem = chars
    .slice(0, MAX_FILE_NAME_LENGTH - ext.length)
    .join('')
    .trimEnd();
  return `${stem}${ext.join('')}`;
}

export function contentTypeOf(fileName: string): string | null {
  return JOB_ATTACHMENT_TYPES[path.extname(fileName).toLowerCase()] ?? null;
}
