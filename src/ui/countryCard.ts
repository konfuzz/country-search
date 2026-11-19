import type { Country } from '../types';

const numberFormat = new Intl.NumberFormat('en-US');

function createField(label: string, value: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'field';

  const labelElement = document.createElement('span');
  labelElement.className = 'field__label';
  labelElement.textContent = label;

  const valueElement = document.createElement('span');
  valueElement.className = 'field__value';
  valueElement.textContent = value;

  row.append(labelElement, valueElement);
  return row;
}

function formatCurrencies(country: Country): string {
  return country.currencies
    .map((currency) => {
      const symbol = currency.symbol ? ` ${currency.symbol}` : '';
      return `${currency.name} (${currency.code}${symbol})`;
    })
    .join(', ');
}

function createSummary(country: Country): HTMLElement {
  const summary = document.createElement('summary');
  summary.className = 'card__summary';

  if (country.flagUrl) {
    const flag = document.createElement('img');
    flag.className = 'card__flag';
    flag.src = country.flagUrl;
    flag.alt = `Flag of ${country.name}`;
    flag.loading = 'lazy';
    summary.append(flag);
  }

  const info = document.createElement('div');
  info.className = 'card__info';

  const name = document.createElement('h3');
  name.className = 'card__name';
  name.textContent = country.name;
  info.append(name);

  const meta = document.createElement('p');
  meta.className = 'card__meta';
  meta.textContent = country.capital ? `${country.capital} · ${country.region}` : country.region;
  info.append(meta);

  const facts: string[] = [];
  if (country.population !== undefined) {
    facts.push(`${numberFormat.format(country.population)} people`);
  }
  if (country.languages.length > 0) {
    facts.push(country.languages.join(', '));
  }
  if (facts.length > 0) {
    const factsElement = document.createElement('p');
    factsElement.className = 'card__facts';
    factsElement.textContent = facts.join(' · ');
    info.append(factsElement);
  }

  summary.append(info);
  return summary;
}

function createBody(country: Country): HTMLElement {
  const body = document.createElement('div');
  body.className = 'card__body';

  const description = document.createElement('p');
  description.className = 'card__description';
  description.textContent = country.description;
  body.append(description);

  if (country.area !== undefined) {
    body.append(createField('Area', `${numberFormat.format(country.area)} km²`));
  }

  body.append(
    createField('Borders', country.borders.length > 0 ? country.borders.join(', ') : 'None'),
  );

  if (country.languages.length > 0) {
    body.append(createField('Languages', country.languages.join(', ')));
  }

  if (country.currencies.length > 0) {
    body.append(createField('Currency', formatCurrencies(country)));
  }

  return body;
}

export function createCountryCard(country: Country): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'card';

  const details = document.createElement('details');
  details.className = 'card__details';

  details.append(createSummary(country), createBody(country));
  item.append(details);
  return item;
}
