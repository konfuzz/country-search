import type { Country } from '../types';
import { createCountryCard } from './countryCard';

export interface SearchView {
  readonly input: HTMLInputElement;
  setLoading(isLoading: boolean): void;
  showEmpty(): void;
  showError(message: string, onRetry: () => void): void;
  showResults(countries: Country[]): void;
  showIdle(): void;
  renderHistory(queries: string[], onSelect: (query: string) => void): void;
}

export function createSearchView(): SearchView {
  const root = document.createElement('main');
  root.className = 'app';

  const title = document.createElement('h1');
  title.className = 'app__title';
  title.textContent = 'Country Search';

  const search = document.createElement('div');
  search.className = 'search';

  const input = document.createElement('input');
  input.className = 'search__input';
  input.type = 'search';
  input.placeholder = 'Start typing a country name…';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Search country');

  search.append(input);

  const history = document.createElement('ul');
  history.className = 'history';

  const status = document.createElement('div');
  status.className = 'status';
  status.setAttribute('role', 'status');

  const list = document.createElement('ul');
  list.className = 'results';

  root.append(title, search, history, status, list);
  document.body.append(root);

  const clear = (): void => {
    status.replaceChildren();
    list.replaceChildren();
  };

  return {
    input,
    setLoading(isLoading) {
      clear();
      if (!isLoading) {
        return;
      }
      const spinner = document.createElement('div');
      spinner.className = 'spinner';
      spinner.setAttribute('aria-label', 'Loading');
      status.append(spinner);
    },
    showEmpty() {
      clear();
      const message = document.createElement('p');
      message.className = 'message';
      message.textContent = 'Nothing found';
      status.append(message);
    },
    showError(message, onRetry) {
      clear();
      const container = document.createElement('div');
      container.className = 'message message--error';

      const text = document.createElement('span');
      text.textContent = message;

      const retry = document.createElement('button');
      retry.type = 'button';
      retry.className = 'button';
      retry.textContent = 'Retry';
      retry.addEventListener('click', onRetry);

      container.append(text, retry);
      status.append(container);
    },
    showResults(countries) {
      clear();
      for (const country of countries) {
        list.append(createCountryCard(country));
      }
    },
    showIdle() {
      clear();
      const message = document.createElement('p');
      message.className = 'message';
      message.textContent = 'Start by typing a country name in the input above';
      status.append(message);
    },
    renderHistory(queries, onSelect) {
      history.replaceChildren();
      for (const query of queries) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'history__item';
        button.textContent = query;
        button.addEventListener('click', () => onSelect(query));
        item.append(button);
        history.append(item);
      }
    },
  };
}
