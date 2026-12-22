import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { buttonVariants } from '@job-tracker/ui/components/button-variants';
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger
} from '@job-tracker/ui/components/popover';
import {
  percent,
  SAME_COMPANY_DAYS
} from '@/features/analytics/analytics-stats';
import { cn } from '@job-tracker/ui/lib/utils';

type SumRow = {
  label: string;
  value: string;
  isTotal?: boolean;
  startsGroup?: boolean;
};

/** The sum behind Heard back, on the user's own figures: applications, folded repeats, companies, replies. */
export function HeardBackSum({
  sent,
  companies,
  heard,
  entryLabel
}: {
  sent: number;
  companies: number;
  heard: number;
  entryLabel: string;
}) {
  const { t } = useTranslation('analytics');
  const folded = sent - companies;

  const rows: SumRow[] = [
    { label: t('kpi.heard.sum.sent'), value: String(sent) },
    {
      label: t('kpi.heard.sum.sameCompany', { count: SAME_COMPANY_DAYS }),
      value: folded > 0 ? `−${folded}` : '0'
    },
    {
      label: t('kpi.heard.sum.companies'),
      value: String(companies),
      isTotal: true,
      startsGroup: true
    },
    {
      label: t('kpi.heard.sum.past', { status: entryLabel }),
      value: String(heard)
    },
    {
      label: t('kpi.heard.label'),
      value: `${percent(heard, companies)}%`,
      isTotal: true
    }
  ];

  return (
    <Popover>
      <PopoverTrigger
        type="button"
        aria-label={t('kpi.heard.sum.title')}
        className={cn(
          buttonVariants({ variant: 'ghost', size: 'icon-xs' }),
          'relative -my-0.5 text-ink-3 after:absolute after:-inset-x-3 after:-inset-y-2'
        )}
      >
        <Info className="size-3.5" aria-hidden="true" />
      </PopoverTrigger>

      <PopoverContent align="start" className="gap-3 p-3">
        <PopoverTitle className="mb-2">{t('kpi.heard.sum.title')}</PopoverTitle>
        <dl className="flex flex-col gap-1.5">
          {rows.map((row) => (
            <div
              key={row.label}
              className={cn(
                'flex items-baseline justify-between gap-4',
                row.startsGroup && 'border-t border-border pt-1.5'
              )}
            >
              <dt
                className={
                  row.isTotal ? 'font-medium text-foreground' : 'text-ink-2'
                }
              >
                {row.label}
              </dt>
              <dd
                className={cn(
                  'num m-0 shrink-0 text-foreground',
                  row.isTotal && 'font-medium'
                )}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
        <PopoverDescription>
          {t('kpi.heard.sum.note', {
            count: SAME_COMPANY_DAYS,
            status: entryLabel
          })}
        </PopoverDescription>
      </PopoverContent>
    </Popover>
  );
}
