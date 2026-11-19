import { describe, expect, it, vi } from 'vitest';
import type { ResponseBody } from '../types';
import { createCachedSearch } from './searchCache';

function controlledSearch() {
  const calls: {
    signal: AbortSignal;
    resolve: (body: ResponseBody) => void;
  }[] = [];

  const search = vi.fn(
    (_query: string, signal: AbortSignal) =>
      new Promise<ResponseBody>((resolve) => {
        calls.push({ signal, resolve });
      }),
  );

  return { search, calls };
}

const spain: ResponseBody = [
  { name: 'Spain', alpha2Code: 'ES', alpha3Code: 'ESP', region: 'Europe' },
];

describe('createCachedSearch', () => {
  it('returns the cached result for a repeated query without a second call', async () => {
    const { search, calls } = controlledSearch();
    const cached = createCachedSearch(search);

    const first = cached('spain', new AbortController().signal);
    calls[0]?.resolve(spain);
    await expect(first).resolves.toEqual(spain);

    const second = await cached('spain', new AbortController().signal);

    expect(search).toHaveBeenCalledTimes(1);
    expect(second).toEqual(spain);
  });

  it('reuses a single in-flight request for the same query', () => {
    const { search } = controlledSearch();
    const cached = createCachedSearch(search);

    void cached('spain', new AbortController().signal);
    void cached('spain', new AbortController().signal);

    expect(search).toHaveBeenCalledTimes(1);
  });

  it('keeps the shared request alive when one caller cancels', async () => {
    const { search, calls } = controlledSearch();
    const cached = createCachedSearch(search);

    const first = new AbortController();
    const second = new AbortController();

    const firstResult = cached('spain', first.signal);
    const secondResult = cached('spain', second.signal);

    first.abort();

    await expect(firstResult).rejects.toHaveProperty('name', 'AbortError');
    expect(calls[0]?.signal.aborted).toBe(false);

    calls[0]?.resolve(spain);
    await expect(secondResult).resolves.toEqual(spain);
  });

  it('aborts the shared request once every caller cancels', async () => {
    const { search, calls } = controlledSearch();
    const cached = createCachedSearch(search);

    const first = new AbortController();
    const second = new AbortController();

    const firstResult = cached('spain', first.signal);
    const secondResult = cached('spain', second.signal);

    first.abort();
    second.abort();

    await expect(firstResult).rejects.toHaveProperty('name', 'AbortError');
    await expect(secondResult).rejects.toHaveProperty('name', 'AbortError');
    expect(calls[0]?.signal.aborted).toBe(true);
  });
});
