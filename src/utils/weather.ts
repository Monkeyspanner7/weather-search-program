import type {
  AirQualityInfo,
  CityLocation,
  DailyForecastItem,
  HourlyForecastItem,
  TemperatureUnit,
  WeatherConditionKind,
  WeatherPayload,
} from '../types/weather';

const KOREAN_WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
const KOREAN_COMPASS = ['북풍', '북동풍', '동풍', '남동풍', '남풍', '남서풍', '서풍', '북서풍'];

export function celsiusToFahrenheit(tempC: number): number {
  return (tempC * 9) / 5 + 32;
}

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  return unit === 'F' ? celsiusToFahrenheit(tempC) : tempC;
}

export function formatTemp(tempC: number, unit: TemperatureUnit): string {
  const value = Math.round(convertTemp(tempC, unit));
  return `${value}°`;
}

export function formatTempWithUnit(tempC: number, unit: TemperatureUnit): string {
  const value = Math.round(convertTemp(tempC, unit));
  return `${value}°${unit}`;
}

export function formatWindSpeed(windSpeedMs: number, unit: TemperatureUnit): string {
  if (unit === 'F') {
    const mph = windSpeedMs * 2.23694;
    return `${mph.toFixed(1)} mph`;
  }
  return `${windSpeedMs.toFixed(1)} m/s`;
}

