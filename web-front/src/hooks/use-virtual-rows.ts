import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type Key,
  type RefObject
} from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';

import { useIsMobile } from '@job-tracker/ui/hooks/use-mobile';
import { findNearestScrollContainer } from '@/lib/scrolling-table';

/** The element that scrolls a list card's rows: the card on desktop, the page on phones, where the card only scrolls sideways. */
export function useListScroller() {
  // State, not a ref: a cached list mounts the table with the page, before a ref would be set.
  const [card, setCard] = useState<HTMLElement | null>(null);
  const isMobile = useIsMobile();
  // Looked up once per card, since the virtualizer asks for the scroller on every render.
  const scroller = useMemo(
    () => (isMobile ? findNearestScrollContainer(card) : card),
    [isMobile, card]
  );
  const getScrollElement = useCallback(() => scroller, [scroller]);

  return { cardRef: setCard, getScrollElement };
}

/** Where the rows start inside the scroller: below the head on desktop, below the whole page top on phones. */
function useScrollMargin(
  bodyRef: RefObject<HTMLElement | null>,
  getScrollElement: () => HTMLElement | null,
  hasBody: boolean
): number {
  const [margin, setMargin] = useState(0);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    const scroller = getScrollElement();
    if (!body || !scroller) {
      return;
    }

    // Fires once on observe, then whenever the scroller or what sits above the rows changes size.
    const observer = new ResizeObserver(() => {
      setMargin(
        body.getBoundingClientRect().top -
          scroller.getBoundingClientRect().top -
          scroller.clientTop +
          scroller.scrollTop
      );
    });
    observer.observe(scroller);
    if (scroller.firstElementChild) {
      observer.observe(scroller.firstElementChild);
    }
    return () => observer.disconnect();
  }, [bodyRef, getScrollElement, hasBody]);

  return margin;
}

/** Renders only the rows near the viewport; rows take `ref={measureRow}`, `data-index` and `aria-rowindex`, the table `aria-rowcount`, and `VirtualSpacerRow`s hold the rest. A list passes its `ul` as `Body`, its items take `aria-posinset` and `aria-setsize`, and `VirtualSpacerItem`s hold the rest. */
export function useVirtualRows<
  Body extends HTMLElement = HTMLTableSectionElement
>({
  count,
  getItemKey,
  getScrollElement,
  estimateRowPx,
  overscan
}: {
  count: number;
  /** Keyed by record, so a new filter reuses the heights already measured. */
  getItemKey: (index: number) => Key;
  getScrollElement: () => HTMLElement | null;
  estimateRowPx: number;
  /** Rows kept past each edge of the viewport, so Tab always has a next row to reach. */
  overscan: number;
}) {
  const bodyRef = useRef<Body>(null);
  const scrollMargin = useScrollMargin(bodyRef, getScrollElement, count > 0);
  const virtualizer = useVirtualizer({
    count,
    getScrollElement,
    estimateSize: () => estimateRowPx,
    getItemKey,
    overscan,
    scrollMargin,
    // Unrounded: a rounded 59.5px row reads as a size change, and the scroll corrections it triggers misplace sticky cells.
    measureElement: (element) => element.getBoundingClientRect().height
  });

  const items = virtualizer.getVirtualItems();
  const first = items[0];
  const last = items[items.length - 1];

  return {
    bodyRef,
    items,
    paddingTop: first ? first.start - scrollMargin : 0,
    paddingBottom: last
      ? virtualizer.getTotalSize() - (last.end - scrollMargin)
      : 0,
    measureRow: virtualizer.measureElement
  };
}
