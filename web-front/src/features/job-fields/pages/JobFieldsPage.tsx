import { useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
  CreateJobFieldInput,
  UpdateJobFieldInput
} from '@job-tracker/shared';

import { EmptyState } from '@/components/EmptyState';
import { ListTable } from '@/components/ListTable/ListTable';
import { ListTableLabels } from '@/components/ListTable/ListTableLabels';
import { Button } from '@job-tracker/ui/components/button';
import { AddJobFieldDialog } from '@/features/job-fields/components/AddJobFieldDialog';
import { JobFieldRow } from '@/features/job-fields/components/JobFieldRow';
import { JOB_FIELD_GRID_CLASS } from '@/features/job-fields/job-field-grid';
import type { JobFieldsState } from '@/features/job-fields/use-job-fields';
import { cn } from '@job-tracker/ui/lib/utils';

export function JobFieldsPage({
  state,
  onAdd,
  onUpdate,
  onDelete
}: {
  state: JobFieldsState;
  onAdd: (input: CreateJobFieldInput) => Promise<void>;
  onUpdate: (id: string, input: UpdateJobFieldInput) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const { t } = useTranslation('jobFields');
  const [isAddOpen, setIsAddOpen] = useState(false);
  // One rename at a time: opening another row's closes this one
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <main className="flex min-h-0 flex-1 flex-col">
      {/* As wide as the list below, so the button and subtitle end where it does */}
      <div className="max-w-3xl box-content px-4 pb-5 pt-5 sm:px-7 sm:pb-6 sm:pt-7">
        {/* The same row as on Categories: the title, its action on its right */}
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <h1 className="m-0 text-2xl font-medium leading-display tracking-display text-foreground [text-box:cap_alphabetic]">
            {t('page.title')}
          </h1>
          <Button
            size="lg"
            className="shrink-0 gap-1.5"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t('common:form.addNew')}
          </Button>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          {t('page.subtitle')}
        </p>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-7 sm:px-7">
        {/* No frame until the first list arrives */}
        {!state.isLoading && (
          <ListTable className="max-w-3xl">
            {state.error ? (
              <p className="px-5 py-4 text-sm text-destructive">
                {state.error}
              </p>
            ) : (
              <>
                {state.definitions.length > 0 && (
                  // The rule goes with the labels, so narrow frames that hide them draw none
                  <ListTableLabels
                    className={cn(
                      JOB_FIELD_GRID_CLASS,
                      'hidden border-b border-warm-line @md:grid'
                    )}
                  >
                    <span>{t('form.labelLabel')}</span>
                    <span>{t('form.typeLabel')}</span>
                    <span className="text-center">
                      {t('list.requiredBadge')}
                    </span>
                    <span />
                  </ListTableLabels>
                )}
                {state.definitions.map((definition) => (
                  <JobFieldRow
                    key={definition.id}
                    definition={definition}
                    isEditing={editingId === definition.id}
                    onEditingChange={(open) =>
                      setEditingId((current) =>
                        open
                          ? definition.id
                          : current === definition.id
                            ? null
                            : current
                      )
                    }
                    onRename={(label) => onUpdate(definition.id, { label })}
                    onTypeChange={(change) => onUpdate(definition.id, change)}
                    onRequiredChange={(required) =>
                      onUpdate(definition.id, { required })
                    }
                    onOptionsChange={(options) =>
                      onUpdate(definition.id, { options })
                    }
                    onDelete={() => onDelete(definition.id)}
                  />
                ))}
                {state.definitions.length === 0 && (
                  <EmptyState
                    icon={SlidersHorizontal}
                    title={t('page.empty')}
                    action={{
                      label: t('page.emptyAction'),
                      icon: Plus,
                      onClick: () => setIsAddOpen(true)
                    }}
                  />
                )}
              </>
            )}
          </ListTable>
        )}
      </div>

      <AddJobFieldDialog
        open={isAddOpen}
        onAdd={onAdd}
        onClose={() => setIsAddOpen(false)}
      />
    </main>
  );
}
