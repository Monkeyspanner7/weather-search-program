import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import type { CityLocation, WeatherPayload } from './src/types/weather';
import { DEFAULT_CITY, findExactPresetCity, matchPresetCities } from './src/utils/cities';
import {
  normalizeOpenMeteoResponse,
  normalizeOpenWeatherResponse,
  validateSearchQuery,
} from './src/utils/weather';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const FETCH_TIMEOUT_MS = 8000;

function getOpenWeatherKey(): string {
  const raw = process.env.OPENWEATHER_API_KEY?.trim() ?? '';
  if (!raw || raw === 'MY_OPENWEATHER_API_KEY') return '';
  return raw;
}

async function fetchJsonSafe(url: string): Promise<{ ok: boolean; status: number; data: unknown }> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: { Accept: 'application/json' },
  });
  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return { ok: response.ok, status: response.status, data };
}

async function searchCitiesOpenWeather(query: string, apiKey: string): Promise<CityLocation[]> {
  const params = new URLSearchParams({
    q: query,
    limit: '6',
    appid: apiKey,
  });
  const res = await fetchJsonSafe(`https://api.openweathermap.org/geo/1.0/direct?${params}`);
  if (!res.ok || !Array.isArray(res.data)) {
    throw new Error(`OpenWeather geocoding status ${res.status}`);
  }
  return res.data
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      const localNames = (item.local_names ?? {}) as Record<string, unknown>;
      const koName = typeof localNames.ko === 'string' && localNames.ko.trim() ? localNames.ko.trim() : null;
      const baseName = typeof item.name === 'string' ? item.name : query;
      return {
        id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
        name: koName ?? baseName,
        country: typeof item.country === 'string' ? item.country : '',
        region: typeof item.state === 'string' ? item.state : undefined,
        lat,
        lon,
      };
    })
    .filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lon));
}

async function searchCitiesOpenMeteo(query: string): Promise<CityLocation[]> {
  const params = new URLSearchParams({
    name: query,
    count: '6',
    language: 'ko',
    format: 'json',
  });
  const res = await fetchJsonSafe(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!res.ok || typeof res.data !== 'object' || res.data === null) {
    return [];
  }
  const results = (res.data as { results?: unknown[] }).results;
  if (!Array.isArray(results)) return [];
  return results
    .filter((item): item is Record<string, unknown> => typeof item === 'object' && item !== null)
    .map((item) => {
      const lat = Number(item.latitude);
      const lon = Number(item.longitude);
      return {
        id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
        name: typeof item.name === 'string' ? item.name : query,
        country: typeof item.country_code === 'string' ? item.country_code : '',
        region:
          typeof item.country === 'string'
            ? item.country
            : typeof item.admin1 === 'string'
              ? item.admin1
              : undefined,
        lat,
        lon,
      };
    })
    .filter((c) => Number.isFinite(c.lat) && Number.isFinite(c.lon));
}

async function reverseGeocode(lat: number, lon: number, apiKey: string): Promise<CityLocation> {
  if (apiKey) {
    try {
      const params = new URLSearchParams({
        lat: String(lat),
        lon: String(lon),
        limit: '1',
        appid: apiKey,
      });
      const res = await fetchJsonSafe(`https://api.openweathermap.org/geo/1.0/reverse?${params}`);
      if (res.ok && Array.isArray(res.data) && res.data.length > 0) {
        const first = res.data[0] as Record<string, unknown>;
        const localNames = (first.local_names ?? {}) as Record<string, unknown>;
        const koName = typeof localNames.ko === 'string' ? localNames.ko : null;
        return {
          id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
          name: koName ?? String(first.name ?? '현재 위치'),
          country: String(first.country ?? ''),
          region: typeof first.state === 'string' ? first.state : undefined,
          lat,
          lon,
        };
      }
    } catch {
      // Fallback below
    }
  }
  return {
    id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
    name: '현재 위치',
    country: '',
    lat,
    lon,
  };
}

async function fetchWeatherOpenWeather(location: CityLocation, apiKey: string): Promise<WeatherPayload> {
  const baseParams = new URLSearchParams({
    lat: String(location.lat),
    lon: String(location.lon),
    units: 'metric',
    lang: 'kr',
    appid: apiKey,
  });
  const airParams = new URLSearchParams({
    lat: String(location.lat),
    lon: String(location.lon),
    appid: apiKey,
  });

  const [currentRes, forecastRes, airRes] = await Promise.all([
    fetchJsonSafe(`https://api.openweathermap.org/data/2.5/weather?${baseParams}`),
    fetchJsonSafe(`https://api.openweathermap.org/data/2.5/forecast?${baseParams}`),
    fetchJsonSafe(`https://api.openweathermap.org/data/2.5/air_pollution?${airParams}`).catch(() => ({
      ok: false,
      status: 0,
      data: null,
    })),
  ]);

  if (!currentRes.ok || !forecastRes.ok) {
    const err = new Error(`OpenWeather upstream error (${currentRes.status}/${forecastRes.status})`);
    (err as Error & { status?: number }).status = currentRes.status || forecastRes.status;
    throw err;
  }

  return normalizeOpenWeatherResponse(
    location,
    currentRes.data,
    forecastRes.data,
    airRes.ok ? airRes.data : null
  );
}

