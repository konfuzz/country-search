import { describe, expect, it } from 'vitest';
import type { ApiCountry } from '../types';
import { mapCountryResponse } from './mapCountryResponse';

describe('mapCountryResponse', () => {
  it('maps the fields shown on the card and in the details', () => {
    const raw: ApiCountry = {
      name: 'Guyana',
      alpha2Code: 'GY',
      alpha3Code: 'GUY',
      numericCode: '328',
      callingCodes: ['592'],
      region: 'Americas',
      subregion: 'South America',
      capital: 'Georgetown',
      population: 786559,
      area: 214969,
      borders: ['BRA', 'SUR', 'VEN'],
      flags: { svg: 'https://flagcdn.com/gy.svg' },
      languages: [{ name: 'English' }],
      currencies: [{ code: 'GYD', name: 'Guyanese dollar', symbol: '$' }],
      independent: true,
    };

    expect(mapCountryResponse(raw)).toEqual({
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
    });
  });

  it('describes a dependent territory and normalises missing borders', () => {
    const raw: ApiCountry = {
      name: 'Tokelau',
      alpha2Code: 'TK',
      alpha3Code: 'TKL',
      numericCode: '772',
      callingCodes: ['690'],
      region: 'Oceania',
      subregion: 'Polynesia',
      capital: 'Fakaofo',
      population: 1411,
      area: 12,
      flags: { svg: 'https://flagcdn.com/tk.svg' },
      languages: [{ name: 'English' }],
      currencies: [{ code: 'NZD', name: 'New Zealand dollar', symbol: '$' }],
      independent: false,
    };

    expect(mapCountryResponse(raw)).toEqual({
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
    });
  });

  it('lists multiple official languages', () => {
    const raw: ApiCountry = {
      name: 'Nauru',
      alpha2Code: 'NR',
      alpha3Code: 'NRU',
      numericCode: '520',
      callingCodes: ['674'],
      region: 'Oceania',
      subregion: 'Micronesia',
      capital: 'Yaren',
      population: 10834,
      area: 21,
      flags: { svg: 'https://flagcdn.com/nr.svg' },
      languages: [{ name: 'English' }, { name: 'Nauruan' }],
      currencies: [{ code: 'AUD', name: 'Australian dollar', symbol: '$' }],
      independent: true,
    };

    const result = mapCountryResponse(raw);

    expect(result.languages).toEqual(['English', 'Nauruan']);
    expect(result.description).toBe(
      'Nauru is a sovereign country in Micronesia, Oceania. Its capital is Yaren. It has a population of about 10,834 across 21 km² — roughly 516 people per km². The currency is the Australian dollar (AUD $). Official languages are English and Nauruan. Its ISO 3166 codes are NR, NRU, 520, and the international calling code is +674.',
    );
  });

  it('omits the parts of the description whose fields are missing', () => {
    const raw: ApiCountry = {
      name: 'Nowhere',
      alpha2Code: 'NW',
      alpha3Code: 'NWR',
      region: 'Oceania',
    };

    expect(mapCountryResponse(raw)).toEqual({
      name: 'Nowhere',
      region: 'Oceania',
      borders: [],
      languages: [],
      currencies: [],
      description: 'Nowhere is a country in Oceania. Its ISO 3166 codes are NW, NWR.',
    });
  });

  it('mentions the area when the population is missing', () => {
    const raw: ApiCountry = {
      name: 'Emptyland',
      alpha2Code: 'EL',
      alpha3Code: 'ELD',
      region: 'Europe',
      area: 1000,
    };

    expect(mapCountryResponse(raw).description).toBe(
      'Emptyland is a country in Europe. It has an area of 1,000 km². Its ISO 3166 codes are EL, ELD.',
    );
  });
});
