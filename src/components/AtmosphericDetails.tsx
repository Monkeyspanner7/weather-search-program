import type { AirQualityInfo, TemperatureUnit, WeatherPayload } from '../types/weather';
import {
  formatLocalTime,
  formatVisibility,
  formatWindDirection,
  formatWindSpeed,
} from '../utils/weather';

interface AtmosphericDetailsProps {
  weather: WeatherPayload;
  unit: TemperatureUnit;
}

function getAqiToneClass(grade: AirQualityInfo['grade']): string {
  switch (grade) {
    case 1:
      return 'text-emerald-700';
    case 2:
      return 'text-blue-700';
    case 3:
      return 'text-amber-700';
    case 4:
    case 5:
      return 'text-red-700';
  }
}

export function AtmosphericDetails({ weather, unit }: AtmosphericDetailsProps) {
  const { current, airQuality, timezoneOffsetSec } = weather;

  const humiditySub =
    current.humidity >= 75
      ? '다소 습함'
      : current.humidity <= 35
        ? '건조함'
        : '쾌적한 수준';

  const pressureSub =
    current.pressureHpa >= 1020
      ? '고기압권'
      : current.pressureHpa <= 1005
        ? '저기압권'
        : '안정적';

  return (
    <section
      aria-labelledby="atmospheric-details-heading"
      className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col"
    >
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 id="atmospheric-details-heading" className="text-base font-semibold text-slate-900">
          상세 기상 정보
        </h2>
        <span className="text-xs text-slate-500">구름량 {current.cloudsPct}%</span>
      </div>

      {/* Clean hairline-divided metric grid (no nested rounded cards) */}
      <dl className="grid grid-cols-2 flex-1 border-t border-slate-100">
        {/* Humidity */}
        <div className="py-4 pr-4 border-b border-r border-slate-100 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">습도</dt>
          <dd className="mt-2">
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {current.humidity}%
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{humiditySub}</p>
          </dd>
        </div>

        {/* Wind */}
        <div className="py-4 pl-4 border-b border-slate-100 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">바람</dt>
          <dd className="mt-2">
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatWindSpeed(current.windSpeedMs, unit)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {formatWindDirection(current.windDeg)} ({Math.round(current.windDeg)}°)
            </p>
          </dd>
        </div>

        {/* Pressure */}
        <div className="py-4 pr-4 border-b border-r border-slate-100 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">기압</dt>
          <dd className="mt-2">
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {current.pressureHpa}
              <span className="ml-1 text-xs font-normal text-slate-500">hPa</span>
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{pressureSub}</p>
          </dd>
        </div>

        {/* Visibility */}
        <div className="py-4 pl-4 border-b border-slate-100 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">가시거리</dt>
          <dd className="mt-2">
            <p className="text-2xl font-semibold text-slate-900 font-mono tabular-nums">
              {formatVisibility(current.visibilityMeters)}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {current.visibilityMeters !== null && current.visibilityMeters >= 8000
                ? '시야 양호'
                : '시야 보통'}
            </p>
          </dd>
        </div>

        {/* Sunrise / Sunset */}
        <div className="pt-4 pr-4 border-r border-slate-100 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">일출 · 일몰</dt>
          <dd className="mt-2 space-y-1">
            <p className="text-sm text-slate-700 flex items-center justify-between gap-2">
              <span className="text-slate-500">일출</span>
              <span className="font-semibold text-slate-900 font-mono tabular-nums">
                {formatLocalTime(current.sunrise, timezoneOffsetSec)}
              </span>
            </p>
            <p className="text-sm text-slate-700 flex items-center justify-between gap-2">
              <span className="text-slate-500">일몰</span>
              <span className="font-semibold text-slate-900 font-mono tabular-nums">
                {formatLocalTime(current.sunset, timezoneOffsetSec)}
              </span>
            </p>
          </dd>
        </div>

        {/* Air Quality */}
        <div className="pt-4 pl-4 flex flex-col justify-between">
          <dt className="text-xs font-medium text-slate-500">대기질 (미세먼지)</dt>
          <dd className="mt-2">
            {airQuality ? (
              <>
                <p className={`text-xl font-semibold ${getAqiToneClass(airQuality.grade)}`}>
                  {airQuality.label}
                </p>
                <p className="mt-1 text-xs text-slate-500 font-mono tabular-nums">
                  {airQuality.pm25 !== null ? `PM2.5 ${airQuality.pm25}` : ''}
                  {airQuality.pm25 !== null && airQuality.pm10 !== null ? ' · ' : ''}
                  {airQuality.pm10 !== null ? `PM10 ${airQuality.pm10}` : ''}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">정보 없음</p>
            )}
          </dd>
        </div>
      </dl>
    </section>
  );
}
