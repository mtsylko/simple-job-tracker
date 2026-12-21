import { useCallback, useSyncExternalStore } from 'react';

let cachedSize: number | undefined;

function getRootFontSize(): number {
  if (cachedSize === undefined) {
    cachedSize = parseFloat(
      getComputedStyle(document.documentElement).fontSize
    );
  }
  return cachedSize;
}

function subscribe(onChange: () => void): () => void {
  const handleResize = () => {
    cachedSize = undefined;
    onChange();
  };
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}

/** The root font size in px, as the ui theme sets it; re-read on resize in case a media rule changes it. */
export function useRootFontSize(): number {
  return useSyncExternalStore(subscribe, getRootFontSize);
}

/** Scales a width given in px at a 16px root, as Tailwind's figures are, so a column grows with the root as its padding does. */
export function useAtRootSize(): (width: number) => number {
  const rootFontSize = useRootFontSize();
  return useCallback(
    (width) => Math.round((width * rootFontSize) / 16),
    [rootFontSize]
  );
}
