import { SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { ClearableSelectField } from '@job-tracker/ui/form';
import { buttonVariants } from '@job-tracker/ui/components/button-variants';
import { CheckboxField } from '@job-tracker/ui/components/checkbox-field';
import { Field, FieldLabel } from '@job-tracker/ui/components/field';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@job-tracker/ui/components/popover';
import {
  LOCALE_DATE_DISPLAY_FORMAT,
  LOCALE_DATE_PLACEHOLDER
} from '@/lib/format-date';
import { cn } from '@job-tracker/ui/lib/utils';

import { FilterDatePicker } from './FilterDatePicker';
import {
  countHiddenFilters,
  type JobFilterValues
} from './use-job-list-url-filters';

type FilterPopoverProps = {
  values: JobFilterValues;
  onChange: <K extends keyof JobFilterValues>(
    name: K,
    value: JobFilterValues[K]
  ) => void;
  roleOptions: string[];
  typeOptions: string[];
  employmentTypeOptions: string[];
  contractTypeOptions: string[];
  levelOptions: string[];
  outcomeOptions: string[];
};

/** Holds every filter except the company search and the scope. */
export function FilterPopover({
  values,
  onChange,
  roleOptions,
  typeOptions,
  employmentTypeOptions,
  contractTypeOptions,
  levelOptions,
  outcomeOptions
}: FilterPopoverProps) {
  const { t } = useTranslation('jobs');
  const activeCount = countHiddenFilters(values);

  return (
    <Popover>
      <PopoverTrigger
        type="button"
        className={cn(buttonVariants({ variant: 'outline' }), 'gap-1.5')}
      >
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        {t('list.filters.button')}
        {activeCount > 0 && (
          <span className="num rounded-full bg-primary/10 px-1.5 text-2xs text-primary">
            {activeCount}
          </span>
        )}
      </PopoverTrigger>

      {/* Capped by the room base-ui measures, less the padding box-content adds */}
      <PopoverContent
        align="start"
        className="box-content w-96 max-w-[calc(var(--available-width)-2rem)] p-4"
      >
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-role">
              {t('list.filters.roleLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-role"
              options={roleOptions}
              value={values.role}
              onChange={(value) => onChange('role', value)}
              renderOption={(option) => option || t('list.filters.allRoles')}
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-level">
              {t('list.filters.levelLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-level"
              options={levelOptions}
              value={values.level}
              onChange={(value) => onChange('level', value)}
              renderOption={(option) => option || t('list.filters.allLevels')}
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-type">
              {t('list.filters.typeLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-type"
              options={typeOptions}
              value={values.type}
              onChange={(value) => onChange('type', value)}
              renderOption={(option) => option || t('list.filters.allTypes')}
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-employment-type">
              {t('list.filters.employmentTypeLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-employment-type"
              options={employmentTypeOptions}
              value={values.employmentType}
              onChange={(value) => onChange('employmentType', value)}
              renderOption={(option) =>
                option || t('list.filters.allEmploymentTypes')
              }
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-contract-type">
              {t('list.filters.contractTypeLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-contract-type"
              options={contractTypeOptions}
              value={values.contractType}
              onChange={(value) => onChange('contractType', value)}
              renderOption={(option) =>
                option || t('list.filters.allContractTypes')
              }
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-outcome">
              {t('list.filters.outcomeLabel')}
            </FieldLabel>
            <ClearableSelectField
              id="job-list-filter-outcome"
              options={outcomeOptions}
              value={values.outcome}
              onChange={(value) => onChange('outcome', value)}
              renderOption={(option) => option || t('list.filters.allOutcomes')}
              clearLabel={t('list.filters.clearFilter')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-applied-from">
              {t('list.filters.appliedFromLabel')}
            </FieldLabel>
            <FilterDatePicker
              id="job-list-filter-applied-from"
              value={values.appliedFrom}
              onValueChange={(value) => onChange('appliedFrom', value)}
              displayFormat={LOCALE_DATE_DISPLAY_FORMAT}
              placeholder={LOCALE_DATE_PLACEHOLDER}
              clearLabel={t('list.filters.clearDate')}
            />
          </Field>

          <Field className="gap-1.5">
            <FieldLabel htmlFor="job-list-filter-applied-to">
              {t('list.filters.appliedToLabel')}
            </FieldLabel>
            <FilterDatePicker
              id="job-list-filter-applied-to"
              value={values.appliedTo}
              onValueChange={(value) => onChange('appliedTo', value)}
              displayFormat={LOCALE_DATE_DISPLAY_FORMAT}
              placeholder={LOCALE_DATE_PLACEHOLDER}
              clearLabel={t('list.filters.clearDate')}
            />
          </Field>

          <CheckboxField
            id="job-list-filter-product-company"
            className="col-span-2 -mx-4 mt-1 border-t px-4 pt-3"
            label={t('list.filters.productCompanyCheckbox')}
            checked={values.productOnly}
            onCheckedChange={(checked) =>
              onChange('productOnly', checked === true)
            }
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
