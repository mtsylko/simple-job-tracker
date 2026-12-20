import { Fragment, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AnalyticsKpis } from '@/features/analytics/components/AnalyticsKpis';
import { AnalyticsRangePicker } from '@/features/analytics/components/AnalyticsRangePicker';
import { ClosedOutcomesCard } from '@/features/analytics/components/ClosedOutcomesCard';
import { CvVersionsCard } from '@/features/analytics/components/CvVersionsCard';
import { HeardBackSum } from '@/features/analytics/components/HeardBackSum';
import { PipelineCard } from '@/features/analytics/components/PipelineCard';
import { SentOverTimeCard } from '@/features/analytics/components/SentOverTimeCard';
import {
  binSent,
  countCompanies,
  countPipeline,
  MIN_COMPANIES_FOR_RATE,
  parseIso,
  percent,
  summarizeClosed,
  summarizeCvs
} from '@/features/analytics/analytics-stats';
import { buildStatusProgress } from '@/features/analytics/status-progress';
import {
  analyticsRangeCutoff,
  useAnalyticsRange,
  useJobsInRange
} from '@/features/analytics/use-analytics-range';
import type { CvVersionRow } from '@/features/cv-versions/types';
import { isClosed, type JobRow } from '@/features/jobs/types';
import { useJobStatusOptions } from '@/features/jobs/use-job-status-options';

const DAY_MS = 86_400_000;

function daysSince(iso: string, now: Date): number {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(
    0,
    Math.round((today.getTime() - parseIso(iso).getTime()) / DAY_MS)
  );
}

export function AnalyticsPage({
  jobs,
  cvVersions = []
}: {
  jobs: JobRow[];
  cvVersions?: CvVersionRow[];
}) {
  const { t } = useTranslation('analytics');
  const { range, setRange } = useAnalyticsRange();

  // Every block below reads this, so the range applies from one place.
  const scopedJobs = useJobsInRange(jobs, range);

  // The stages are the user's statuses, so every "past applied" figure is derived from their order.
  const { statusOptions } = useJobStatusOptions();
  const progress = useMemo(
    () => buildStatusProgress(statusOptions),
    [statusOptions]
  );
  const entryLabel = progress.entryLabel ?? '';

  const series = useMemo(
    () => binSent(scopedJobs, analyticsRangeCutoff(range)),
    [scopedJobs, range]
  );
  const pipeline = useMemo(
    () => countPipeline(scopedJobs, progress),
    [scopedJobs, progress]
  );
  const cvSummary = useMemo(
    () => summarizeCvs(scopedJobs, cvVersions, progress.hasProgressed),
    [scopedJobs, cvVersions, progress]
  );
  const { companies, heard } = useMemo(
    () => countCompanies(scopedJobs, progress.hasProgressed),
    [scopedJobs, progress]
  );
  const closedSummary = useMemo(
    () => summarizeClosed(scopedJobs, progress.hasProgressed),
    [scopedJobs, progress]
  );

  const now = new Date();
  const sent = scopedJobs.length;
  const openJobs = scopedJobs.filter((job) => !isClosed(job));
  const interviewing = openJobs.filter(progress.isInterviewing);
  const atFinal = openJobs.filter(progress.isFinal);

  const interviewingBreakdown = pipeline.stages
    .filter((stage) => interviewing.some((job) => job.status === stage.label))
    // Each item keeps its separator, so a wrapped line never ends on a "·".
    .map((stage, index) => (
      <Fragment key={stage.label}>
        {index > 0 && ' '}
        <span className="whitespace-nowrap">
          {index > 0 && '· '}
          {stage.label} {stage.count}
        </span>
      </Fragment>
    ));

  const finalDetail = (() => {
    if (atFinal.length === 0) return t('kpi.final.none');
    if (atFinal.length === 1) {
      const job = atFinal[0]!;
      return t('kpi.final.one', {
        company: job.company,
        count: daysSince(job.statusChangedAt, now)
      });
    }
    if (atFinal.length === 2) {
      return t('kpi.final.two', {
        first: atFinal[0]!.company,
        second: atFinal[1]!.company
      });
    }
    return t('kpi.final.many', {
      companies: atFinal
        .slice(0, 2)
        .map((job) => job.company)
        .join(', '),
      count: atFinal.length - 2
    });
  })();

  const finding = (() => {
    if (sent === 0) return t('finding.none');
    const { best } = cvSummary;
    const top = cvSummary.rows[0];
    if (
      best &&
      top &&
      best !== top &&
      top.companies >= MIN_COMPANIES_FOR_RATE
    ) {
      return t('finding.compare', {
        heard,
        count: companies,
        best: best.cv,
        bestPct: best.rate,
        topPct: top.rate
      });
    }
    if (best) {
      return t('finding.best', {
        heard,
        count: companies,
        best: best.cv,
        bestHeard: best.heard,
        bestCompanies: best.companies
      });
    }
    return t('finding.plain', { heard, count: companies });
  })();

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      {/* Header inside the scroller, so a scrollbar narrows it and the cards together and they stay aligned. */}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="z-10 flex flex-col gap-1 bg-background px-4 pt-5 pb-4 sm:sticky sm:top-0 sm:px-7 sm:pt-7 sm:pb-5">
          <div className="flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-4">
            <h1 className="m-0 text-2xl font-medium leading-tight tracking-display text-foreground [text-box:cap_alphabetic]">
              {t('page.title')}
            </h1>
            <div className="flex shrink-0 items-center gap-2">
              <AnalyticsRangePicker value={range} onChange={setRange} />
            </div>
          </div>
          <p className="text-sm text-muted-foreground">{finding}</p>
        </div>

        <div className="@container px-4 pb-7 sm:px-7">
          <div className="flex flex-col gap-4">
            <AnalyticsKpis
              items={[
                {
                  label: t('kpi.sent.label'),
                  value: sent,
                  detail: t('kpi.sent.companies', { count: companies })
                },
                {
                  label: t('kpi.heard.label'),
                  labelAside: (
                    <HeardBackSum
                      sent={sent}
                      companies={companies}
                      heard={heard}
                      entryLabel={entryLabel}
                    />
                  ),
                  value: heard,
                  suffix: `${percent(heard, companies)}%`,
                  detail: t('kpi.heard.detail', {
                    count: heard,
                    status: entryLabel
                  })
                },
                {
                  label: t('kpi.interviewing.label'),
                  value: interviewing.length,
                  detail:
                    interviewingBreakdown.length > 0
                      ? interviewingBreakdown
                      : t('kpi.interviewing.none')
                },
                {
                  label: progress.finalLabel ?? t('kpi.final.label'),
                  value: atFinal.length,
                  detail: finalDetail
                }
              ]}
            />

            <div className="grid gap-4 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <SentOverTimeCard series={series} />
              <PipelineCard counts={pipeline} />
            </div>

            <div className="grid items-start gap-4 @4xl:grid-cols-2">
              <CvVersionsCard summary={cvSummary} />
              <ClosedOutcomesCard
                summary={closedSummary}
                entryLabel={entryLabel}
              />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
