export type GeoCountry = {
  name: string;
  isoCode: string;
  phonecode?: string;
};

const PRIORITY_COUNTRY_CODES = ['IN', 'AE', 'US', 'GB', 'CA', 'AU', 'SG'];

const COUNTRY_ALIASES: Record<string, string> = {
  india: 'IN',
  in: 'IN',
  bharat: 'IN',
  uae: 'AE',
  'united arab emirates': 'AE',
  dubai: 'AE',
  usa: 'US',
  us: 'US',
  'united states': 'US',
  america: 'US',
  uk: 'GB',
  gb: 'GB',
  'united kingdom': 'GB',
  britain: 'GB',
  england: 'GB',
  canada: 'CA',
  australia: 'AU',
  singapore: 'SG',
};

let cachedCountries: GeoCountry[] | null = null;
let countriesPromise: Promise<GeoCountry[]> | null = null;
let stateModulePromise: Promise<typeof import('country-state-city/lib/state')> | null = null;
const statesCache = new Map<string, string[]>();

export async function loadGeoCountries(): Promise<GeoCountry[]> {
  if (cachedCountries) return cachedCountries;
  if (!countriesPromise) {
    countriesPromise = import('country-state-city/lib/country').then((mod) => {
      const rawList = mod.default.getAllCountries() as Array<{
        name: string;
        isoCode: string;
        phonecode?: string;
      }>;

      const priorityRank = new Map<string, number>();
      PRIORITY_COUNTRY_CODES.forEach((code, idx) => priorityRank.set(code, idx));

      const sorted = [...rawList]
        .map((c) => ({
          name: c.name,
          isoCode: c.isoCode,
          phonecode: c.phonecode,
        }))
        .sort((a, b) => {
          const rankA = priorityRank.get(a.isoCode);
          const rankB = priorityRank.get(b.isoCode);
          if (rankA !== undefined && rankB !== undefined) return rankA - rankB;
          if (rankA !== undefined) return -1;
          if (rankB !== undefined) return 1;
          return a.name.localeCompare(b.name);
        });

      cachedCountries = sorted;
      return sorted;
    });
  }
  return countriesPromise;
}

export async function loadStatesByCountryIso(isoCode: string): Promise<string[]> {
  const code = (isoCode || '').trim().toUpperCase();
  if (!code) return [];
  const cached = statesCache.get(code);
  if (cached) return cached;

  if (!stateModulePromise) {
    stateModulePromise = import('country-state-city/lib/state');
  }
  const mod = await stateModulePromise;
  const api = mod.default || mod;
  const getStates = api.getStatesOfCountry || mod.getStatesOfCountry;
  const list = (getStates ? getStates(code) : []) as Array<{ name: string }>;
  const names = list
    .map((s) => s.name?.trim())
    .filter((n): n is string => Boolean(n))
    .sort((a, b) => a.localeCompare(b));

  statesCache.set(code, names);
  return names;
}

export function resolveCountryIso(input: string, countries: GeoCountry[]): string {
  const clean = (input || '').trim().toLowerCase();
  if (!clean) return '';

  const exact = countries.find((c) => c.name.toLowerCase() === clean);
  if (exact) return exact.isoCode;

  const aliasCode = COUNTRY_ALIASES[clean];
  if (aliasCode) return aliasCode;

  const isoExact = countries.find((c) => c.isoCode.toLowerCase() === clean);
  return isoExact ? isoExact.isoCode : '';
}

export function countryMatchesQuery(country: GeoCountry, query: string): boolean {
  const q = (query || '').trim().toLowerCase();
  if (!q) return true;
  if (country.name.toLowerCase().includes(q)) return true;
  if (country.isoCode.toLowerCase() === q) return true;
  const aliasCode = COUNTRY_ALIASES[q];
  if (aliasCode && country.isoCode === aliasCode) return true;
  return false;
}
