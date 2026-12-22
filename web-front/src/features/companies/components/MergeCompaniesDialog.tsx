import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { normalizeCompanyName, type CompanySummary } from '@job-tracker/shared';

import { Modal } from '@job-tracker/ui/modal';
import { handleRadioGroupKeyDown, radioTabIndex } from '@/lib/radio-group-keys';
import { cn } from '@job-tracker/ui/lib/utils';

/** The one with the most applications, then the shortest name, as "Northwind" over "Northwind Poland". */
function likelyName(companies: CompanySummary[]): string {
  const [first] = [...companies].sort(
    (a, b) =>
      b.applicationCount - a.applicationCount || a.name.length - b.name.length
  );
  return first ? normalizeCompanyName(first.name) : '';
}

export function MergeCompaniesDialog({
  companies,
  isPending,
  onConfirm,
  onCancel
}: {
  /** Null while the dialog is closed. */
  companies: CompanySummary[] | null;
  isPending: boolean;
  onConfirm: (into: CompanySummary) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation('companies');
  // Kept after closing, so the list survives the exit animation.
  const [shown, setShown] = useState<CompanySummary[]>([]);
  const [picked, setPicked] = useState('');

  if (companies && companies !== shown) {
    setShown(companies);
    setPicked(likelyName(companies));
  }

  const into = shown.find(
    (company) => normalizeCompanyName(company.name) === picked
  );
  const applicationCount = shown.reduce(
    (sum, company) => sum + company.applicationCount,
    0
  );

  return (
    <Modal
      open={companies !== null}
      title={t('merge.title', { count: shown.length })}
      description={t('merge.body', { count: applicationCount })}
      confirmLabel={t('merge.confirm')}
      cancelLabel={t('form.cancel')}
      confirmPending={isPending}
      confirmDisabled={!into}
      onConfirm={() => {
        if (into) onConfirm(into);
      }}
      onCancel={onCancel}
    >
      <div
        role="radiogroup"
        aria-label={t('merge.nameLabel')}
        className="-m-0.5 flex max-h-80 flex-col gap-2 overflow-y-auto p-0.5"
      >
        {shown.map((company, index) => {
          const key = normalizeCompanyName(company.name);
          const isChecked = key === picked;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={isChecked}
              tabIndex={radioTabIndex(isChecked, index, Boolean(into))}
              disabled={isPending}
              onClick={() => setPicked(key)}
              onKeyDown={(event) =>
                handleRadioGroupKeyDown(event, (next) =>
                  setPicked(normalizeCompanyName(shown[next].name))
                )
              }
              className={cn(
                'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg border px-3 text-left text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50',
                isChecked ? 'border-clay' : 'border-border hover:bg-muted'
              )}
            >
              <span
                className={cn(
                  'flex size-4 shrink-0 items-center justify-center rounded-full border',
                  isChecked ? 'border-clay' : 'border-input'
                )}
                aria-hidden="true"
              >
                {isChecked && <span className="size-2 rounded-full bg-clay" />}
              </span>
              <span className="min-w-0 flex-1 truncate text-foreground">
                {company.name}
              </span>
              <span className="num shrink-0 text-muted-foreground">
                {t('details.applicationCount', {
                  count: company.applicationCount
                })}
              </span>
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
