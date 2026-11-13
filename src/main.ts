import './style.css';
import type { Country } from './types';
import { createSearchView } from './ui/app';

const view = createSearchView();

const demo: Country[] = [
  {
    name: 'Guyana',
    flagUrl: 'https://flagcdn.com/gy.svg',
    capital: 'Georgetown',
    region: 'Americas',
    population: 786559,
    area: 214969,
    borders: ['BRA', 'SUR', 'VEN'],
    languages: ['English'],
    currencies: [{ code: 'GYD', name: 'Guyanese dollar', symbol: '$' }],
    description:
      'Guyana is a sovereign country in South America, Americas. Its capital is Georgetown. It has a population of about 786,559 across 214,969 km² — roughly 4 people per km². The currency is the Guyanese dollar (GYD $). The official language is English. Its ISO 3166 codes are GY, GUY, 328, and the international calling code is +592.',
  },
  {
    name: 'Tokelau',
    flagUrl: 'https://flagcdn.com/tk.svg',
    capital: 'Fakaofo',
    region: 'Oceania',
    population: 1411,
    area: 12,
    borders: [],
    languages: ['English'],
    currencies: [{ code: 'NZD', name: 'New Zealand dollar', symbol: '$' }],
    description:
      'Tokelau is a territory in Polynesia, Oceania. Its capital is Fakaofo. It has a population of about 1,411 across 12 km² — roughly 118 people per km². The currency is the New Zealand dollar (NZD $). The official language is English. Its ISO 3166 codes are TK, TKL, 772, and the international calling code is +690.',
  },
  {
    name: 'Nauru',
    flagUrl: 'https://flagcdn.com/nr.svg',
    capital: 'Yaren',
    region: 'Oceania',
    population: 10834,
    area: 21,
    borders: [],
    languages: ['English', 'Nauruan'],
    currencies: [{ code: 'AUD', name: 'Australian dollar', symbol: '$' }],
    description:
      'Nauru is a sovereign country in Micronesia, Oceania. Its capital is Yaren. It has a population of about 10,834 across 21 km² — roughly 516 people per km². The currency is the Australian dollar (AUD $). Official languages are English and Nauruan. Its ISO 3166 codes are NR, NRU, 520, and the international calling code is +674.',
  },
];

// view.showEmpty();
// view.showError('Error', () => null)
// view.setLoading(true)
view.showResults(demo);
