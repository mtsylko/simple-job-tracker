import { createElement, useMemo } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { FileUploadFieldLabels } from '@job-tracker/ui/components/file-upload-field';
import type { SearchComboboxFieldLabels } from '@job-tracker/ui/components/search-combobox-field';
import type { UiLabels } from '@job-tracker/ui/labels';

/** The vendored file upload's built-in copy, in the UI language. */
export function useFileUploadLabels(): FileUploadFieldLabels {
  const { t } = useTranslation('common');

  return useMemo(
    () => ({
      dropTitle: t('fileUpload.dropTitle'),
      dropHint: t('fileUpload.dropHint'),
      uploadingTitle: t('fileUpload.uploadingTitle'),
      uploadingHint: t('fileUpload.uploadingHint'),
      acceptedFormats: (formats) =>
        t('fileUpload.acceptedFormats', { formats }),
      maxSize: (size) => t('fileUpload.maxSize', { size }),
      unsupportedFormat: (formats) =>
        t('fileUpload.unsupportedFormat', { formats }),
      tooLarge: (size) => t('fileUpload.tooLarge', { size }),
      uploadFailed: t('fileUpload.uploadFailed'),
      clearFile: t('fileUpload.clearFile')
    }),
    [t]
  );
}

/** The vendored search combobox's built-in copy, in the UI language. */
export function useSearchComboboxLabels(): SearchComboboxFieldLabels {
  const { t } = useTranslation('common');

  return useMemo(
    () => ({
      searching: t('search.searching'),
      searchFailed: t('search.failed'),
      minLetters: (count) => t('search.minLetters', { count }),
      noResults: t('search.noResults')
    }),
    [t]
  );
}

/** The words of `@job-tracker/ui`'s own components, in the UI language, for `UiLabelsProvider`. */
export function useTranslatedUiLabels(): UiLabels {
  const { t } = useTranslation('common');

  return useMemo(
    () => ({
      dataTable: {
        resizeColumn: (column) => t('dataTable.resizeColumn', { column }),
        columnWidth: (width) => t('dataTable.columnWidth', { width })
      },
      columnPicker: {
        button: t('dataTable.columns.button'),
        title: t('dataTable.columns.title'),
        reset: t('dataTable.columns.reset'),
        hiddenCount: (count) => t('dataTable.columns.hiddenCount', { count }),
        narrower: (column) => t('dataTable.columns.narrower', { column }),
        wider: (column) => t('dataTable.columns.wider', { column })
      },
      groupByPicker: {
        button: t('dataTable.grouping.label'),
        none: t('dataTable.grouping.none')
      },
      matchingCount: {
        matching: (figures, counts) =>
          createElement(Trans, {
            t,
            i18nKey: 'list.matchingCount',
            values: counts,
            components: figures
          })
      },
      selectionBar: {
        clear: t('list.clearSelection')
      },
      removableChip: {
        remove: (value) => t('form.removeChip', { value })
      },
      multiSelectField: {
        empty: t('multiSelect.empty')
      },
      modal: {
        close: t('dialog.close'),
        cancel: t('form.cancel')
      },
      unsavedChanges: {
        title: t('form.discardDialog.title'),
        body: t('form.discardDialog.body'),
        keepEditing: t('form.discardDialog.keepEditing'),
        discard: t('form.discardDialog.discardChanges')
      }
    }),
    [t]
  );
}
