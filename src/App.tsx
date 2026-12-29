import { useCallback, useEffect, useState } from 'react';
import { LocateFixed, RefreshCw } from 'lucide-react';
import type { CityLocation, TemperatureUnit, WeatherPayload } from './types/weather';
import { DEFAULT_CITY } from './utils/cities';
import { CitySidebar } from './components/CitySidebar';
import { SearchBar } from './components/SearchBar';
import { WeatherHero } from './components/WeatherHero';
import { HourlyForecast } from './components/HourlyForecast';
import { DailyForecast } from './components/DailyForecast';
import { AtmosphericDetails } from './components/AtmosphericDetails';

const STORAGE_KEYS = {
  SAVED_CITIES: 'malgeum_saved_cities_v1',
  UNIT: 'malgeum_temp_unit_v1',
  LAST_CITY: 'malgeum_last_city_v1',
};

function readStoredCities(): CityLocation[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.SAVED_CITIES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is CityLocation =>
        typeof c === 'object' &&
        c !== null &&
        typeof c.id === 'string' &&
        typeof c.name === 'string' &&
        typeof c.lat === 'number' &&
        typeof c.lon === 'number'
    );
  } catch {
    return [];
  }
}

function readStoredUnit(): TemperatureUnit {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.UNIT);
    return raw === 'F' ? 'F' : 'C';
  } catch {
    return 'C';
  }
}

function readLastCity(): CityLocation {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.LAST_CITY);
    if (!raw) return DEFAULT_CITY;
    const parsed = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.lat === 'number' &&
      typeof parsed.lon === 'number'
    ) {
      return parsed as CityLocation;
    }
    return DEFAULT_CITY;
  } catch {
    return DEFAULT_CITY;
  }
}

