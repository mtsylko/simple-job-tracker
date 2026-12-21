import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { AnalyticsCard } from '@/features/analytics/components/AnalyticsCard';
import {
  averageOfWholeBins,
  countScale,
  parseIso,
  type SentSeries
} from '@/features/analytics/analytics-stats';
import { useThinnedLabels } from '@/features/analytics/use-thinned-labels';
import { cn } from '@job-tracker/ui/lib/utils';

/** Bars carry their count on top only while there is room to read it; past that the axis shows. */
const MAX_LABELLED_BINS = 12;
/** A week's label is a long date range, so at most this many show however wide the card; every month is named where it fits. */
const MAX_WEEK_LABELS = 6;

/** The bar's own box, so a label can line up with the bar rather than the column. */
const BAR_BOX = 'mx-auto w-full max-w-14';

/** Dates on the axis put the day first ("7–13 Dec"), so English takes the international order. */
const axisLocale = (language: string) =>
  language === 'en' ? 'en-001' : language;

export function SentOverTimeCard({
  series,
  className
}: {
  series: SentSeries;
  className?: string;
}) {
  const { t, i18n } = useTranslation('analytics');
  const { unit, from, bins } = series;

  const binLabel = useMemo(() => {
    const locale = axisLocale(i18n.language);
    const days = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short'
    });
    // Across New Year formatRange adds both years, too long for a label.
    const dayRange = (first: Date, last: Date) =>
      first.getFullYear() === last.getFullYear()
        ? days.formatRange(first, last)
        : `${days.format(first)} – ${days.format(last)}`;

    if (unit === 'week') {
      return (start: string) => {
        const last = parseIso(start);
        last.setDate(last.getDate() + 6);
        return dayRange(parseIso(start < from ? from : start), last);
      };
    }

    const spansYears =
      bins.length > 0 &&
      bins[0]!.start.slice(0, 4) !== bins[bins.length - 1]!.start.slice(0, 4);
    const year = spansYears ? ({ year: '2-digit' } as const) : {};
    const months = new Intl.DateTimeFormat(locale, {
      month: 'short',
      ...year
    });
    const cutMonth = new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      ...year
    });
    return (start: string) => {
      if (start >= from) return months.format(parseIso(start));
      const first = parseIso(from);
      return cutMonth.formatRange(
        first,
        new Date(first.getFullYear(), first.getMonth() + 1, 0)
      );
    };
  }, [bins, unit, from, i18n.language]);

  const dayFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(axisLocale(i18n.language), {
        dateStyle: 'medium'
      }),
    [i18n.language]
  );

  const total = bins.reduce((sum, bin) => sum + bin.count, 0);
  const current = bins[bins.length - 1]?.count ?? 0;
  // A zero average would sit on the baseline, so it draws nothing.
  const average = averageOfWholeBins(series) || null;
  const averageLabel =
    average !== null
      ? t(unit === 'week' ? 'sent.averageWeek' : 'sent.averageMonth', {
          average: average.toLocaleString(i18n.language, {
            maximumFractionDigits: 1
          })
        })
      : null;
  const ticks = countScale(Math.max(0, ...bins.map((bin) => bin.count)));
  const top = ticks[ticks.length - 1]!;
  const labelled = bins.length <= MAX_LABELLED_BINS;
  // Counted back from the current bin, so the period in progress is always named.
  const xStep = unit === 'week' ? Math.ceil(bins.length / MAX_WEEK_LABELS) : 1;

  const label = (index: number) =>
    index === bins.length - 1
      ? t(unit === 'week' ? 'sent.currentWeek' : 'sent.currentMonth')
      : binLabel(bins[index]!.start);

  const xLabelsRef = useRef<HTMLDivElement>(null);
  useThinnedLabels(xLabelsRef, bins.map((_, index) => label(index)).join('|'));

  const columns = {
    gridTemplateColumns: `repeat(${Math.max(bins.length, 1)}, minmax(0, 1fr))`
  };
  const columnGap = bins.length > 20 ? 'gap-x-px' : 'gap-x-2';

  return (
    <AnalyticsCard
      title={t(unit === 'week' ? 'sent.titleWeek' : 'sent.titleMonth')}
      meta={t(unit === 'week' ? 'sent.metaWeek' : 'sent.metaMonth', {
        current
      })}
      className={className}
    >
      {averageLabel && (
        <p className="mb-2 flex items-center gap-2 text-xs text-ink-3">
          <span
            aria-hidden
            className="w-4 border-t border-dashed border-ink-3"
          />
          {averageLabel}
        </p>
      )}
      <div
        role="img"
        aria-label={t('sent.chartLabel', {
          count: total,
          from: dayFormat.format(parseIso(from)),
          to: dayFormat.format(new Date())
        })}
        className={cn(
          'grid min-h-48 flex-1 grid-rows-[1fr_auto] gap-x-2',
          labelled ? 'grid-cols-1' : 'grid-cols-[auto_minmax(0,1fr)]'
        )}
      >
        {!labelled && (
          <div className="relative w-7 text-xs text-ink-3">
            {ticks.map((tick) => (
              <span
                key={tick}
                className="num absolute right-0 translate-y-1/2 leading-none"
                style={{ bottom: `${(tick / top) * 100}%` }}
              >
                {tick}
              </span>
            ))}
          </div>
        )}

        {/* Room above the plot for the count on the tallest bar. */}
        <div className={cn('relative', labelled && 'mt-5')}>
          {(labelled ? [0] : ticks).map((tick) => (
            <span
              key={tick}
              aria-hidden
              className={cn(
                'absolute inset-x-0 h-px',
                tick === 0 ? 'bg-warm-line' : 'bg-warm-surface-2'
              )}
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}
          <div
            className={cn('absolute inset-0 grid', columnGap)}
            style={columns}
          >
            {bins.map((bin, index) => {
              const height = `${(bin.count / top) * 100}%`;
              const isCurrent = index === bins.length - 1;
              return (
                <div
                  key={bin.start}
                  title={`${label(index)}: ${bin.count}`}
                  className="relative"
                >
                  {bin.count > 0 && (
                    <span
                      className={cn(
                        'absolute inset-x-0 bottom-0',
                        BAR_BOX,
                        isCurrent ? 'bg-clay' : 'bg-clay/40'
                      )}
                      style={{ height }}
                    />
                  )}
                </div>
              );
            })}
          </div>
          {average !== null && (
            <span
              aria-hidden
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink-3"
              style={{ bottom: `${(average / top) * 100}%` }}
            />
          )}
          {labelled && (
            <div
              aria-hidden
              className={cn(
                'pointer-events-none absolute inset-0 grid',
                columnGap
              )}
              style={columns}
            >
              {bins.map((bin) => (
                <div key={bin.start} className="relative">
                  {/* Over the average line, which breaks around the count. */}
                  <span
                    className="num absolute left-1/2 mb-1 -translate-x-1/2 bg-card px-1 text-xs text-ink-2"
                    style={{ bottom: `${(bin.count / top) * 100}%` }}
                  >
                    {bin.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {!labelled && <span />}
        <div
          ref={xLabelsRef}
          aria-hidden
          className={cn('mt-2 grid text-xs text-ink-3', columnGap)}
          style={columns}
        >
          {bins.map((bin, index) => {
            const fromEnd = bins.length - 1 - index;
            if (fromEnd % xStep !== 0) return <span key={bin.start} />;
            return (
              <span
                key={bin.start}
                className={cn(
                  BAR_BOX,
                  'flex',
                  // The outer labels run inwards from their bar, so they never leave the card.
                  fromEnd === 0
                    ? 'justify-end'
                    : index === 0
                      ? 'justify-start'
                      : 'justify-center'
                )}
              >
                <span
                  data-axis-label
                  className={cn(
                    'num whitespace-nowrap',
                    fromEnd === 0 && 'font-medium text-ink'
                  )}
                >
                  {label(index)}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </AnalyticsCard>
  );
}