async function fetchWeatherOpenMeteo(location: CityLocation): Promise<WeatherPayload> {
  const weatherParams = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m',
    hourly: 'temperature_2m,precipitation_probability,weather_code,is_day,visibility',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max',
    wind_speed_unit: 'ms',
    timeformat: 'unixtime',
    timezone: 'auto',
    forecast_days: '6',
  });
  const airParams = new URLSearchParams({
    latitude: String(location.lat),
    longitude: String(location.lon),
    current: 'pm10,pm2_5',
  });

  const [meteoRes, airRes] = await Promise.all([
    fetchJsonSafe(`https://api.open-meteo.com/v1/forecast?${weatherParams}`),
    fetchJsonSafe(`https://air-quality-api.open-meteo.com/v1/air-quality?${airParams}`).catch(() => ({
      ok: false,
      status: 0,
      data: null,
    })),
  ]);

  if (!meteoRes.ok || !meteoRes.data) {
    throw new Error(`Open-Meteo upstream error (${meteoRes.status})`);
  }

  return normalizeOpenMeteoResponse(location, meteoRes.data, airRes.ok ? airRes.data : null);
}

function deduplicateCities(list: CityLocation[]): CityLocation[] {
  const seen = new Set<string>();
  const out: CityLocation[] = [];
  for (const city of list) {
    const key = `${city.name.toLowerCase()}-${city.country.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(city);
    if (out.length >= 6) break;
  }
  return out;
}

async function resolveLocationByQuery(query: string, apiKey: string): Promise<CityLocation | null> {
  const exactPreset = findExactPresetCity(query);
  if (exactPreset) return exactPreset;

  if (apiKey) {
    try {
      const owCities = await searchCitiesOpenWeather(query, apiKey);
      if (owCities.length > 0) return owCities[0];
    } catch {
      // Fallback to Open-Meteo geocoding below
    }
  }

  try {
    const omCities = await searchCitiesOpenMeteo(query);
    if (omCities.length > 0) return omCities[0];
  } catch {
    // Fallback to partial preset match below
  }

  const partialPresets = matchPresetCities(query);
  return partialPresets[0] ?? null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  app.get('/api/cities', async (req, res) => {
    const rawQ = typeof req.query.q === 'string' ? req.query.q : '';
    const check = validateSearchQuery(rawQ);
    if (!check.valid) {
      res.status(400).json({ error: check.error ?? '유효하지 않은 검색어입니다.' });
      return;
    }

    const apiKey = getOpenWeatherKey();
    const presetMatches = matchPresetCities(check.cleaned);
    let remoteMatches: CityLocation[] = [];

    if (apiKey) {
      try {
        remoteMatches = await searchCitiesOpenWeather(check.cleaned, apiKey);
      } catch {
        remoteMatches = await searchCitiesOpenMeteo(check.cleaned).catch(() => []);
      }
    } else {
      remoteMatches = await searchCitiesOpenMeteo(check.cleaned).catch(() => []);
    }

    const combined = deduplicateCities([...presetMatches, ...remoteMatches]);
    res.json({ cities: combined });
  });

  app.get('/api/weather', async (req, res) => {
    const apiKey = getOpenWeatherKey();
    const rawLat = typeof req.query.lat === 'string' ? req.query.lat : '';
    const rawLon = typeof req.query.lon === 'string' ? req.query.lon : '';
    const rawQ = typeof req.query.q === 'string' ? req.query.q : '';
    const rawName = typeof req.query.name === 'string' ? req.query.name.trim().slice(0, 80) : '';
    const rawCountry = typeof req.query.country === 'string' ? req.query.country.trim().slice(0, 12) : '';
    const rawRegion = typeof req.query.region === 'string' ? req.query.region.trim().slice(0, 40) : '';

    let location: CityLocation | null = null;

    if (rawLat && rawLon) {
      const lat = Number(rawLat);
      const lon = Number(rawLon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        res.status(400).json({ error: '올바르지 않은 좌표 값입니다.' });
        return;
      }
      if (rawName) {
        location = {
          id: `${lat.toFixed(4)},${lon.toFixed(4)}`,
          name: rawName,
          country: rawCountry,
          region: rawRegion || undefined,
          lat,
          lon,
        };
      } else {
        location = await reverseGeocode(lat, lon, apiKey);
      }
    } else if (rawQ) {
      const check = validateSearchQuery(rawQ);
      if (!check.valid) {
        res.status(400).json({ error: check.error ?? '도시 이름을 입력해 주세요.' });
        return;
      }
      location = await resolveLocationByQuery(check.cleaned, apiKey);
      if (!location) {
        res.status(404).json({ error: `'${check.cleaned}'에 해당하는 도시를 찾을 수 없습니다.` });
        return;
      }
    } else {
      location = DEFAULT_CITY;
    }

    try {
      if (apiKey) {
        try {
          const payload = await fetchWeatherOpenWeather(location, apiKey);
          res.json(payload);
          return;
        } catch (owErr) {
          const status = (owErr as Error & { status?: number }).status;
          // If OpenWeather key is newly issued/pending activation or rate-limited, fall back to live Open-Meteo
          if (status === 401 || status === 403 || status === 429 || !status) {
            const fallbackPayload = await fetchWeatherOpenMeteo(location);
            res.json(fallbackPayload);
            return;
          }
          throw owErr;
        }
      }

      const payload = await fetchWeatherOpenMeteo(location);
      res.json(payload);
    } catch {
      res.status(502).json({
        error: '날씨 정보를 불러오는 데 실패했습니다. 잠시 후 다시 시도해 주세요.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Weather app server listening on http://localhost:${PORT}`);
  });
}

startServer();
