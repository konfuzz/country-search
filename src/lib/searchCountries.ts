import { HttpError } from './httpError';
import type { ResponseBody } from '../types';

const BASE_URL = 'https://countries.dev/name';

export async function searchCountries(query: string, signal: AbortSignal): Promise<ResponseBody> {
  const response = await fetch(`${BASE_URL}/${query}`, { signal });

  if (response.status === 404) {
    return [];
  }

  if (!response.ok) {
    throw new HttpError(response.status);
  }

  const json = await response.json();
  return json;
}
