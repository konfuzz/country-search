import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ApiCountry } from '../types';
import { HttpError } from './httpError';
import { searchCountries } from './searchCountries';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function emptyResponse(status: number): Response {
  return new Response(null, { status });
}

describe('searchCountries', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('requests the name endpoint and forwards the abort signal', async () => {
    const countries: ApiCountry[] = [
      { name: 'Guyana', alpha2Code: 'GY', alpha3Code: 'GUY', region: 'Americas' },
    ];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(countries));
    vi.stubGlobal('fetch', fetchMock);
    const controller = new AbortController();

    const result = await searchCountries('guyana', controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(
      'https://countries.dev/name/guyana',
      expect.objectContaining({ signal: controller.signal }),
    );
    expect(result).toEqual(countries);
  });

  it('returns an empty list when the api reports no matches (404)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(emptyResponse(404)));

    await expect(searchCountries('zzz', new AbortController().signal)).resolves.toEqual([]);
  });

  it('throws an HttpError carrying the status on other failed responses', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(emptyResponse(500)));
    const promise = searchCountries('guyana', new AbortController().signal);

    await expect(promise).rejects.toBeInstanceOf(HttpError);
    await expect(promise).rejects.toMatchObject({ status: 500 });
  });
});
