import type { ApiCountry, Country, Currency } from '../types';

const numberFormat = new Intl.NumberFormat('en-US');

function describeSovereignty(independent: boolean | undefined): string {
  if (independent === true) {
    return 'a sovereign country';
  }
  if (independent === false) {
    return 'a territory';
  }
  return 'a country';
}

function describeCapital(capital: string | undefined): string | null {
  return capital ? `Its capital is ${capital}.` : null;
}

function describeSize(raw: ApiCountry): string | null {
  const { population, area } = raw;

  if (population !== undefined && area !== undefined) {
    return `It has a population of about ${numberFormat.format(population)} across ${numberFormat.format(area)} km² — roughly ${Math.round(population / area)} people per km².`;
  }
  if (population !== undefined) {
    return `It has a population of about ${numberFormat.format(population)}.`;
  }
  if (area !== undefined) {
    return `It has an area of ${numberFormat.format(area)} km².`;
  }
  return null;
}

function describeCurrency(currency: Currency | undefined): string | null {
  if (!currency) {
    return null;
  }
  const symbol = currency.symbol ? ` ${currency.symbol}` : '';
  return `The currency is the ${currency.name} (${currency.code}${symbol}).`;
}

function describeLanguages(languages: string[]): string | null {
  if (languages.length === 0) {
    return null;
  }
  if (languages.length === 1) {
    return `The official language is ${languages[0]}.`;
  }
  const head = languages.slice(0, -1).join(', ');
  const last = languages[languages.length - 1];
  return `Official languages are ${head} and ${last}.`;
}

function describeCodes(raw: ApiCountry): string | null {
  const codes = [raw.alpha2Code, raw.alpha3Code, raw.numericCode].filter(
    (code): code is string => code !== undefined,
  );
  const callingCode = raw.callingCodes?.[0];

  if (codes.length > 0 && callingCode) {
    return `Its ISO 3166 codes are ${codes.join(', ')}, and the international calling code is +${callingCode}.`;
  }
  if (codes.length > 0) {
    return `Its ISO 3166 codes are ${codes.join(', ')}.`;
  }
  if (callingCode) {
    return `The international calling code is +${callingCode}.`;
  }
  return null;
}

function describe(raw: ApiCountry, currencies: Currency[], languages: string[]): string {
  const location = raw.subregion ? `${raw.subregion}, ${raw.region}` : raw.region;
  const sentences = [
    `${raw.name} is ${describeSovereignty(raw.independent)} in ${location}.`,
    describeCapital(raw.capital),
    describeSize(raw),
    describeCurrency(currencies[0]),
    describeLanguages(languages),
    describeCodes(raw),
  ];
  return sentences.filter((sentence): sentence is string => sentence !== null).join(' ');
}

export function mapCountryResponse(raw: ApiCountry): Country {
  const languages = (raw.languages ?? []).flatMap((language) =>
    language.name ? [language.name] : [],
  );
  const currencies = (raw.currencies ?? []).flatMap((currency) =>
    currency.code && currency.name
      ? [{ code: currency.code, name: currency.name, symbol: currency.symbol }]
      : [],
  );

  return {
    name: raw.name,
    flagUrl: raw.flags?.svg,
    capital: raw.capital,
    region: raw.region,
    population: raw.population,
    area: raw.area,
    borders: raw.borders ?? [],
    languages,
    currencies,
    description: describe(raw, currencies, languages),
  };
}
