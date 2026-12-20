import { normalizeCompanyName } from '@job-tracker/shared';

import type { CvVersionRow } from '@/features/cv-versions/types';
import { isClosed, type JobRow } from '@/features/jobs/types';
import type { StatusProgress } from '@/features/analytics/status-progress';
import { toIsoDate } from '@/features/analytics/use-analytics-range';

/** Below this many companies a CV's reply rate is noise, so it is not ranked. */
export const MIN_COMPANIES_FOR_RATE = 3;

/** Applications to one company within this many days of the first are one decision. */
export const SAME_COMPANY_DAYS = 30;

export function percent(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

export type StageCount = { label: string; count: number };

export type PipelineCounts = {
  /** Open applications per stage, in the user's order. */
  stages: StageCount[];
  /** Open applications whose status has since been archived. */
  unstaged: number;
  open: number;
  closed: number;
};

/** Every application lands in exactly one row, so the rows sum to the total. */
export function countPipeline(
  jobs: JobRow[],
  progress: StatusProgress
): PipelineCounts {
  const openJobs = jobs.filter((job) => !isClosed(job));
  const stages = progress.stages.map((option) => ({
    label: option.value,
    count: openJobs.filter((job) => job.status === option.value).length
  }));
  const staged = stages.reduce((sum, stage) => sum + stage.count, 0);

  return {
    stages,
    unstaged: openJobs.length - staged,
    open: openJobs.length,
    closed: jobs.length - openJobs.length
  };
}

export type CompanyCount = {
  companies: number;
  /** Companies where any of the applications moved past the entry stage. */
  heard: number;
};

/** Rates count companies: applications to one company within SAME_COMPANY_DAYS of the first count once. */
export function countCompanies(
  jobs: JobRow[],
  hasProgressed: (job: JobRow) => boolean
): CompanyCount {
  const byCompany = new Map<string, JobRow[]>();
  let companies = 0;
  let heard = 0;

  for (const job of jobs) {
    const key = normalizeCompanyName(job.company);
    if (!key || Number.isNaN(dayNumber(job.appliedAt))) {
      companies++;
      if (hasProgressed(job)) heard++;
      continue;
    }
    const group = byCompany.get(key);
    if (group) group.push(job);
    else byCompany.set(key, [job]);
  }

  for (const group of byCompany.values()) {
    group.sort((a, b) => a.appliedAt.localeCompare(b.appliedAt));
    let firstDay = -Infinity;
    let counted = false;
    for (const job of group) {
      const day = dayNumber(job.appliedAt);
      if (day - firstDay > SAME_COMPANY_DAYS) {
        companies++;
        firstDay = day;
        counted = false;
      }
      if (!counted && hasProgressed(job)) {
        heard++;
        counted = true;
      }
    }
  }

  return { companies, heard };
}

export type CvStat = {
  cv: string;
  companies: number;
  heard: number;
  rate: number;
  isDisabled: boolean;
  /** Null when the applications name a version that no longer exists. */
  versionId: string | null;
};

export type CvSummary = {
  /** Most companies first. */
  rows: CvStat[];
  companiesWithCv: number;
  heardWithCv: number;
  withoutCv: number;
  /** Highest reply rate among versions sent to enough companies to rank. */
  best: CvStat | null;
};

export function summarizeCvs(
  jobs: JobRow[],
  cvVersions: CvVersionRow[],
  hasProgressed: (job: JobRow) => boolean
): CvSummary {
  const byCv = new Map<string, JobRow[]>();
  const withCv: JobRow[] = [];
  let withoutCv = 0;

  for (const job of jobs) {
    const cv = job.cv.trim();
    if (!cv) {
      withoutCv++;
      continue;
    }
    const group = byCv.get(cv);
    if (group) group.push(job);
    else byCv.set(cv, [job]);
    withCv.push(job);
  }

  const rows = Array.from(byCv.entries())
    .map(([cv, cvJobs]) => {
      const version = cvVersions.find((v) => v.name.trim() === cv);
      const { companies, heard } = countCompanies(cvJobs, hasProgressed);
      return {
        cv,
        companies,
        heard,
        rate: percent(heard, companies),
        isDisabled: version ? !version.enabled : false,
        versionId: version?.id ?? null
      };
    })
    .sort((a, b) => b.companies - a.companies || a.cv.localeCompare(b.cv));

  const best = rows
    .filter((row) => row.companies >= MIN_COMPANIES_FOR_RATE && row.heard > 0)
    .reduce<CvStat | null>(
      (top, row) =>
        !top ||
        row.rate > top.rate ||
        (row.rate === top.rate && row.companies > top.companies)
          ? row
          : top,
      null
    );

  const total = countCompanies(withCv, hasProgressed);

  return {
    rows,
    companiesWithCv: total.companies,
    heardWithCv: total.heard,
    withoutCv,
    best
  };
}

export type ClosedRow = {
  outcome: string;
  atEntry: number;
  past: number;
  total: number;
};

export type ClosedSummary = {
  /** Most frequent outcome first. */
  rows: ClosedRow[];
  atEntry: number;
  past: number;
  total: number;
};

/** Where each closed application had got to: still at the entry stage, or past it. */
export function summarizeClosed(
  jobs: JobRow[],
  hasProgressed: (job: JobRow) => boolean
): ClosedSummary {
  const map = new Map<string, ClosedRow>();

  for (const job of jobs) {
    if (!isClosed(job)) continue;
    const row = map.get(job.outcome) ?? {
      outcome: job.outcome,
      atEntry: 0,
      past: 0,
      total: 0
    };
    if (hasProgressed(job)) row.past++;
    else row.atEntry++;
    row.total++;
    map.set(job.outcome, row);
  }

  const rows = Array.from(map.values()).sort(
    (a, b) => b.total - a.total || a.outcome.localeCompare(b.outcome)
  );

  return {
    rows,
    atEntry: rows.reduce((sum, row) => sum + row.atEntry, 0),
    past: rows.reduce((sum, row) => sum + row.past, 0),
    total: rows.reduce((sum, row) => sum + row.total, 0)
  };
}

export type SentBin = {
  /** First day of the week or month, as `YYYY-MM-DD`. */
  start: string;
  count: number;
};

export type SentSeries = {
  unit: 'week' | 'month';
  /** First day counted, as `YYYY-MM-DD`; later than the first bin's start when the window cuts it. */
  from: string;
  /** Oldest first; the last bin is the current, unfinished one. */
  bins: SentBin[];
};

/** Up to this many weeks the series is weekly; longer windows go monthly. */
const MAX_WEEKLY_BINS = 39;

const DAY_MS = 86_400_000;

/** Days since the epoch for a `YYYY-MM-DD` date, free of DST and time zone. */
function dayNumber(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y!, m! - 1, d!) / DAY_MS;
}

