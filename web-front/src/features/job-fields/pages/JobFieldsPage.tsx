import { useState } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type {
  CreateJobFieldInput,
  UpdateJobFieldInput
} from '@job-tracker/shared';

import { EmptyState, Page, PageBody, PageHead } from '@job-tracker/ui/page';
import { ListTable, ListTableLabels } from '@job-tracker/ui/list';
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
    <Page>
      {/* As wide as the list below, so the button and subtitle end where it does */}
      <PageHead
        className="box-content max-w-3xl gap-2 pb-5 sm:pb-6"
        title={t('page.title')}
        description={t('page.subtitle')}
        actions={
          <Button
            size="lg"
            className="gap-1.5"
            onClick={() => setIsAddOpen(true)}
          >
            <Plus className="size-3.5" aria-hidden="true" />
            {t('common:form.addNew')}
          </Button>
        }
      />

      <PageBody>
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
      </PageBody>

      <AddJobFieldDialog
        open={isAddOpen}
        onAdd={onAdd}
        onClose={() => setIsAddOpen(false)}
      />
    </Page>
  );
}
