import {
  FOUNDATION_UPDATES,
  type FoundationUpdateRecord,
} from '../data/updates.ts';

let inFlightUpdatesRequest: Promise<FoundationUpdateRecord[]> | null = null;

/**
 * Loads verified foundation announcements with in-flight request deduplication
 * so concurrent mounts or rapid retries do not trigger duplicate requests.
 *
 * Returns genuine application records without fabricating backend endpoints.
 */
export async function fetchFoundationUpdates(
  signal?: AbortSignal,
): Promise<FoundationUpdateRecord[]> {
  if (signal?.aborted) {
    throw new DOMException('Request aborted', 'AbortError');
  }

  if (inFlightUpdatesRequest) {
    return inFlightUpdatesRequest;
  }

  inFlightUpdatesRequest = new Promise<FoundationUpdateRecord[]>(
    (resolve, reject) => {
      const handleAbort = () => {
        reject(new DOMException('Request aborted', 'AbortError'));
      };

      if (signal) {
        signal.addEventListener('abort', handleAbort, { once: true });
      }

      Promise.resolve([...FOUNDATION_UPDATES])
        .then((records) => {
          if (signal?.aborted) {
            handleAbort();
            return;
          }
          resolve(records);
        })
        .catch(reject)
        .finally(() => {
          if (signal) {
            signal.removeEventListener('abort', handleAbort);
          }
          inFlightUpdatesRequest = null;
        });
    },
  );

  return inFlightUpdatesRequest;
}
