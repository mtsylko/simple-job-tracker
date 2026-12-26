import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';

import { ColumnPicker, GroupByPicker } from '@job-tracker/ui/data-table';
import { OptionSelect } from '@job-tracker/ui/form';
import {
  JOB_SCOPE_VALUES,
  type JobRow,
  type JobScope
} from '@/features/jobs/types';

const SCOPE_LABELS = {
  open: 'list.filters.scopeOpen',
  closed: 'list.filters.scopeClosed',
  all: 'list.filters.scopeAll'
} as const satisfies Record<JobScope, string>;

interface ListToolbarProps {
  table: Table<JobRow>;
  hiddenColumnCount: number;
  onResetColumns: () => void;
  scope: JobScope;
  onScopeChange: (scope: JobScope) => void;
}

export const ListToolbar = ({
  table,
  hiddenColumnCount,
  onResetColumns,
  scope,
  onScopeChange
}: ListToolbarProps) => {
  const { t } = useTranslation('jobs');

  // Right-aligned when the row runs out of room and this group wraps under the filters
  return (
    <div className="flex shrink-0 items-center gap-2 @md:ml-auto">
      {/* Fixed width, so the buttons beside it stay put as the scope label changes */}
      <label htmlFor="job-list-scope" className="sr-only">
        {t('list.filters.scopeLabel')}
      </label>
      <OptionSelect
        id="job-list-scope"
        className="w-40"
        options={JOB_SCOPE_VALUES}
        value={scope}
        onChange={onScopeChange}
        renderOption={(option) => t(SCOPE_LABELS[option])}
      />

      {/* Table-only controls, hidden on the phone card list. */}
      <div className="hidden md:contents">
        <GroupByPicker table={table} />

        <ColumnPicker
          table={table}
          hiddenColumnCount={hiddenColumnCount}
          onReset={onResetColumns}
        />
      </div>
    </div>
  );
};
