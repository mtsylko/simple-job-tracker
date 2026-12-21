import type { ReactElement } from 'react';
import { useMemo, useState } from 'react';
import type { TFunction } from 'i18next';

import {
  Field,
  FieldError,
  FieldLabel,
  FieldSet
} from '@job-tracker/ui/components/field';
import { ClearableSelectField } from '@/components/ClearableSelectField';
import { FormSectionLegend } from '@/components/FormSection';
import { AddCvVersionDialog } from '@/features/cv-versions/components/AddCvVersionDialog';
import {
  createJobContractTypeOption,
  createJobEmploymentTypeOption,
  createJobLevelOption,
  createJobRoleOption,
  createJobTypeOption
} from '@/features/jobs/job-api';
import type { JobFormValues } from '@/features/jobs/types';
import { useTaxonomyStore } from '@/features/taxonomies/taxonomy-store';
import type { TaxonomyKind } from '@/features/taxonomies/use-taxonomy-lists';

import { LocationField } from '@/features/jobs/components/LocationField';

import { EditableSelectField } from './editable-select-field';
import type { SectionField } from './form-field-order';
import { SortableFieldGroup } from './sortable-field-group';
import {
  normalizeUniqueValues,
  type JobFormErrors,
  type JobFormFieldChangeHandler
} from './job-form.schema';

