import { useCallback, useState } from 'react';
import type { AsyncViewStatus, SectionDataState } from '../types/foundation.ts';

/**
 * Shared section data state hook providing consistent loading, empty, success,
 * and error transitions across all screens as real backend feeds are wired in.
 */
export function useSectionData<T>(initialItems: readonly T[]) {
  const [state, setState] = useState<SectionDataState<T>>(() => ({
    status: initialItems.length > 0 ? 'success' : 'empty',
    data: [...initialItems],
  }));

  const setStatus = useCallback((status: AsyncViewStatus, errorMessage?: string) => {
    setState((prev) => ({
      ...prev,
      status,
      errorMessage,
    }));
  }, []);

  const refresh = useCallback(async (loader?: () => Promise<T[]>) => {
    setState((prev) => ({ ...prev, status: 'loading', errorMessage: undefined }));

    if (!loader) {
      setState((prev) => ({
        ...prev,
        status: prev.data.length > 0 ? 'success' : 'empty',
      }));
      return;
    }

    try {
      const nextItems = await loader();
      setState({
        status: nextItems.length > 0 ? 'success' : 'empty',
        data: nextItems,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        status: 'error',
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Unable to load foundation information right now. Please try again.',
      }));
    }
  }, []);

  return {
    ...state,
    setStatus,
    refresh,
  };
}
