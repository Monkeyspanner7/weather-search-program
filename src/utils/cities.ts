import type { CityLocation } from '../types/weather';

export interface PresetCity extends CityLocation {
  aliases: string[];
}

export const DEFAULT_CITY: CityLocation = {
  id: '37.5665,126.9780',
  name: '서울',
  country: 'KR',
  region: '대한민국',
  lat: 37.5665,
  lon: 126.978,
};

export const PRESET_CITIES: PresetCity[] = [
  {
    ...DEFAULT_CITY,
    aliases: ['seoul', '서울', '서울특별시', '서울시'],
  },
  {
    id: '35.1796,129.0756',
    name: '부산',
    country: 'KR',
    region: '대한민국',
    lat: 35.1796,
    lon: 129.0756,
    aliases: ['busan', 'pusan', '부산', '부산광역시', '부산시'],
  },
  {
    id: '33.4996,126.5312',
    name: '제주',
    country: 'KR',
    region: '대한민국',
    lat: 33.4996,
    lon: 126.5312,
    aliases: ['jeju', '제주', '제주도', '제주시'],
  },
  {
    id: '37.4563,126.7052',
    name: '인천',
    country: 'KR',
    region: '대한민국',
    lat: 37.4563,
    lon: 126.7052,
    aliases: ['incheon', '인천', '인천광역시', '인천시'],
  },
  {
    id: '35.8714,128.6014',
    name: '대구',
    country: 'KR',
    region: '대한민국',
    lat: 35.8714,
    lon: 128.6014,
    aliases: ['daegu', '대구', '대구광역시', '대구시'],
  },
  {
    id: '36.3504,127.3845',
    name: '대전',
    country: 'KR',
    region: '대한민국',
    lat: 36.3504,
    lon: 127.3845,
    aliases: ['daejeon', '대전', '대전광역시', '대전시'],
  },
  {
    id: '35.1595,126.8526',
    name: '광주',
    country: 'KR',
    region: '대한민국',
    lat: 35.1595,
    lon: 126.8526,
    aliases: ['gwangju', '광주', '광주광역시'],
  },
  {
    id: '37.7519,128.8761',
    name: '강릉',
    country: 'KR',
    region: '대한민국',
    lat: 37.7519,
    lon: 128.8761,
    aliases: ['gangneung', '강릉', '강릉시'],
  },
  {
    id: '35.6762,139.6503',
    name: '도쿄',
    country: 'JP',
    region: '일본',
    lat: 35.6762,
    lon: 139.6503,
    aliases: ['tokyo', '도쿄'],
  },
  {
    id: '34.6937,135.5023',
    name: '오사카',
    country: 'JP',
    region: '일본',
    lat: 34.6937,
    lon: 135.5023,
    aliases: ['osaka', '오사카'],
  },
  {
    id: '40.7128,-74.0060',
    name: '뉴욕',
    country: 'US',
    region: '미국',
    lat: 40.7128,
    lon: -74.006,
    aliases: ['new york', 'nyc', '뉴욕'],
  },
  {
    id: '51.5072,-0.1276',
    name: '런던',
    country: 'GB',
    region: '영국',
    lat: 51.5072,
    lon: -0.1276,
    aliases: ['london', '런던'],
  },
  {
    id: '48.8566,2.3522',
    name: '파리',
    country: 'FR',
    region: '프랑스',
    lat: 48.8566,
    lon: 2.3522,
    aliases: ['paris', '파리'],
  },
  {
    id: '-33.8688,151.2093',
    name: '시드니',
    country: 'AU',
    region: '호주',
    lat: -33.8688,
    lon: 151.2093,
    aliases: ['sydney', '시드니'],
  },
];

export function matchPresetCities(query: string): CityLocation[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  return PRESET_CITIES.filter(
    (city) =>
      city.name.toLowerCase().includes(normalized) ||
      city.aliases.some((alias) => alias.toLowerCase().includes(normalized))
  ).map(({ aliases: _aliases, ...city }) => city);
}

export function findExactPresetCity(query: string): CityLocation | null {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;
  const found = PRESET_CITIES.find(
    (city) =>
      city.name.toLowerCase() === normalized ||
      city.aliases.some((alias) => alias.toLowerCase() === normalized)
  );
  if (!found) return null;
  const { aliases: _aliases, ...city } = found;
  return city;
}
