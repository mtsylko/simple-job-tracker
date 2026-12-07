import { useCallback, useEffect, useRef, useState } from 'react';

import i18n from '@/i18n';
import { notify } from '@/lib/notifications';
import {
  fetchFormLayout,
  saveFormLayout
} from '@/features/jobs/form-layout-api';

import {
  defaultOrders,
  reconcileLayout,
  toLayout,
  type FieldOrders,
  type FormSection,
  type SectionField
} from './form-layout-model';

export {
  FORM_SECTION_FIELDS,
  type FieldOrders,
  type FormSection,
  type SectionField
} from './form-layout-model';

/** Loaded once per session: the layout only changes through `reorder`, which updates this cache. */
let cachedOrders: FieldOrders | null = null;
let pendingLoad: Promise<FieldOrders> | null = null;

/** Shared across mounts so two forms opened at once issue a single request. */
function loadOrders(): Promise<FieldOrders> {
  if (cachedOrders) {
    return Promise.resolve(cachedOrders);
  }

  pendingLoad ??= fetchFormLayout()
    .then((layout) => {
      cachedOrders = reconcileLayout(layout);
      return cachedOrders;
    })
    .finally(() => {
      // Cleared either way: a failed load should be retried on the next open.
      pendingLoad = null;
    });

  return pendingLoad;
}

/** Per-user field order of each section; hold the fields back until `isReady`, or they visibly reshuffle. */
export function useFormFieldOrder() {
  const [orders, setOrders] = useState<FieldOrders>(
    () => cachedOrders ?? defaultOrders()
  );
  const [isReady, setIsReady] = useState(cachedOrders !== null);
  // Lets `reorder` save outside a state updater, which StrictMode runs twice and would send two requests.
  const ordersRef = useRef(orders);
  // Keeps a slow first load from overwriting an order the user has already dragged.
  const hasReordered = useRef(false);

  const applyOrders = useCallback((next: FieldOrders) => {
    ordersRef.current = next;
    cachedOrders = next;
    setOrders(next);
  }, []);

  useEffect(() => {
    if (cachedOrders) {
      return;
    }

    let cancelled = false;

    loadOrders()
      .then((loaded) => {
        if (!cancelled && !hasReordered.current) {
          applyOrders(loaded);
        }
      })
      .catch(() => {
        // The default order is usable, so a failed load does not interrupt the form.
      })
      .finally(() => {
        if (!cancelled) {
          setIsReady(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [applyOrders]);

  const reorder = useCallback(
    <S extends FormSection>(section: S, next: SectionField<S>[]) => {
      hasReordered.current = true;

      const previous = ordersRef.current;
      applyOrders({ ...previous, [section]: next });

      void saveFormLayout(toLayout(ordersRef.current)).catch(
        (error: unknown) => {
          applyOrders(previous);
          notify.error(
            i18n.t('form.reorderSaveFailed', { ns: 'jobs' }),
            error instanceof Error && error.message.trim().length > 0
              ? error.message
              : undefined
          );
        }
      );
    },
    [applyOrders]
  );

  return { orders, reorder, isReady };
}
