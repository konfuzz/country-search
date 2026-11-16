import './style.css';
import { createSearchView } from './ui/app';
import { createSearchController } from './lib/searchController';
import { createCachedSearch } from './lib/searchCache';
import { createSearchHistory } from './lib/searchHistory';
import { searchCountries } from './lib/searchCountries';

const view = createSearchView();
const history = createSearchHistory(localStorage);
const search = createCachedSearch(searchCountries);

const controller = createSearchController({
  search,
  onSearch: (query) => {
    history.add(query);
  },
  onState: (state) => {
    view.renderHistory(history.list(), (query) => {
      view.input.value = query;
      controller.setQuery(query);
    });

    switch (state.status) {
      case 'idle':
        view.showIdle();
        break;
      case 'loading':
        view.setLoading(true);
        break;
      case 'empty':
        view.showEmpty();
        break;
      case 'error':
        view.showError(state.message, () => controller.retry());
        break;
      case 'success':
        view.showResults(state.countries);
        break;
    }
  },
});

controller.setQuery('');
view.input.addEventListener('input', () => {
  controller.setQuery(view.input.value);
});
