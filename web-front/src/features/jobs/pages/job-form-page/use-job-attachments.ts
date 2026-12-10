import { useCallback, useEffect, useState } from 'react';
import type { JobAttachment } from '@job-tracker/shared';

import {
  deleteJobAttachment,
  listJobAttachments,
  uploadJobAttachment
} from '@/features/jobs/job-attachments-api';
import { readErrorMessage } from '@/features/utils';

export type StagedAttachment = { key: string; file: File };

export type AttachmentSaveFailure = { fileName: string; message: string };

/** The application's files: a pick on a saved job uploads at once, removals and a new job's picks wait for the form's save. */
export function useJobAttachments(jobId: string | undefined) {
  const [saved, setSaved] = useState<JobAttachment[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(jobId));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [staged, setStaged] = useState<StagedAttachment[]>([]);
  const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  // The drop zone takes one file at a time, so at most one upload runs.
  const [upload, setUpload] =
    useState<Promise<AttachmentSaveFailure | null> | null>(null);

  useEffect(() => {
    if (!jobId) return;
    // The form remounts per job, so loading starts true from the initial state.
    let cancelled = false;
    listJobAttachments(jobId)
      .then((list) => {
        if (!cancelled) setSaved(list);
      })
      .catch((error: unknown) => {
        if (!cancelled) setLoadError(readErrorMessage(error));
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [jobId]);

  /** Rejects when the upload fails, so the drop zone shows why. */
  const add = useCallback(
    async (file: File) => {
      if (!jobId) {
        setStaged((prev) => [...prev, { key: crypto.randomUUID(), file }]);
        return;
      }

      const request = uploadJobAttachment(jobId, file);
      setUpload(
        request.then(
          () => null,
          (error: unknown) => ({
            fileName: file.name,
            message: readErrorMessage(error)
          })
        )
      );
      try {
        const attachment = await request;
        setSaved((prev) => [...prev, attachment]);
      } finally {
        setUpload(null);
      }
    },
    [jobId]
  );

  const unstage = useCallback((key: string) => {
    setStaged((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const toggleRemoved = useCallback((id: string) => {
    setRemovedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /** Applies the held changes to the saved job and waits for an upload running at Save; reports the files that failed. */
  async function commit(targetJobId: string): Promise<AttachmentSaveFailure[]> {
    const failures: AttachmentSaveFailure[] = [];

    const uploadFailure = await upload;
    if (uploadFailure) failures.push(uploadFailure);

    for (const attachment of saved) {
      if (!removedIds.has(attachment.id)) continue;
      try {
        await deleteJobAttachment(targetJobId, attachment.id);
      } catch (error) {
        failures.push({
          fileName: attachment.fileName,
          message: readErrorMessage(error)
        });
      }
    }

    for (const { file } of staged) {
      try {
        await uploadJobAttachment(targetJobId, file);
      } catch (error) {
        failures.push({
          fileName: file.name,
          message: readErrorMessage(error)
        });
      }
    }

    return failures;
  }

  return {
    saved,
    staged,
    removedIds,
    isLoading,
    loadError,
    // A file marked for removal holds its slot until the save deletes it.
    fileCount: saved.length + staged.length,
    hasChanges: staged.length > 0 || removedIds.size > 0 || upload !== null,
    add,
    unstage,
    toggleRemoved,
    commit
  };
}

export type JobAttachmentsState = ReturnType<typeof useJobAttachments>;
