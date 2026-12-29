import test from 'node:test';
import assert from 'node:assert/strict';
import {
  celsiusToFahrenheit,
  computeRangeBarGeometry,
  formatForecastDayLabel,
  formatLocalTime,
  formatTemp,
  formatVisibility,
  formatWindDirection,
  formatWindSpeed,
  mapOpenWeatherCode,
  mapPm25ToAirQuality,
  mapWmoWeatherCode,
  normalizeOpenMeteoResponse,
  normalizeOpenWeatherResponse,
  validateSearchQuery,
} from './weather';
import { DEFAULT_CITY, findExactPresetCity, matchPresetCities } from './cities';

test('temperature conversion and formatting', () => {
  assert.equal(celsiusToFahrenheit(0), 32);
  assert.equal(celsiusToFahrenheit(25), 77);
  assert.equal(formatTemp(12.6, 'C'), '13°');
  assert.equal(formatTemp(0, 'F'), '32°');
});

test('wind direction and speed formatting', () => {
  assert.equal(formatWindDirection(0), '북풍');
  assert.equal(formatWindDirection(90), '동풍');
  assert.equal(formatWindDirection(225), '남서풍');
  assert.equal(formatWindDirection(-90), '서풍');
  assert.equal(formatWindSpeed(3.4, 'C'), '3.4 m/s');
  assert.equal(formatWindSpeed(10, 'F'), '22.4 mph');
});

test('visibility and local time formatting', () => {
  assert.equal(formatVisibility(10000), '10 km');
  assert.equal(formatVisibility(4500), '4.5 km');
  assert.equal(formatVisibility(800), '800 m');
  assert.equal(formatVisibility(null), '정보 없음');
  // 2026-01-01T00:00:00Z + 9h KST => 09:00
  assert.equal(formatLocalTime(1767225600, 32400), '09:00');
});

test('search query validation rejects blank or overly long inputs', () => {
  assert.equal(validateSearchQuery('   ').valid, false);
  assert.equal(validateSearchQuery('서울').valid, true);
  assert.equal(validateSearchQuery('a'.repeat(81)).valid, false);
});

test('preset city matching supports Korean and English aliases', () => {
  assert.equal(findExactPresetCity('서울시')?.name, '서울');
  assert.equal(findExactPresetCity('Busan')?.name, '부산');
  assert.ok(matchPresetCities('제주').some((c) => c.name === '제주'));
});

test('weather code mappings and AQI classification', () => {
  assert.equal(mapOpenWeatherCode(800), 'clear');
  assert.equal(mapOpenWeatherCode(501), 'rain');
  assert.equal(mapOpenWeatherCode(202), 'thunderstorm');
  assert.equal(mapWmoWeatherCode(73).condition, 'snow');
  assert.equal(mapPm25ToAirQuality(12, 24)?.label, '좋음');
  assert.equal(mapPm25ToAirQuality(62, 90)?.label, '나쁨');
});

test('range bar geometry bounds min and max within 0-100%', () => {
  const bar = computeRangeBarGeometry(5, 15, 0, 20);
  assert.equal(bar.leftPct, 25);
  assert.equal(bar.widthPct, 50);
  const narrow = computeRangeBarGeometry(10, 10, 0, 20);
  assert.equal(narrow.widthPct, 8);
});

test('forecast day label identifies today and weekday', () => {
  assert.deepEqual(formatForecastDayLabel('2026-12-28', '2026-12-28'), {
    primary: '오늘',
    secondary: '12.28',
  });
  assert.deepEqual(formatForecastDayLabel('2026-12-29', '2026-12-28'), {
    primary: '화요일',
    secondary: '12.29',
  });
});

test('normalizeOpenWeatherResponse transforms OpenWeather payload cleanly', () => {
  const normalized = normalizeOpenWeatherResponse(
    DEFAULT_CITY,
    {
      dt: 1767240000,
      timezone: 32400,
      weather: [{ id: 800, description: '맑음' }],
      main: { temp: 4.2, feels_like: 1.5, temp_min: -1, temp_max: 6, humidity: 48, pressure: 1022 },
      wind: { speed: 2.8, deg: 315 },
      visibility: 10000,
      clouds: { all: 5 },
      sys: { sunrise: 1767220000, sunset: 1767255000 },
    },
    {
      list: [
        {
          dt: 1767243600,
          main: { temp: 5.1, temp_min: 3.0, temp_max: 6.2 },
          weather: [{ id: 801, description: '구름 조금' }],
          clouds: { all: 20 },
          pop: 0.1,
          sys: { pod: 'd' },
        },
      ],
    },
    {
      list: [{ main: { aqi: 2 }, components: { pm2_5: 18.4, pm10: 32.1 } }],
    }
  );

  assert.equal(normalized.provider, 'openweather');
  assert.equal(normalized.current.condition, 'clear');
  assert.equal(normalized.current.isDay, true);
  assert.equal(normalized.airQuality?.label, '보통');
  assert.equal(normalized.hourly.length, 1);
  assert.equal(normalized.daily.length, 1);
});

test('normalizeOpenMeteoResponse transforms Open-Meteo payload cleanly', () => {
  const normalized = normalizeOpenMeteoResponse(
    DEFAULT_CITY,
    {
      utc_offset_seconds: 32400,
      current: {
        time: 1767240000,
        temperature_2m: 3.5,
        apparent_temperature: 1.0,
        relative_humidity_2m: 55,
        surface_pressure: 1020,
        wind_speed_10m: 2.1,
        wind_direction_10m: 180,
        cloud_cover: 10,
        weather_code: 0,
        is_day: 1,
      },
      hourly: {
        time: [1767240000, 1767243600, 1767247200, 1767250800],
        temperature_2m: [3.5, 4.0, 4.5, 5.0],
        precipitation_probability: [0, 5, 10, 15],
        weather_code: [0, 1, 2, 3],
        is_day: [1, 1, 1, 1],
        visibility: [12000, 12000, 11000, 10000],
      },
      daily: {
        time: [1767225600],
        weather_code: [0],
        temperature_2m_min: [-2.0],
        temperature_2m_max: [6.0],
        precipitation_probability_max: [10],
        sunrise: [1767220000],
        sunset: [1767255000],
      },
    },
    { current: { pm2_5: 11.2, pm10: 21.8 } }
  );

  assert.equal(normalized.provider, 'open-meteo');
  assert.equal(normalized.current.condition, 'clear');
  assert.equal(normalized.airQuality?.label, '좋음');
  assert.equal(normalized.daily[0].maxTempC, 6.0);
});

test('Vercel serverless handlers validate blank queries and out-of-range coordinates', async () => {
  const { GET: citiesGet } = await import('../../api/cities');
  const { GET: weatherGet } = await import('../../api/weather');

  const emptyCityRes = await citiesGet(new Request('http://localhost/api/cities?q='));
  assert.equal(emptyCityRes.status, 400);

  const badCoordRes = await weatherGet(new Request('http://localhost/api/weather?lat=999&lon=127'));
  assert.equal(badCoordRes.status, 400);
});
