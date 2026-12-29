export type TemperatureUnit = 'C' | 'F';

export type WeatherConditionKind =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunderstorm';

export interface CityLocation {
  id: string;
  name: string;
  country: string;
  region?: string;
  lat: number;
  lon: number;
}

export interface HourlyForecastItem {
  timestamp: number;
  tempC: number;
  condition: WeatherConditionKind;
  description: string;
  pop: number;
  isDay: boolean;
}

export interface DailyForecastItem {
  dateKey: string;
  timestamp: number;
  minTempC: number;
  maxTempC: number;
  condition: WeatherConditionKind;
  description: string;
  pop: number;
}

export interface AirQualityInfo {
  grade: 1 | 2 | 3 | 4 | 5;
  label: string;
  pm25: number | null;
  pm10: number | null;
}

export interface WeatherPayload {
  provider: 'openweather' | 'open-meteo';
  location: CityLocation;
  timezoneOffsetSec: number;
  observedAt: number;
  current: {
    tempC: number;
    feelsLikeC: number;
    tempMinC: number;
    tempMaxC: number;
    humidity: number;
    pressureHpa: number;
    windSpeedMs: number;
    windDeg: number;
    visibilityMeters: number | null;
    cloudsPct: number;
    sunrise: number;
    sunset: number;
    isDay: boolean;
    condition: WeatherConditionKind;
    description: string;
  };
  airQuality: AirQualityInfo | null;
  hourly: HourlyForecastItem[];
  daily: DailyForecastItem[];
}
