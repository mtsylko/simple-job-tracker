import { useMemo } from 'react';
import { Check, Pencil } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useAppFooterAction } from '@/app/app-footer-action-hooks';
import { Button } from '@job-tracker/ui/components/button';
import { useIsMobile } from '@job-tracker/ui/hooks/use-mobile';
import { cn } from '@job-tracker/ui/lib/utils';

type FormActionsFooterProps = {
  formId: string;
  isSubmitting: boolean;
  /** When given, the "Unsaved changes" hint shows only while true. */
  isDirty?: boolean;
  submitLabel: string;
  submittingLabel?: string;
  onCancel?: () => void;
  /** Cancel leaves the page, as the close button in FormPageHead's phone bar does, so phones show only that one. */
  cancelLeavesPage?: boolean;
  cancelLabel?: string;
  hint?: string;
  className?: string;
};

export function FormActionsFooter({
  formId,
  isSubmitting,
  isDirty,
  submitLabel,
  submittingLabel,
  onCancel,
  cancelLeavesPage = false,
  cancelLabel,
  hint,
  className
}: FormActionsFooterProps) {
  const { t } = useTranslation('common');
  const resolvedSubmittingLabel = submittingLabel ?? t('form.saving');
  const resolvedCancelLabel = cancelLabel ?? t('form.cancel');
  const resolvedHint =
    hint ?? (isDirty === false ? null : t('form.unsavedChanges'));

  const isMobile = useIsMobile();
  const showCancel = Boolean(onCancel) && !(isMobile && cancelLeavesPage);

  const actionNode = useMemo(() => {
    const cancelButton = showCancel ? (
      <Button
        type="button"
        variant="outline"
        onClick={onCancel}
        disabled={isSubmitting}
        className={cn(isMobile && 'h-11 text-sm')}
      >
        {resolvedCancelLabel}
      </Button>
    ) : null;
    const submitButton = (
      <Button
        type="submit"
        form={formId}
        disabled={isSubmitting}
        className={cn(isMobile && 'h-11 flex-1 text-sm')}
      >
        <Check className="size-3.5" aria-hidden="true" />
        {isSubmitting ? resolvedSubmittingLabel : submitLabel}
      </Button>
    );

    // Phones have no room for the hint: the buttons take the whole bar
    if (isMobile) {
      return (
        <div className={cn('flex w-full items-center gap-2', className)}>
          {cancelButton}
          {submitButton}
        </div>
      );
    }

    return (
      <div
        className={cn(
          'flex w-full items-center justify-between gap-4',
          className
        )}
      >
        {resolvedHint ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Pencil className="size-3" aria-hidden="true" />
            {resolvedHint}
          </span>
        ) : (
          <span />
        )}
        <div className="flex items-center gap-2">
          {cancelButton}
          {submitButton}
        </div>
      </div>
    );
  }, [
    className,
    formId,
    isMobile,
    isSubmitting,
    onCancel,
    resolvedCancelLabel,
    resolvedHint,
    resolvedSubmittingLabel,
    showCancel,
    submitLabel
  ]);

  useAppFooterAction(actionNode);

  return null;
}
