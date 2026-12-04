import { useSyncExternalStore } from 'react';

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

/** The root font size in px, which index.css sets per breakpoint. */
export function useRootFontSize(): number {
  return useSyncExternalStore(subscribe, getRootFontSize);
}
