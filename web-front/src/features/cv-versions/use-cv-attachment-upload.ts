import { useState } from 'react';

import { uploadCvVersionAttachment } from '@/features/cv-versions/cv-version-api';
import { trackCvAttachmentUploaded } from '@/lib/analytics-events';

/** A local upload finishes in ~10ms, too fast to paint — hold the bar long enough to read. */
const MIN_UPLOAD_VISIBLE_MS = 600;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** The CV file field's upload: the stored path goes to `onAttachmentChange`, the field shows `label`. */
export function useCvAttachmentUpload({
  attachment,
  onAttachmentChange,
  initialLabel = ''
}: {
  attachment: string;
  onAttachmentChange: (attachment: string) => void;
  initialLabel?: string;
}) {
  const [label, setLabel] = useState(initialLabel);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  async function upload(file: File) {
    const previousLabel = label;
    const previousAttachment = attachment;
    const startedAt = Date.now();

    setLabel(file.name);
    onAttachmentChange('');
    setUploadPercent(0);

    try {
      const uploaded = await uploadCvVersionAttachment(file, setUploadPercent);
      onAttachmentChange(uploaded);
      trackCvAttachmentUploaded();
      setUploadPercent(100);
      await delay(
        Math.max(0, MIN_UPLOAD_VISIBLE_MS - (Date.now() - startedAt))
      );
    } catch (error) {
      // Keep whatever was attached before, and let the field render the message
      setLabel(previousLabel);
      onAttachmentChange(previousAttachment);
      throw error;
    } finally {
      setUploadPercent(null);
    }
  }

  return { label, setLabel, uploadPercent, upload };
}
