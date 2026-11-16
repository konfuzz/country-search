export interface Currency {
  code: string;
  name: string;
  symbol?: string;
}

export interface Country {
  name: string;
  flagUrl?: string;
  capital?: string;
  region: string;
  population?: number;
  area?: number;
  borders: string[];
  languages: string[];
  currencies: Currency[];
  description: string;
}

export type ResponseBody = ApiCountry[];

export type Search = (query: string, signal: AbortSignal) => Promise<ResponseBody>;

export interface Flags {
  svg?: string;
  png?: string;
}

export interface ApiCurrency {
  code?: string;
  name?: string;
  symbol?: string;
}

export interface Language {
  iso639_1?: string;
  iso639_2?: string;
  name?: string;
  nativeName?: string;
}

export interface Maps {
  googleMaps?: string;
  openStreetMaps?: string;
}

export interface ApiCountry {
  name: string;
  topLevelDomain?: string[];
  alpha2Code: string;
  alpha3Code: string;
  callingCodes?: string[];
  capital?: string;
  altSpellings?: string[];
  subregion?: string;
  region: string;
  population?: number;
  latlng?: number[];
  demonym?: string;
  area?: number;
  timezones?: string[];
  borders?: string[];
  nativeName?: string;
  numericCode?: string;
  flags?: Flags;
  currencies?: ApiCurrency[];
  languages?: Language[];
  flag?: string;
  maps?: Maps;
  populationDensity?: number | null;
  independent?: boolean;
}

export type SearchState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'empty' }
  | { status: 'error'; message: string }
  | { status: 'success'; countries: Country[] };
