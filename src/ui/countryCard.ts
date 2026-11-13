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

function formatBorders(country: Country): string {
  return country.borders.length > 0 ? country.borders.join(', ') : 'None';
}

export function createCountryCard(country: Country): HTMLLIElement {
  const item = document.createElement('li');
  item.className = 'card';

  const details = document.createElement('details');
  details.className = 'card__details';

  const summary = document.createElement('summary');
  summary.className = 'card__summary';

  const flag = document.createElement('img');
  flag.className = 'card__flag';
  flag.src = country.flagUrl;
  flag.alt = `Flag of ${country.name}`;
  flag.loading = 'lazy';

  const info = document.createElement('div');
  info.className = 'card__info';

  const name = document.createElement('h3');
  name.className = 'card__name';
  name.textContent = country.name;

  const meta = document.createElement('p');
  meta.className = 'card__meta';
  meta.textContent = `${country.capital} · ${country.region}`;

  const facts = document.createElement('p');
  facts.className = 'card__facts';
  facts.textContent = `${numberFormat.format(country.population)} people · ${country.languages.join(', ')}`;

  info.append(name, meta, facts);
  summary.append(flag, info);

  const body = document.createElement('div');
  body.className = 'card__body';

  const description = document.createElement('p');
  description.className = 'card__description';
  description.textContent = country.description;

  body.append(
    description,
    createField('Area', `${numberFormat.format(country.area)} km²`),
    createField('Borders', formatBorders(country)),
    createField('Languages', country.languages.join(', ')),
    createField('Currency', formatCurrencies(country)),
  );

  details.append(summary, body);
  item.append(details);
  return item;
}