function WeatherSkeleton() {
  return (
    <div aria-label="날씨 정보를 불러오는 중" className="space-y-6 animate-pulse">
      <div className="h-[220px] rounded-2xl bg-slate-200/80" />
      <div className="h-[196px] rounded-2xl bg-white border border-slate-200 p-6">
        <div className="h-4 w-28 bg-slate-200 rounded mb-6" />
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 bg-slate-100 rounded-lg" />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-[320px] rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
          <div className="h-4 w-24 bg-slate-200 rounded" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 bg-slate-100 rounded" />
          ))}
        </div>
        <div className="lg:col-span-5 h-[320px] rounded-2xl bg-white border border-slate-200 p-6 grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [unit, setUnit] = useState<TemperatureUnit>(() => readStoredUnit());
  const [savedCities, setSavedCities] = useState<CityLocation[]>(() => readStoredCities());
  const [activeCity, setActiveCity] = useState<CityLocation>(() => readLastCity());
  const [weather, setWeather] = useState<WeatherPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [searchResetSignal, setSearchResetSignal] = useState<number>(0);

  const loadWeatherByCity = useCallback(async (city: CityLocation, clearSearch = false) => {
    setIsLoading(true);
    setErrorMessage(null);
    if (clearSearch) {
      setSearchResetSignal((n) => n + 1);
    }
    try {
      const params = new URLSearchParams({
        lat: String(city.lat),
        lon: String(city.lon),
        name: city.name,
        country: city.country ?? '',
        region: city.region ?? '',
      });
      const res = await fetch(`/api/weather?${params}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data?.error === 'string' ? data.error : '날씨 정보를 불러올 수 없습니다.');
      }
      const payload = data as WeatherPayload;
      setWeather(payload);
      setActiveCity(payload.location);
      try {
        window.localStorage.setItem(STORAGE_KEYS.LAST_CITY, JSON.stringify(payload.location));
      } catch {
        // Ignore storage quota errors
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '날씨 정보를 불러오는 중 문제가 발생했습니다.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadWeatherByQuery = useCallback(async (query: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(typeof data?.error === 'string' ? data.error : '도시를 찾을 수 없습니다.');
      }
      const payload = data as WeatherPayload;
      setWeather(payload);
      setActiveCity(payload.location);
      try {
        window.localStorage.setItem(STORAGE_KEYS.LAST_CITY, JSON.stringify(payload.location));
      } catch {
        // Ignore storage errors
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : '검색한 도시의 날씨를 불러오지 못했습니다.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeatherByCity(activeCity);
    // Initial load only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleChangeUnit(nextUnit: TemperatureUnit) {
    setUnit(nextUnit);
    try {
      window.localStorage.setItem(STORAGE_KEYS.UNIT, nextUnit);
    } catch {
      // Ignore storage errors
    }
  }

  function handleToggleSave() {
    if (!weather) return;
    const target = weather.location;
    setSavedCities((prev) => {
      const exists = prev.some((c) => c.id === target.id);
      const next = exists ? prev.filter((c) => c.id !== target.id) : [target, ...prev];
      try {
        window.localStorage.setItem(STORAGE_KEYS.SAVED_CITIES, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleRemoveSaved(cityId: string) {
    setSavedCities((prev) => {
      const next = prev.filter((c) => c.id !== cityId);
      try {
        window.localStorage.setItem(STORAGE_KEYS.SAVED_CITIES, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setErrorMessage('이 브라우저에서는 현재 위치 기능을 지원하지 않습니다.');
      return;
    }
    setIsLocating(true);
    setErrorMessage(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        setIsLocating(false);
        setIsLoading(true);
        try {
          const params = new URLSearchParams({
            lat: pos.coords.latitude.toFixed(4),
            lon: pos.coords.longitude.toFixed(4),
          });
          const res = await fetch(`/api/weather?${params}`);
          const data = await res.json();
          if (!res.ok) {
            throw new Error(typeof data?.error === 'string' ? data.error : '현재 위치 날씨를 불러올 수 없습니다.');
          }
          const payload = data as WeatherPayload;
          setWeather(payload);
          setActiveCity(payload.location);
          try {
            window.localStorage.setItem(STORAGE_KEYS.LAST_CITY, JSON.stringify(payload.location));
          } catch {
            // Ignore
          }
        } catch (err) {
          setErrorMessage(
            err instanceof Error ? err.message : '현재 위치 날씨를 불러오지 못했습니다.'
          );
        } finally {
          setIsLoading(false);
        }
      },
      () => {
        setIsLocating(false);
        setErrorMessage('위치 접근 권한이 허용되지 않았습니다. 도시 이름으로 검색해 주세요.');
      },
      { timeout: 8000 }
    );
  }

  const isCurrentSaved = weather ? savedCities.some((c) => c.id === weather.location.id) : false;

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-900 flex flex-col lg:flex-row">
      <CitySidebar
        activeCityId={activeCity.id}
        savedCities={savedCities}
        onSelectCity={(city) => loadWeatherByCity(city, true)}
        onRemoveSaved={handleRemoveSaved}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top utility bar */}
        <header className="sm:sticky sm:top-0 z-20 bg-[#F7F9FC]/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 py-3">
          <div className="max-w-5xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
            <SearchBar
              onSelectCity={(city) => loadWeatherByCity(city, false)}
              onSubmitQuery={loadWeatherByQuery}
              isLoading={isLoading}
              resetSignal={searchResetSignal}
            />

            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
              {/* Unit toggle segmented control */}
              <div
                role="group"
                aria-label="온도 단위 선택"
                className="inline-flex items-center p-1 bg-slate-200/75 rounded-lg"
              >
                <button
                  type="button"
                  onClick={() => handleChangeUnit('C')}
                  aria-pressed={unit === 'C'}
                  className={`h-9 px-3 rounded-md text-xs font-semibold font-mono transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    unit === 'C'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  °C
                </button>
                <button
                  type="button"
                  onClick={() => handleChangeUnit('F')}
                  aria-pressed={unit === 'F'}
                  className={`h-9 px-3 rounded-md text-xs font-semibold font-mono transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    unit === 'F'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  °F
                </button>
              </div>

              <button
                type="button"
                onClick={handleUseCurrentLocation}
                disabled={isLocating || isLoading}
                aria-label="현재 위치 날씨 불러오기"
                className="h-11 px-3.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <LocateFixed className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <span>현재 위치</span>
              </button>

              <button
                type="button"
                onClick={() => loadWeatherByCity(activeCity)}
                disabled={isLoading}
                aria-label="날씨 새로고침"
                className="h-11 w-11 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 inline-flex items-center justify-center transition-colors shrink-0 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isLoading ? 'animate-spin text-blue-600' : 'text-slate-500'}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </header>

        {/* Main weather content */}
        <main className="flex-1 px-4 sm:px-8 py-5 sm:py-6">
          <div className="max-w-5xl mx-auto space-y-5">
            {errorMessage && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-3"
              >
                <p className="text-sm text-red-800">{errorMessage}</p>
                <button
                  type="button"
                  onClick={() => loadWeatherByCity(activeCity)}
                  className="h-9 px-3.5 rounded-lg bg-white border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0"
                >
                  다시 시도
                </button>
              </div>
            )}

            {isLoading && !weather ? (
              <WeatherSkeleton />
            ) : weather ? (
              <div className={`space-y-6 transition-opacity duration-200 ${isLoading ? 'opacity-65' : 'opacity-100'}`}>
                <WeatherHero
                  weather={weather}
                  unit={unit}
                  isSaved={isCurrentSaved}
                  onToggleSave={handleToggleSave}
                />

                <HourlyForecast
                  hourly={weather.hourly}
                  timezoneOffsetSec={weather.timezoneOffsetSec}
                  unit={unit}
                />

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 flex flex-col">
                    <div className="flex-1 flex flex-col [&>section]:flex-1">
                      <DailyForecast
                        daily={weather.daily}
                        observedAt={weather.observedAt}
                        timezoneOffsetSec={weather.timezoneOffsetSec}
                        unit={unit}
                      />
                    </div>
                  </div>
                  <div className="lg:col-span-5 flex flex-col">
                    <div className="flex-1 flex flex-col [&>section]:flex-1">
                      <AtmosphericDetails weather={weather} unit={unit} />
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {/* Clean, minimal attribution footer */}
            <footer className="pt-2 pb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                기상 데이터 제공:{' '}
                {weather?.provider === 'openweather' ? 'OpenWeather' : 'Open-Meteo'}
              </span>
              <span>
                OpenWeather API 연동 시 환경 변수 OPENWEATHER_API_KEY가 서버에서 안전하게 적용됩니다.
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
