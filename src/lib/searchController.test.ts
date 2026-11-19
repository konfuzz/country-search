import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest';
import { createSearchController } from './searchController';
import type { ApiCountry, SearchState } from '../types';

describe('searchController', () => {
  let states: SearchState[];

  const collect = (state: SearchState): void => {
    states.push(state);
  };

  beforeEach(() => {
    states = [];
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function hangingFetch() {
    return vi.fn((_url: string, init?: RequestInit) => {
      const signal = init?.signal;
      return new Promise<Response>((_resolve, reject) => {
        signal?.addEventListener('abort', () => reject(signal.reason));
      });
    });
  }

  it('reports idle and does not touch the network for an empty query', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });
    controller.setQuery('');

    expect(states.at(-1)).toEqual({ status: 'idle' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('reports success with the mapped countries', async () => {
    const raw: ApiCountry[] = [
      {
        name: 'Guyana',
        alpha2Code: 'GY',
        alpha3Code: 'GUY',
        region: 'Americas',
        capital: 'Georgetown',
        population: 786559,
        area: 214969,
        flags: { svg: 'https://flagcdn.com/gy.svg' },
        languages: [{ name: 'English' }],
        currencies: [{ code: 'GYD', name: 'Guyanese dollar', symbol: '$' }],
      },
    ];
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(raw), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('guyana');
    await vi.advanceTimersByTimeAsync(100);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://countries.dev/name/guyana',
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );

    expect(states.at(-1)).toMatchObject({
      status: 'success',
      countries: [{ name: 'Guyana', region: 'Americas', flagUrl: 'https://flagcdn.com/gy.svg' }],
    });
  });

  it('reports empty when the api has no matches (404)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 404 })));

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('zzz');
    await vi.advanceTimersByTimeAsync(100);

    expect(states.at(-1)).toEqual({ status: 'empty' });
  });

  it('reports an error when the api responds with a server failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 500 })));

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('guyana');
    await vi.advanceTimersByTimeAsync(100);

    expect(states.at(-1)).toMatchObject({ status: 'error' });
  });

  it('reports an error when the request times out', async () => {
    vi.useRealTimers();
    vi.stubGlobal('fetch', hangingFetch());

    const controller = createSearchController({
      onState: collect,
      debounceMs: 1,
      timeoutMs: 20,
    });

    controller.setQuery('guyana');

    await vi.waitFor(() => {
      expect(states.at(-1)).toMatchObject({ status: 'error' });
    });
  });

  it('cancels the previous request and does not report it as an error', async () => {
    const fetchMock = hangingFetch();
    vi.stubGlobal('fetch', fetchMock);

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('a');
    await vi.advanceTimersByTimeAsync(100);

    controller.setQuery('ab');
    await vi.advanceTimersByTimeAsync(100);

    const firstRequest = fetchMock.mock.calls[0]?.[1] as RequestInit | undefined;
    expect(firstRequest?.signal?.aborted).toBe(true);
    expect(states.some((state) => state.status === 'error')).toBe(false);
  });

  it('does not search when the input is cleared before the debounce fires', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('be');
    controller.setQuery('');
    await vi.advanceTimersByTimeAsync(100);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(states.at(-1)).toEqual({ status: 'idle' });
  });

  it('keeps only the latest result when an earlier response arrives later', async () => {
    const stale: ApiCountry[] = [
      { name: 'Slowland', alpha2Code: 'SL', alpha3Code: 'SLW', region: 'Nowhere' },
    ];
    const fresh: ApiCountry[] = [
      { name: 'Spain', alpha2Code: 'ES', alpha3Code: 'ESP', region: 'Europe' },
    ];

    const pending: {
      resolve: (value: Response) => void;
      signal: AbortSignal | null | undefined;
    }[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((_url: string, init?: RequestInit) => {
        const signal = init?.signal;
        return new Promise<Response>((resolve, reject) => {
          signal?.addEventListener('abort', () => reject(signal.reason));
          pending.push({ resolve, signal });
        });
      }),
    );

    const controller = createSearchController({
      onState: collect,
      debounceMs: 100,
      timeoutMs: 1000,
    });

    controller.setQuery('sp');
    await vi.advanceTimersByTimeAsync(100);

    controller.setQuery('spain');
    await vi.advanceTimersByTimeAsync(100);

    pending[1]?.resolve(new Response(JSON.stringify(fresh), { status: 200 }));
    await vi.advanceTimersByTimeAsync(0);

    pending[0]?.resolve(new Response(JSON.stringify(stale), { status: 200 }));
    await vi.advanceTimersByTimeAsync(0);

    expect(pending[0]?.signal?.aborted).toBe(true);
    expect(states.at(-1)).toMatchObject({ status: 'success', countries: [{ name: 'Spain' }] });
    expect(
      states.some(
        (state) => state.status === 'success' && state.countries.some((c) => c.name === 'Slowland'),
      ),
    ).toBe(false);
  });
});
