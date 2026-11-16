import type { ResponseBody, Search } from '../types';

interface InFlight {
  promise: Promise<ResponseBody>;
  abort: AbortController;
  callers: number;
}

export function createCachedSearch(search: Search): Search {
  const results = new Map<string, ResponseBody>();
  const inFlight = new Map<string, InFlight>();

  return (query, signal) => {
    if (signal.aborted) {
      return Promise.reject(signal.reason);
    }

    const cached = results.get(query);
    if (cached) {
      return Promise.resolve(cached);
    }

    let entry = inFlight.get(query);
    if (!entry) {
      const abort = new AbortController();
      const promise = search(query, abort.signal)
        .then((body) => {
          results.set(query, body);
          return body;
        })
        .finally(() => {
          inFlight.delete(query);
        });
      entry = { promise, abort, callers: 0 };
      inFlight.set(query, entry);
    }

    const current = entry;
    current.callers += 1;

    return new Promise<ResponseBody>((resolve, reject) => {
      const onAbort = (): void => {
        current.callers -= 1;
        if (current.callers === 0) {
          current.abort.abort();
        }
        reject(signal.reason);
      };

      signal.addEventListener('abort', onAbort, { once: true });

      current.promise.then(
        (body) => {
          signal.removeEventListener('abort', onAbort);
          resolve(body);
        },
        (error: unknown) => {
          signal.removeEventListener('abort', onAbort);
          reject(error);
        },
      );
    });
  };
}
