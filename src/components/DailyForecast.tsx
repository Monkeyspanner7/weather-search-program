import { Droplets } from 'lucide-react';
import type { DailyForecastItem, TemperatureUnit } from '../types/weather';
import {
  computeRangeBarGeometry,
  formatForecastDayLabel,
  formatTemp,
  getDateKeyAtOffset,
} from '../utils/weather';
import { WeatherIcon } from './WeatherIcon';

interface DailyForecastProps {
  daily: DailyForecastItem[];
  observedAt: number;
  timezoneOffsetSec: number;
  unit: TemperatureUnit;
}

export function DailyForecast({
  daily,
  observedAt,
  timezoneOffsetSec,
  unit,
}: DailyForecastProps) {
  if (daily.length === 0) return null;

  const todayKey = getDateKeyAtOffset(observedAt, timezoneOffsetSec);
  const globalMin = Math.min(...daily.map((d) => d.minTempC));
  const globalMax = Math.max(...daily.map((d) => d.maxTempC));

  return (
    <section
      aria-labelledby="daily-forecast-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 id="daily-forecast-heading" className="text-base font-semibold text-slate-900">
          5일간 예보
        </h2>
        <span className="text-xs text-slate-500">최저 · 최고 기온 범위</span>
      </div>

      <ul className="divide-y divide-slate-100 flex-1 flex flex-col justify-between">
        {daily.map((day) => {
          const label = formatForecastDayLabel(day.dateKey, todayKey);
          const bar = computeRangeBarGeometry(day.minTempC, day.maxTempC, globalMin, globalMax);

          return (
            <li
              key={day.dateKey}
              className="py-3.5 first:pt-1 last:pb-1 grid grid-cols-[72px_1fr_auto] sm:grid-cols-[88px_132px_52px_1fr] items-center gap-3"
            >
              {/* Day & date */}
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                  {label.primary}
                </p>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {label.secondary}
                </p>
              </div>

              {/* Icon & condition */}
              <div className="flex items-center gap-2.5 min-w-0">
                <WeatherIcon condition={day.condition} isDay={true} size={28} className="shrink-0" />
                <span className="text-sm text-slate-700 truncate">{day.description}</span>
              </div>

              {/* Precipitation probability (hidden on tiny mobile, shown sm+) */}
              <div
                className={`hidden sm:flex items-center gap-1 text-xs font-mono tabular-nums justify-end ${
                  day.pop >= 20 ? 'text-blue-600 font-medium' : 'text-slate-400'
                }`}
              >
                <Droplets className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{day.pop}%</span>
              </div>

              {/* Low -> Range bar -> High */}
              <div className="flex items-center gap-2.5 justify-end">
                <span className="w-8 text-right text-sm font-mono tabular-nums text-slate-500">
                  {formatTemp(day.minTempC, unit)}
                </span>
                <div
                  aria-hidden="true"
                  className="hidden sm:block relative flex-1 min-w-[76px] h-1.5 rounded-full bg-slate-100 overflow-hidden"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-400 to-blue-600"
                    style={{
                      left: `${bar.leftPct}%`,
                      width: `${bar.widthPct}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-sm font-semibold font-mono tabular-nums text-slate-900">
                  {formatTemp(day.maxTempC, unit)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
