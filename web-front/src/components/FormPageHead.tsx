import { type ReactNode, useEffect, useMemo, useRef } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useAppHeaderAction } from '@/app/app-header-action-hooks';
import { Button } from '@job-tracker/ui/components/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger
} from '@job-tracker/ui/components/tooltip';
import { useIsMobile } from '@job-tracker/ui/hooks/use-mobile';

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
    // Rows of the list pages' title height (h-9 under pt-7), so the title sits on the sidebar logo's line as theirs do
    <div className="mb-6 flex items-start gap-2">
      <div className="flex h-9 shrink-0 items-center">
        {/* base-ui tooltips are not announced, so the label is the button's name too */}
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label={backLabel}
                onClick={onBack}
              />
            }
          >
            <ArrowLeft aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{backLabel}</TooltipContent>
        </Tooltip>
      </div>
      {/* The line under the title starts where the title does, not under the arrow */}
      {/* A flex column, so the title's margin adds to the line's mt-2 instead of collapsing into it */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Margins of half the h-9 row left after the capitals: the first line sits on the arrow even when a long title wraps */}
        <h1 className="m-0 my-[calc((2.25rem-1cap)/2)] text-2xl font-medium leading-display tracking-display text-foreground [text-box:cap_alphabetic]">
          {title}
        </h1>
        {meta && <div className="mt-2">{meta}</div>}
      </div>
    </div>
  );
}
