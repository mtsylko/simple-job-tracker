import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useAppHeaderAction } from '@/app/app-header-action-hooks';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

type FormPageHeadProps = {
  title: string;
  backLabel: string;
  onBack: () => void;
  /** A line under the title, such as an edited record's status; on phones it opens the form. */
  meta?: ReactNode;
};

// Phones swap the back link and the title for a close button and the title in the top bar
export function FormPageHead({
  title,
  backLabel,
  onBack,
  meta
}: FormPageHeadProps) {
  const { t } = useTranslation('common');
  const isMobile = useIsMobile();
  const onBackRef = useRef(onBack);
  useEffect(() => {
    onBackRef.current = onBack;
  }, [onBack]);

  const closeLabel = t('dialog.close');
  const phoneBar = useMemo(
    () => (
      <>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={closeLabel}
          onClick={() => onBackRef.current()}
          className="size-12 text-foreground"
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
        {/* The padding keeps descenders inside the clip that truncate sets on a cap-trimmed box */}
        <h1 className="m-0 min-w-0 truncate py-1.5 text-lg font-medium tracking-display text-foreground [text-box:cap_alphabetic]">
          {title}
        </h1>
      </>
    ),
    [closeLabel, title]
  );
  useAppHeaderAction(isMobile ? phoneBar : null);

  if (isMobile) {
    return meta ? <div className="mb-4">{meta}</div> : null;
  }

  return (
    <div className="mb-6">
      <Button
        type="button"
        variant="link"
        onClick={onBack}
        className="mb-2 px-0 text-sm text-muted-foreground hover:no-underline"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {backLabel}
      </Button>
      <h1 className="m-0 text-2xl font-medium leading-display tracking-display text-foreground">
        {title}
      </h1>
      {meta && <div className="mt-2">{meta}</div>}
    </div>
  );
}