export function formatWindDirection(deg: number): string {
  const normalized = ((deg % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return KOREAN_COMPASS[index];
}

export function formatVisibility(meters: number | null): string {
  if (meters === null || !Number.isFinite(meters)) return '정보 없음';
  if (meters >= 1000) {
    const km = meters / 1000;
    return `${km >= 10 ? Math.round(km) : km.toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

export function formatLocalTime(unixSec: number, timezoneOffsetSec: number): string {
  const shifted = new Date((unixSec + timezoneOffsetSec) * 1000);
  const hours = String(shifted.getUTCHours()).padStart(2, '0');
  const minutes = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatLocalHourLabel(unixSec: number, timezoneOffsetSec: number): string {
  const shifted = new Date((unixSec + timezoneOffsetSec) * 1000);
  const hour = shifted.getUTCHours();
  return `${String(hour).padStart(2, '0')}시`;
}

export function formatLocalDateHeader(unixSec: number, timezoneOffsetSec: number): string {
  const shifted = new Date((unixSec + timezoneOffsetSec) * 1000);
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const weekday = KOREAN_WEEKDAYS[shifted.getUTCDay()];
  const time = formatLocalTime(unixSec, timezoneOffsetSec);
  return `${month}월 ${day}일 (${weekday}) · 현지 ${time}`;
}

export function formatForecastDayLabel(
  dateKey: string,
  todayDateKey: string
): { primary: string; secondary: string } {
  const [yearStr, monthStr, dayStr] = dateKey.split('-');
  const dt = new Date(Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr)));
  const month = dt.getUTCMonth() + 1;
  const day = dt.getUTCDate();
  const weekday = KOREAN_WEEKDAYS[dt.getUTCDay()];
  if (dateKey === todayDateKey) {
    return { primary: '오늘', secondary: `${month}.${day}` };
  }
  return { primary: `${weekday}요일`, secondary: `${month}.${day}` };
}

export function getDateKeyAtOffset(unixSec: number, timezoneOffsetSec: number): string {
  const shifted = new Date((unixSec + timezoneOffsetSec) * 1000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function mapOpenWeatherCode(weatherId: number, cloudsPct = 0): WeatherConditionKind {
  if (weatherId >= 200 && weatherId < 300) return 'thunderstorm';
  if (weatherId >= 300 && weatherId < 400) return 'drizzle';
  if (weatherId >= 500 && weatherId < 600) return 'rain';
  if (weatherId >= 600 && weatherId < 700) return 'snow';
  if (weatherId >= 700 && weatherId < 800) return 'fog';
  if (weatherId === 800) return 'clear';
  if (weatherId === 801 || weatherId === 802) return 'partly-cloudy';
  if (weatherId >= 803) return cloudsPct < 50 ? 'partly-cloudy' : 'cloudy';
  return 'cloudy';
}

export function mapWmoWeatherCode(wmoCode: number): {
  condition: WeatherConditionKind;
  description: string;
} {
  if (wmoCode === 0) return { condition: 'clear', description: '맑음' };
  if (wmoCode === 1) return { condition: 'clear', description: '대체로 맑음' };
  if (wmoCode === 2) return { condition: 'partly-cloudy', description: '구름 조금' };
  if (wmoCode === 3) return { condition: 'cloudy', description: '흐림' };
  if (wmoCode === 45 || wmoCode === 48) return { condition: 'fog', description: '안개' };
  if (wmoCode >= 51 && wmoCode <= 57) return { condition: 'drizzle', description: '이슬비' };
  if ((wmoCode >= 61 && wmoCode <= 67) || (wmoCode >= 80 && wmoCode <= 82)) {
    return { condition: 'rain', description: wmoCode === 65 || wmoCode === 82 ? '강한 비' : '비' };
  }
  if ((wmoCode >= 71 && wmoCode <= 77) || wmoCode === 85 || wmoCode === 86) {
    return { condition: 'snow', description: '눈' };
  }
  if (wmoCode >= 95 && wmoCode <= 99) {
    return { condition: 'thunderstorm', description: '천둥번개' };
  }
  return { condition: 'cloudy', description: '흐림' };
}

export function mapAirQualityGrade(grade: number): {
  grade: 1 | 2 | 3 | 4 | 5;
  label: string;
} {
  if (grade <= 1) return { grade: 1, label: '좋음' };
  if (grade === 2) return { grade: 2, label: '보통' };
  if (grade === 3) return { grade: 3, label: '민감군 주의' };
  if (grade === 4) return { grade: 4, label: '나쁨' };
  return { grade: 5, label: '매우 나쁨' };
}

export function mapPm25ToAirQuality(pm25: number | null, pm10: number | null): AirQualityInfo | null {
  if (pm25 === null && pm10 === null) return null;
  const val = pm25 ?? 0;
  let gradeNum = 1;
  if (val <= 15) gradeNum = 1;
  else if (val <= 35) gradeNum = 2;
  else if (val <= 55) gradeNum = 3;
  else if (val <= 75) gradeNum = 4;
  else gradeNum = 5;
  const mapped = mapAirQualityGrade(gradeNum);
  return {
    grade: mapped.grade,
    label: mapped.label,
    pm25: pm25 !== null ? Math.round(pm25 * 10) / 10 : null,
    pm10: pm10 !== null ? Math.round(pm10 * 10) / 10 : null,
  };
}

export function validateSearchQuery(input: string): { valid: boolean; cleaned: string; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { valid: false, cleaned: '', error: '검색할 도시 이름을 입력해 주세요.' };
  }
  if (cleaned.length > 80) {
    return { valid: false, cleaned, error: '도시 이름은 80자 이하로 입력해 주세요.' };
  }
  return { valid: true, cleaned };
}

export function computeRangeBarGeometry(
  minTemp: number,
  maxTemp: number,
  globalMin: number,
  globalMax: number
): { leftPct: number; widthPct: number } {
  const span = Math.max(globalMax - globalMin, 1);
  const leftPct = Math.max(0, Math.min(100, ((minTemp - globalMin) / span) * 100));
  const rawWidth = ((maxTemp - minTemp) / span) * 100;
  const widthPct = Math.max(8, Math.min(100 - leftPct, rawWidth));
  return {
    leftPct: Math.round(leftPct * 10) / 10,
    widthPct: Math.round(widthPct * 10) / 10,
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export function normalizeOpenWeatherResponse(
  location: CityLocation,
  currentData: any,
  forecastData: any,
  airData: any | null
): WeatherPayload {
  const timezoneOffsetSec = Number(currentData?.timezone ?? 0);
  const observedAt = Number(currentData?.dt ?? Math.floor(Date.now() / 1000));
  const sunrise = Number(currentData?.sys?.sunrise ?? observedAt);
  const sunset = Number(currentData?.sys?.sunset ?? observedAt);
  const isDay = observedAt >= sunrise && observedAt < sunset;
  const primaryWeather = currentData?.weather?.[0] ?? {};
  const cloudsPct = Number(currentData?.clouds?.all ?? 0);

  const forecastList: any[] = Array.isArray(forecastData?.list) ? forecastData.list : [];

  const hourly: HourlyForecastItem[] = forecastList.slice(0, 8).map((item) => {
    const w = item?.weather?.[0] ?? {};
    const dt = Number(item?.dt ?? observedAt);
    const localHour = new Date((dt + timezoneOffsetSec) * 1000).getUTCHours();
    const itemIsDay = item?.sys?.pod ? item.sys.pod === 'd' : localHour >= 6 && localHour < 19;
    return {
      timestamp: dt,
      tempC: Number(item?.main?.temp ?? 0),
      condition: mapOpenWeatherCode(Number(w.id ?? 800), Number(item?.clouds?.all ?? 0)),
      description: String(w.description ?? '맑음'),
      pop: Math.round(Number(item?.pop ?? 0) * 100),
      isDay: itemIsDay,
    };
  });

  const dayMap = new Map<
    string,
    {
      timestamp: number;
      minTempC: number;
      maxTempC: number;
      pop: number;
      repScore: number;
      condition: WeatherConditionKind;
      description: string;
    }
  >();

  for (const item of forecastList) {
    const dt = Number(item?.dt ?? 0);
    if (!dt) continue;
    const dateKey = getDateKeyAtOffset(dt, timezoneOffsetSec);
    const tempMin = Number(item?.main?.temp_min ?? item?.main?.temp ?? 0);
    const tempMax = Number(item?.main?.temp_max ?? item?.main?.temp ?? 0);
    const pop = Math.round(Number(item?.pop ?? 0) * 100);
    const localHour = new Date((dt + timezoneOffsetSec) * 1000).getUTCHours();
    const distFromNoon = Math.abs(localHour - 12);
    const w = item?.weather?.[0] ?? {};
    const cond = mapOpenWeatherCode(Number(w.id ?? 800), Number(item?.clouds?.all ?? 0));
    const desc = String(w.description ?? '맑음');

    const existing = dayMap.get(dateKey);
    if (!existing) {
      dayMap.set(dateKey, {
        timestamp: dt,
        minTempC: tempMin,
        maxTempC: tempMax,
        pop,
        repScore: distFromNoon,
        condition: cond,
        description: desc,
      });
    } else {
      existing.minTempC = Math.min(existing.minTempC, tempMin);
      existing.maxTempC = Math.max(existing.maxTempC, tempMax);
      existing.pop = Math.max(existing.pop, pop);
      if (distFromNoon < existing.repScore) {
        existing.repScore = distFromNoon;
        existing.condition = cond;
        existing.description = desc;
      }
    }
  }

  const daily: DailyForecastItem[] = Array.from(dayMap.entries())
    .slice(0, 5)
    .map(([dateKey, entry]) => ({
      dateKey,
      timestamp: entry.timestamp,
      minTempC: entry.minTempC,
      maxTempC: entry.maxTempC,
      condition: entry.condition,
      description: entry.description,
      pop: entry.pop,
    }));

  let airQuality: AirQualityInfo | null = null;
  const aqiEntry = airData?.list?.[0];
  if (aqiEntry?.main?.aqi) {
    const mapped = mapAirQualityGrade(Number(aqiEntry.main.aqi));
    airQuality = {
      grade: mapped.grade,
      label: mapped.label,
      pm25:
        typeof aqiEntry?.components?.pm2_5 === 'number'
          ? Math.round(aqiEntry.components.pm2_5 * 10) / 10
          : null,
      pm10:
        typeof aqiEntry?.components?.pm10 === 'number'
          ? Math.round(aqiEntry.components.pm10 * 10) / 10
          : null,
    };
  }

  const todaySummary = daily[0];
  const currentTemp = Number(currentData?.main?.temp ?? 0);

  return {
    provider: 'openweather',
    location,
    timezoneOffsetSec,
    observedAt,
    current: {
      tempC: currentTemp,
      feelsLikeC: Number(currentData?.main?.feels_like ?? currentTemp),
      tempMinC: todaySummary
        ? Math.min(todaySummary.minTempC, currentTemp)
        : Number(currentData?.main?.temp_min ?? currentTemp),
      tempMaxC: todaySummary
        ? Math.max(todaySummary.maxTempC, currentTemp)
        : Number(currentData?.main?.temp_max ?? currentTemp),
      humidity: Number(currentData?.main?.humidity ?? 0),
      pressureHpa: Number(currentData?.main?.pressure ?? 1013),
      windSpeedMs: Number(currentData?.wind?.speed ?? 0),
      windDeg: Number(currentData?.wind?.deg ?? 0),
      visibilityMeters:
        typeof currentData?.visibility === 'number' ? currentData.visibility : null,
      cloudsPct,
      sunrise,
      sunset,
      isDay,
      condition: mapOpenWeatherCode(Number(primaryWeather.id ?? 800), cloudsPct),
      description: String(primaryWeather.description ?? '맑음'),
    },
    airQuality,
    hourly,
    daily,
  };
}

export function normalizeOpenMeteoResponse(
  location: CityLocation,
  meteoData: any,
  airData: any | null
): WeatherPayload {
  const timezoneOffsetSec = Number(meteoData?.utc_offset_seconds ?? 0);
  const current = meteoData?.current ?? {};
  const observedAt = Number(current?.time ?? Math.floor(Date.now() / 1000));
  const currentWmo = mapWmoWeatherCode(Number(current?.weather_code ?? 0));

  const dailyRaw = meteoData?.daily ?? {};
  const dailyTimes: number[] = Array.isArray(dailyRaw.time) ? dailyRaw.time : [];
  const sunrise = Number(dailyRaw.sunrise?.[0] ?? observedAt);
  const sunset = Number(dailyRaw.sunset?.[0] ?? observedAt);
  const isDay = current?.is_day !== undefined ? Number(current.is_day) === 1 : observedAt >= sunrise && observedAt < sunset;

  const hourlyRaw = meteoData?.hourly ?? {};
  const hourlyTimes: number[] = Array.isArray(hourlyRaw.time) ? hourlyRaw.time : [];
  const startIdx = Math.max(
    0,
    hourlyTimes.findIndex((ts) => ts >= observedAt)
  );

  const hourly: HourlyForecastItem[] = [];
  for (let i = startIdx; i < hourlyTimes.length && hourly.length < 8; i += 3) {
    const wmo = mapWmoWeatherCode(Number(hourlyRaw.weather_code?.[i] ?? 0));
    hourly.push({
      timestamp: Number(hourlyTimes[i]),
      tempC: Number(hourlyRaw.temperature_2m?.[i] ?? 0),
      condition: wmo.condition,
      description: wmo.description,
      pop: Math.round(Number(hourlyRaw.precipitation_probability?.[i] ?? 0)),
      isDay: Number(hourlyRaw.is_day?.[i] ?? 1) === 1,
    });
  }

  const daily: DailyForecastItem[] = dailyTimes.slice(0, 5).map((ts, idx) => {
    const wmo = mapWmoWeatherCode(Number(dailyRaw.weather_code?.[idx] ?? 0));
    return {
      dateKey: getDateKeyAtOffset(Number(ts), timezoneOffsetSec),
      timestamp: Number(ts),
      minTempC: Number(dailyRaw.temperature_2m_min?.[idx] ?? 0),
      maxTempC: Number(dailyRaw.temperature_2m_max?.[idx] ?? 0),
      condition: wmo.condition,
      description: wmo.description,
      pop: Math.round(Number(dailyRaw.precipitation_probability_max?.[idx] ?? 0)),
    };
  });

  const pm25 = typeof airData?.current?.pm2_5 === 'number' ? airData.current.pm2_5 : null;
  const pm10 = typeof airData?.current?.pm10 === 'number' ? airData.current.pm10 : null;
  const airQuality = mapPm25ToAirQuality(pm25, pm10);

  const currentTemp = Number(current?.temperature_2m ?? 0);
  const todayDaily = daily[0];

  return {
    provider: 'open-meteo',
    location,
    timezoneOffsetSec,
    observedAt,
    current: {
      tempC: currentTemp,
      feelsLikeC: Number(current?.apparent_temperature ?? currentTemp),
      tempMinC: todayDaily ? Math.min(todayDaily.minTempC, currentTemp) : currentTemp,
      tempMaxC: todayDaily ? Math.max(todayDaily.maxTempC, currentTemp) : currentTemp,
      humidity: Math.round(Number(current?.relative_humidity_2m ?? 0)),
      pressureHpa: Math.round(Number(current?.surface_pressure ?? 1013)),
      windSpeedMs: Number(current?.wind_speed_10m ?? 0),
      windDeg: Number(current?.wind_direction_10m ?? 0),
      visibilityMeters:
        typeof hourlyRaw.visibility?.[startIdx] === 'number'
          ? Number(hourlyRaw.visibility[startIdx])
          : null,
      cloudsPct: Math.round(Number(current?.cloud_cover ?? 0)),
      sunrise,
      sunset,
      isDay,
      condition: currentWmo.condition,
      description: currentWmo.description,
    },
    airQuality,
    hourly,
    daily,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