export function RoleDetailsSection({
  values,
  errors,
  roleOptions,
  levelOptions,
  typeOptions,
  employmentTypeOptions,
  contractTypeOptions,
  cvOptions,
  onFieldChange,
  order,
  onOrderChange,
  t
}: {
  values: JobFormValues;
  errors: JobFormErrors;
  roleOptions: string[];
  levelOptions: string[];
  typeOptions: string[];
  employmentTypeOptions: string[];
  contractTypeOptions: string[];
  cvOptions: string[];
  onFieldChange: JobFormFieldChangeHandler;
  order: readonly SectionField<'roleDetails'>[];
  onOrderChange: (next: SectionField<'roleDetails'>[]) => void;
  t: TFunction<'jobs'>;
}) {
  const reloadTaxonomy = useTaxonomyStore((store) => store.reloadTaxonomy);
  // The store feeds every form's options, so a value added here is reloaded into it.
  const persistOption =
    (kind: TaxonomyKind, create: (value: string) => Promise<void>) =>
    async (value: string) => {
      await create(value);
      await reloadTaxonomy(kind);
    };

  const clearLabelFor = (field: string) =>
    t('selectField.clearField', { ns: 'common', field });

  const [isAddingCv, setIsAddingCv] = useState(false);
  // A new key per open gives the dialog a blank form, and keeps the old one through the fade-out
  const [addCvKey, setAddCvKey] = useState(0);

  const mergedCvOptions = useMemo(() => {
    const valuesToMerge = normalizeUniqueValues([...cvOptions, values.cv]);
    return valuesToMerge.map((value) => ({ value, label: value }));
  }, [cvOptions, values.cv]);

  const fields = {
    role: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-role">
          {t('form.fields.role')} <span className="text-destructive">*</span>
        </FieldLabel>
        <EditableSelectField
          id="job-role"
          value={values.role}
          onChange={(value) => onFieldChange('role', value)}
          values={roleOptions}
          onPersist={persistOption('role', createJobRoleOption)}
          addNewOptionLabel={t('form.addNew.role')}
          newOptionPlaceholder={t('form.placeholders.typeNewRole')}
          placeholder={t('form.placeholders.selectRole')}
        />
        <FieldError>{errors.role}</FieldError>
      </Field>
    ),

    level: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-level">{t('form.fields.level')}</FieldLabel>
        <EditableSelectField
          id="job-level"
          value={values.level}
          onChange={(value) => onFieldChange('level', value)}
          values={levelOptions}
          onPersist={persistOption('level', createJobLevelOption)}
          addNewOptionLabel={t('form.addNew.level')}
          newOptionPlaceholder={t('form.placeholders.typeNewLevel')}
          placeholder={t('form.placeholders.selectLevel')}
          clearLabel={clearLabelFor(t('form.fields.level'))}
        />
        <FieldError>{errors.level}</FieldError>
      </Field>
    ),

    location: (
      <LocationField
        value={values.location}
        error={errors.location}
        onChange={(value) => onFieldChange('location', value)}
      />
    ),

    type: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-type">{t('form.fields.workType')}</FieldLabel>
        <EditableSelectField
          id="job-type"
          value={values.type}
          onChange={(value) => onFieldChange('type', value)}
          values={typeOptions}
          onPersist={persistOption('type', createJobTypeOption)}
          addNewOptionLabel={t('form.addNew.type')}
          newOptionPlaceholder={t('form.placeholders.typeNewType')}
          placeholder={t('form.placeholders.selectType')}
          clearLabel={clearLabelFor(t('form.fields.workType'))}
        />
        <FieldError>{errors.type}</FieldError>
      </Field>
    ),

    employmentType: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-employment-type">
          {t('form.fields.employmentType')}
        </FieldLabel>
        <EditableSelectField
          id="job-employment-type"
          value={values.employmentType}
          onChange={(value) => onFieldChange('employmentType', value)}
          values={employmentTypeOptions}
          onPersist={persistOption(
            'employmentType',
            createJobEmploymentTypeOption
          )}
          addNewOptionLabel={t('form.addNew.employmentType')}
          newOptionPlaceholder={t('form.placeholders.typeNewEmploymentType')}
          placeholder={t('form.placeholders.selectEmploymentType')}
          clearLabel={clearLabelFor(t('form.fields.employmentType'))}
        />
        <FieldError>{errors.employmentType}</FieldError>
      </Field>
    ),

    contractType: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-contract-type">
          {t('form.fields.contractType')}
        </FieldLabel>
        <EditableSelectField
          id="job-contract-type"
          value={values.contractType}
          onChange={(value) => onFieldChange('contractType', value)}
          values={contractTypeOptions}
          onPersist={persistOption('contractType', createJobContractTypeOption)}
          addNewOptionLabel={t('form.addNew.contractType')}
          newOptionPlaceholder={t('form.placeholders.typeNewContractType')}
          placeholder={t('form.placeholders.selectContractType')}
          clearLabel={clearLabelFor(t('form.fields.contractType'))}
        />
        <FieldError>{errors.contractType}</FieldError>
      </Field>
    ),

    cv: (
      <Field className="gap-1.5">
        <FieldLabel htmlFor="job-cv">{t('form.fields.cvUsed')}</FieldLabel>
        <ClearableSelectField
          id="job-cv"
          options={mergedCvOptions}
          value={values.cv}
          onChange={(value) => onFieldChange('cv', value)}
          onAddNewOption={() => {
            setAddCvKey((key) => key + 1);
            setIsAddingCv(true);
          }}
          addNewOptionLabel={t('form.addNew.cv')}
          placeholder={t('form.placeholders.selectCv')}
          clearLabel={clearLabelFor(t('form.fields.cvUsed'))}
        />
        <FieldError>{errors.cv}</FieldError>
        <AddCvVersionDialog
          key={addCvKey}
          open={isAddingCv}
          onCreated={(name) => onFieldChange('cv', name)}
          onClose={() => setIsAddingCv(false)}
        />
      </Field>
    )
  } satisfies Record<SectionField<'roleDetails'>, ReactElement>;

  return (
    <FieldSet>
      <FormSectionLegend>{t('form.sections.roleDetails')}</FormSectionLegend>
      <SortableFieldGroup
        order={order}
        onOrderChange={onOrderChange}
        renderField={(field) => fields[field]}
        reorderLabel={t('form.reorderField')}
        className="grid gap-4 md:grid-cols-2"
      />
    </FieldSet>
  );
}
