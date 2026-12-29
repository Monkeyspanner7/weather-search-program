import { Droplets } from 'lucide-react';
import type { HourlyForecastItem, TemperatureUnit } from '../types/weather';
import { convertTemp, formatLocalHourLabel, formatTemp } from '../utils/weather';
import { WeatherIcon } from './WeatherIcon';

interface HourlyForecastProps {
  hourly: HourlyForecastItem[];
  timezoneOffsetSec: number;
  unit: TemperatureUnit;
}

export function HourlyForecast({ hourly, timezoneOffsetSec, unit }: HourlyForecastProps) {
  if (hourly.length === 0) return null;

  const temps = hourly.map((h) => convertTemp(h.tempC, unit));
  const minT = Math.min(...temps);
  const maxT = Math.max(...temps);
  const span = Math.max(maxT - minT, 1);

  const svgWidth = 720;
  const svgHeight = 54;
  const padX = 36;
  const padY = 12;

  const points = temps.map((t, idx) => {
    const x =
      temps.length === 1
        ? svgWidth / 2
        : padX + (idx / (temps.length - 1)) * (svgWidth - padX * 2);
    const y = padY + ((maxT - t) / span) * (svgHeight - padY * 2);
    return { x, y };
  });

  const polylinePath = points
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <section
      aria-labelledby="hourly-forecast-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4 mb-5">
        <h2 id="hourly-forecast-heading" className="text-base font-semibold text-slate-900">
          시간별 예보
        </h2>
        <span className="text-xs text-slate-500">3시간 간격 · 향후 24시간</span>
      </div>

      {/* Minimal temperature trend sparkline */}
      <div className="hidden sm:block mb-3 px-2" aria-hidden="true">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-14 overflow-visible"
          preserveAspectRatio="none"
        >
          <path
            d={polylinePath}
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((pt, idx) => (
            <circle
              key={hourly[idx].timestamp}
              cx={pt.x}
              cy={pt.y}
              r="3.5"
              fill="#FFFFFF"
              stroke="#2563EB"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* Hourly items */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-1 divide-y-0">
        {hourly.map((item, idx) => (
          <div
            key={item.timestamp}
            className="flex flex-col items-center py-2.5 px-1.5 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
              {idx === 0 ? '지금' : formatLocalHourLabel(item.timestamp, timezoneOffsetSec)}
            </span>
            <div className="my-2.5">
              <WeatherIcon condition={item.condition} isDay={item.isDay} size={28} />
            </div>
            <span className="text-sm font-semibold text-slate-900 font-mono tabular-nums">
              {formatTemp(item.tempC, unit)}
            </span>
            <span
              className={`mt-1 inline-flex items-center gap-0.5 text-xs font-mono tabular-nums ${
                item.pop >= 20 ? 'text-blue-600 font-medium' : 'text-slate-400'
              }`}
            >
              <Droplets className="h-3 w-3" aria-hidden="true" />
              {item.pop}%
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
