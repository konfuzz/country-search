import type { Search, SearchState } from '../types';
import { debounce } from './debounce';
import { searchCountries } from './searchCountries';
import { mapCountryResponse } from './mapCountryResponse';
import { HttpError } from './httpError';

interface SearchControllerOptions {
  onState: (state: SearchState) => void;
  debounceMs?: number;
  timeoutMs?: number;
  search?: Search;
  onSearch?: (query: string) => void;
}

interface SearchController {
  setQuery: (query: string) => void;
  retry: () => void;
}

export function createSearchController({
  onState,
  debounceMs = 300,
  timeoutMs = 1000,
  search = searchCountries,
  onSearch,
}: SearchControllerOptions): SearchController {
  let controller: AbortController | null = null;
  let lastQuery = '';

  const run = async (query: string): Promise<void> => {
    controller = new AbortController();
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(timeoutMs)]);

    onSearch?.(query);
    onState({ status: 'loading' });

    try {
      const countries = await search(query, signal);

      if (countries.length === 0) {
        onState({ status: 'empty' });
      } else {
        onState({ status: 'success', countries: countries.map(mapCountryResponse) });
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }

      const message =
        error instanceof HttpError
          ? error.message
          : error instanceof DOMException && error.name === 'TimeoutError'
            ? 'Request timed out'
            : 'Something went wrong';

      onState({ status: 'error', message });
    }
  };

  const debouncedRun = debounce((query: string): void => {
    void run(query);
  }, debounceMs);

  const setQuery = (query: string): void => {
    controller?.abort();
    controller = null;
    lastQuery = query;

    if (query.trim() === '') {
      debouncedRun.cancel();
      onState({ status: 'idle' });
      return;
    }

    debouncedRun(query);
  };

  const retry = (): void => {
    controller?.abort();
    if (lastQuery.trim() !== '') {
      void run(lastQuery);
    }
  };

  return { setQuery, retry };
}