function isoFromDay(day: number): string {
  return new Date(day * DAY_MS).toISOString().slice(0, 10);
}

/** Monday on or before the day. */
function weekStart(day: number): number {
  const weekday = new Date(day * DAY_MS).getUTCDay();
  return day - ((weekday + 6) % 7);
}

/** A `YYYY-MM-DD` date as local midnight. */
export function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y!, m! - 1, d!);
}

/** Sent per week or month, from the window's start (or first application) to today, empty periods as 0. */
export function binSent(
  jobs: JobRow[],
  cutoff: string | null,
  now: Date = new Date()
): SentSeries {
  const dated = jobs.map((job) => job.appliedAt).filter(Boolean);
  const today = dayNumber(toIsoDate(now));
  const first =
    cutoff ??
    dated.reduce((min, iso) => (iso < min ? iso : min), toIsoDate(now));

  const firstWeek = weekStart(dayNumber(first));
  const weekCount = Math.floor((weekStart(today) - firstWeek) / 7) + 1;

  if (weekCount <= MAX_WEEKLY_BINS) {
    const bins = Array.from({ length: weekCount }, (_, i) => ({
      start: isoFromDay(firstWeek + i * 7),
      count: 0
    }));
    for (const iso of dated) {
      const index = Math.floor((dayNumber(iso) - firstWeek) / 7);
      if (index >= 0 && index < bins.length) bins[index]!.count++;
    }
    return { unit: 'week', from: cutoff ?? bins[0]!.start, bins };
  }

  const [y0, m0] = first.split('-').map(Number);
  const monthIndex = (iso: string) => {
    const [y, m] = iso.split('-').map(Number);
    return (y! - y0!) * 12 + (m! - m0!);
  };
  const monthCount = monthIndex(toIsoDate(now)) + 1;
  const bins = Array.from({ length: monthCount }, (_, i) => {
    const date = new Date(Date.UTC(y0!, m0! - 1 + i, 1));
    return { start: date.toISOString().slice(0, 10), count: 0 };
  });
  for (const iso of dated) {
    const index = monthIndex(iso);
    if (index >= 0 && index < bins.length) bins[index]!.count++;
  }
  return { unit: 'month', from: cutoff ?? bins[0]!.start, bins };
}

/** Mean count of the bins the window holds whole: the cut first bin and the current one are left out. */
export function averageOfWholeBins(series: SentSeries): number | null {
  const whole = series.bins
    .slice(0, -1)
    .filter((bin) => bin.start >= series.from);
  if (whole.length === 0) return null;
  return whole.reduce((sum, bin) => sum + bin.count, 0) / whole.length;
}

/** Round, even steps whose top sits above the maximum; integers only, as these are counts. */
export function countScale(max: number): number[] {
  const target = Math.max(max, 3);
  const steps: number[] = [];
  for (let power = 1; power <= 1e6; power *= 10) {
    steps.push(power, 2 * power, 5 * power);
    if (power >= 10) steps.push(2.5 * power);
  }
  steps.sort((a, b) => a - b);

  const step = steps.find((s) => Math.floor(target / s) + 1 <= 4) ?? 1e6;
  const top = (Math.floor(target / step) + 1) * step;
  return Array.from({ length: top / step + 1 }, (_, i) => i * step);
}
