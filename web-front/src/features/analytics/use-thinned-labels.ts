import { useLayoutEffect, type RefObject } from 'react';

const MIN_GAP_PX = 8;

/** Shows every k-th `[data-axis-label]` in the row, counted from the last, with the smallest k at which none touch. */
export function useThinnedLabels(
  row: RefObject<HTMLElement | null>,
  labelsKey: string
) {
  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;

    const thin = () => {
      const labels = [
        ...element.querySelectorAll<HTMLElement>('[data-axis-label]')
      ].reverse();
      const boxes = labels.map((label) => label.getBoundingClientRect());
      let step = 1;
      while (step < boxes.length && !fitsEvery(boxes, step)) step++;
      labels.forEach((label, index) => {
        label.style.visibility = index % step === 0 ? '' : 'hidden';
      });
    };

    thin();
    const observer = new ResizeObserver(thin);
    observer.observe(element);
    // Widths measured in the fallback face are wrong once the web font arrives.
    void document.fonts.ready.then(thin);
    return () => observer.disconnect();
  }, [row, labelsKey]);
}

/** Boxes run right to left; each kept one has to end before the one kept to its right starts. */
function fitsEvery(boxes: DOMRect[], step: number): boolean {
  for (let index = step; index < boxes.length; index += step) {
    if (boxes[index]!.right + MIN_GAP_PX > boxes[index - step]!.left) {
      return false;
    }
  }
  return true;
}
