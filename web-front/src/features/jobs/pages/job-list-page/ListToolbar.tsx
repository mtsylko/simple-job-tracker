import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';

import {
  SelectField,
  type SelectFieldOption
} from '@/components/ui/select-field';
import type { JobRow, JobScope } from '@/features/jobs/types';

import { ColumnPicker } from './ColumnPicker';
import { GroupByPicker } from './GroupByPicker';

interface ListToolbarProps {
  table: Table<JobRow>;
  hiddenColumnCount: number;
  onResetColumns: () => void;
  scope: JobScope;
  scopeOptions: SelectFieldOption[];
  onScopeChange: (scope: JobScope) => void;
}

export const ListToolbar = ({
  table,
  hiddenColumnCount,
  onResetColumns,
  scope,
  scopeOptions,
  onScopeChange
}: ListToolbarProps) => {
  const { t } = useTranslation('jobs');

  // Right-aligned when the row runs out of room and this group wraps under the filters
  return (
    <div className="flex shrink-0 items-center gap-2 @md:ml-auto">
      {/* Scope belongs with the view controls rather than the filters: it picks
          which records exist before the tabs count them. A fixed width keeps
          the buttons beside it still as the label changes. */}
      <label htmlFor="job-list-scope" className="sr-only">
        {t('list.filters.scopeLabel')}
      </label>
      <SelectField
        id="job-list-scope"
        className="w-40"
        options={scopeOptions}
        value={scope}
        onChange={(value) => onScopeChange(value as JobScope)}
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
