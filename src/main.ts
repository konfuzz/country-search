import './style.css';
import { createSearchView } from './ui/app';
import { createSearchController } from './lib/searchController';

const view = createSearchView();
const controller = createSearchController({
  onState: (state) => {
    switch (state.status) {
      case 'idle':
        view.showIdle();
        break;
      case 'error':
        view.showError(state.message, () => controller.retry());
        break;
      case 'loading':
        view.setLoading(true);
        break;
      case 'empty':
        view.showEmpty();
        break;
      case 'success':
        view.showResults(state.countries);
    }
  },
});

controller.setQuery('');
view.input.addEventListener('input', () => {
  controller.setQuery(view.input.value);
});
