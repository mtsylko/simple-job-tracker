import { QueryClient } from '@tanstack/react-query';

// One cache for the session: a page paints what it read last time and refreshes it behind.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A failed read shows its error at once, as the hand-written loaders did.
      retry: false,
      refetchOnWindowFocus: false
    }
  }
});

/** The error's own message, or the page's fallback when it has none. */
export function queryErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
