import { Bookmark } from 'lucide-react';
import type { TemperatureUnit, WeatherConditionKind, WeatherPayload } from '../types/weather';
import {
  formatLocalDateHeader,
  formatTemp,
  formatTempWithUnit,
} from '../utils/weather';
import { WeatherIcon } from './WeatherIcon';

interface WeatherHeroProps {
  weather: WeatherPayload;
  unit: TemperatureUnit;
  isSaved: boolean;
  onToggleSave: () => void;
}

function getSkyGradient(condition: WeatherConditionKind, isDay: boolean): string {
  if (!isDay) {
    if (condition === 'rain' || condition === 'thunderstorm') {
      return 'from-[#0F1E34] via-[#172A46] to-[#1E3554]';
    }
    return 'from-[#0F172A] via-[#16233E] to-[#1E3254]';
  }
  switch (condition) {
    case 'clear':
      return 'from-[#164E8E] via-[#1D63B0] to-[#2979CC]';
    case 'partly-cloudy':
      return 'from-[#1D4F82] via-[#2B669E] to-[#437EB3]';
    case 'cloudy':
    case 'fog':
      return 'from-[#334155] via-[#415167] to-[#52657E]';
    case 'drizzle':
    case 'rain':
      return 'from-[#1E3A5F] via-[#27496D] to-[#325B80]';
    case 'snow':
      return 'from-[#2C4B6E] via-[#3A5F87] to-[#4D76A1]';
    case 'thunderstorm':
      return 'from-[#1E293B] via-[#283548] to-[#364459]';
  }
}

export function WeatherHero({ weather, unit, isSaved, onToggleSave }: WeatherHeroProps) {
  const { location, current, observedAt, timezoneOffsetSec } = weather;
  const gradientClass = getSkyGradient(current.condition, current.isDay);
  const subLocation = [location.region, location.country].filter(Boolean).join(' · ');

  return (
    <section
      aria-label="현재 날씨 요약"
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradientClass} text-white px-5 py-6 sm:px-8 sm:py-7`}
    >
      {/* Subtle atmospheric glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-sky-200/10 blur-3xl"
      />

      <div className="relative flex flex-col gap-5">
        {/* Top row: Location & Save action */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {location.name}
              </h1>
              {subLocation && (
                <span className="text-sm text-sky-100/90 font-normal">
                  {subLocation}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-sky-100/85 tabular-nums">
              {formatLocalDateHeader(observedAt, timezoneOffsetSec)}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            aria-pressed={isSaved}
            className={`h-10 px-4 rounded-lg text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
              isSaved
                ? 'bg-white text-slate-900 hover:bg-sky-50'
                : 'bg-white/15 text-white hover:bg-white/25 border border-white/20'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${isSaved ? 'fill-blue-600 text-blue-600' : 'text-white'}`}
              aria-hidden="true"
            />
            <span>{isSaved ? '즐겨찾기 됨' : '즐겨찾기 추가'}</span>
          </button>
        </div>

        {/* Main temperature & condition focal row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pt-0.5">
          <div className="flex items-center gap-5">
            <WeatherIcon
              condition={current.condition}
              isDay={current.isDay}
              size={68}
              className="shrink-0 drop-shadow-sm"
            />
            <div>
              <div className="flex items-baseline leading-none">
                <span
                  data-testid="hero-temperature"
                  className="text-6xl sm:text-[4.25rem] font-bold tracking-tight font-mono tabular-nums"
                >
                  {formatTemp(current.tempC, unit)}
                </span>
                <span className="ml-0.5 text-2xl font-medium text-sky-100/85 font-mono">
                  {unit}
                </span>
              </div>
              <p className="mt-2 text-lg font-medium text-white">
                {current.description}
              </p>
            </div>
          </div>

          {/* Clean unboxed typographic metadata */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sky-100/95 tabular-nums sm:pb-1">
            <span>체감 {formatTempWithUnit(current.feelsLikeC, unit)}</span>
            <span aria-hidden="true" className="text-sky-200/60">·</span>
            <span>최고 {formatTemp(current.tempMaxC, unit)}</span>
            <span aria-hidden="true" className="text-sky-200/60">·</span>
            <span>최저 {formatTemp(current.tempMinC, unit)}</span>
            <span aria-hidden="true" className="text-sky-200/60">·</span>
            <span>습도 {current.humidity}%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
