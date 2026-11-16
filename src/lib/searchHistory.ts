const STORAGE_KEY = 'country-search:history';
const LIMIT = 5;

export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface SearchHistory {
  list(): string[];
  add(query: string): void;
}

function read(storage: KeyValueStorage): string[] {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter((item): item is string => typeof item === 'string');
  } catch {
    return [];
  }
}

export function createSearchHistory(storage: KeyValueStorage): SearchHistory {
  let queries = read(storage);

  return {
    list() {
      return [...queries];
    },
    add(query) {
      const trimmed = query.trim();
      if (trimmed === '') {
        return;
      }
      queries = [trimmed, ...queries.filter((item) => item !== trimmed)].slice(0, LIMIT);
      storage.setItem(STORAGE_KEY, JSON.stringify(queries));
    },
  };
}
