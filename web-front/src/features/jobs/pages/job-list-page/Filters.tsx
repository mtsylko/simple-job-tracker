import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Button } from '@job-tracker/ui/components/button';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput
} from '@job-tracker/ui/components/input-group';
import { type SelectFieldOption } from '@job-tracker/ui/components/select-field';
import { cn } from '@job-tracker/ui/lib/utils';

import { FilterPopover } from './FilterPopover';
import {
  hasActiveFilters,
  type JobFilterValues
} from './use-job-list-url-filters';

type JobListFilterBarProps = {
  values: JobFilterValues;
  onChange: <K extends keyof JobFilterValues>(
    name: K,
    value: JobFilterValues[K]
  ) => void;
  onClearAll: () => void;
  roleOptions: SelectFieldOption[];
  typeOptions: SelectFieldOption[];
  employmentTypeOptions: SelectFieldOption[];
  contractTypeOptions: SelectFieldOption[];
  levelOptions: SelectFieldOption[];
  outcomeOptions: SelectFieldOption[];
  className?: string;
};

export function Filters({
  values,
  onChange,
  onClearAll,
  roleOptions,
  typeOptions,
  employmentTypeOptions,
  contractTypeOptions,
  levelOptions,
  outcomeOptions,
  className
}: JobListFilterBarProps) {
  const { t } = useTranslation('jobs');

  return (
    // A row of its own on phones; beside the view controls, taking the space they leave, from @md
    <div
      className={cn(
        'flex min-w-0 basis-full items-center gap-2 @md:flex-1',
        className
      )}
    >
      <InputGroup className="min-w-40 flex-1 @md:max-w-64">
        <InputGroupAddon align="inline-start">
          <Search className="size-3.5" aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          aria-label={t('list.filters.companyLabel')}
          placeholder={t('list.filters.companyPlaceholder')}
          value={values.company}
          onChange={(e) => onChange('company', e.currentTarget.value)}
        />
      </InputGroup>

      <FilterPopover
        values={values}
        onChange={onChange}
        roleOptions={roleOptions}
        typeOptions={typeOptions}
        employmentTypeOptions={employmentTypeOptions}
        contractTypeOptions={contractTypeOptions}
        levelOptions={levelOptions}
        outcomeOptions={outcomeOptions}
      />

      {hasActiveFilters(values) && (
        <Button type="button" variant="ghost" onClick={onClearAll}>
          {t('list.filters.clearAll')}
        </Button>
      )}
    </div>
  );
}
