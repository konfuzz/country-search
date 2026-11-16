import { describe, expect, it } from 'vitest';
import { createSearchHistory, type KeyValueStorage } from './searchHistory';

function memoryStorage(): KeyValueStorage {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('createSearchHistory', () => {
  it('keeps the most recent queries, newest first', () => {
    const history = createSearchHistory(memoryStorage());

    history.add('spain');
    history.add('france');

    expect(history.list()).toEqual(['france', 'spain']);
  });

  it('moves a repeated query to the front without duplicating it', () => {
    const history = createSearchHistory(memoryStorage());

    history.add('spain');
    history.add('france');
    history.add('spain');

    expect(history.list()).toEqual(['spain', 'france']);
  });

  it('ignores an empty query', () => {
    const history = createSearchHistory(memoryStorage());

    history.add('   ');

    expect(history.list()).toEqual([]);
  });

  it('keeps at most five queries', () => {
    const history = createSearchHistory(memoryStorage());

    for (const query of ['a', 'b', 'c', 'd', 'e', 'f']) {
      history.add(query);
    }

    expect(history.list()).toEqual(['f', 'e', 'd', 'c', 'b']);
  });

  it('persists across instances', () => {
    const storage = memoryStorage();

    createSearchHistory(storage).add('spain');

    expect(createSearchHistory(storage).list()).toEqual(['spain']);
  });
});
