import { useTranslation } from 'react-i18next';
import type { Table } from '@tanstack/react-table';

import { ColumnPicker } from '@/components/DataTable/ColumnPicker';
import { GroupByPicker } from '@/components/DataTable/GroupByPicker';
import {
  SelectField,
  type SelectFieldOption
} from '@job-tracker/ui/components/select-field';
import type { JobRow, JobScope } from '@/features/jobs/types';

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
      {/* Fixed width, so the buttons beside it stay put as the scope label changes */}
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
