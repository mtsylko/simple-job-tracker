// A list's table frame on desktop, as on the applications list: fills the page and scrolls both ways, above the count's footer row
export const SCROLLING_FRAME_CLASS = 'md:min-h-0 md:flex-1 md:overflow-auto';

/** The closest ancestor that scrolls vertically, such as `#app-content` on phones. */
export function findNearestScrollContainer(
  startNode: HTMLElement | null
): HTMLElement | null {
  let current = startNode?.parentElement ?? null;
  while (current) {
    const { overflowY } = window.getComputedStyle(current);
    if (
      overflowY === 'auto' ||
      overflowY === 'scroll' ||
      overflowY === 'overlay'
    ) {
      return current;
    }

    current = current.parentElement;
  }

  return null;
}
