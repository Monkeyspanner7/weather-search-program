import { Bookmark, MapPin, Trash2 } from 'lucide-react';
import type { CityLocation } from '../types/weather';
import { PRESET_CITIES } from '../utils/cities';

interface CitySidebarProps {
  activeCityId: string;
  savedCities: CityLocation[];
  onSelectCity: (city: CityLocation) => void;
  onRemoveSaved: (cityId: string) => void;
}

const QUICK_CITY_NAMES = ['서울', '부산', '제주', '인천', '강릉', '도쿄', '뉴욕', '런던'];

export function CitySidebar({
  activeCityId,
  savedCities,
  onSelectCity,
  onRemoveSaved,
}: CitySidebarProps) {
  const quickCities = PRESET_CITIES.filter((c) => QUICK_CITY_NAMES.includes(c.name));

  return (
    <aside
      aria-label="지역 목록"
      className="w-full lg:w-[264px] lg:shrink-0 lg:border-r border-b lg:border-b-0 border-slate-200 bg-white flex flex-col"
    >
      {/* Brand header */}
      <div className="px-4 sm:px-6 py-3.5 lg:py-5 border-b border-slate-200 flex items-center justify-between">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onSelectCity(quickCities[0]);
          }}
          className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          맑음
        </a>
        <span className="text-xs text-slate-500 whitespace-nowrap">실시간 날씨</span>
      </div>

      {/* Mobile compact single-row city switcher */}
      <div className="lg:hidden px-4 py-2.5 flex items-center gap-1.5 overflow-x-auto">
        {savedCities.map((city) => {
          const isActive = city.id === activeCityId;
          return (
            <div key={`m-saved-${city.id}`} className="inline-flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onSelectCity(city)}
                aria-current={isActive ? 'true' : undefined}
                className={`h-9 pl-3 pr-2 rounded-l-lg text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                }`}
              >
                <Bookmark className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{city.name}</span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveSaved(city.id)}
                aria-label={`${city.name} 모바일 즐겨찾기 삭제`}
                className={`h-9 px-2 rounded-r-lg inline-flex items-center justify-center transition-colors ${
                  isActive
                    ? 'bg-blue-700 text-blue-100 hover:text-white'
                    : 'bg-blue-50 text-blue-400 hover:text-red-600 border-l border-blue-200/70'
                }`}
              >
                <Trash2 className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          );
        })}
        {quickCities
          .filter((qc) => !savedCities.some((sc) => sc.id === qc.id))
          .map((city) => {
            const isActive = city.id === activeCityId;
            return (
              <button
                key={`m-quick-${city.id}`}
                type="button"
                onClick={() => onSelectCity(city)}
                aria-pressed={isActive}
                className={`h-9 px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {city.name}
              </button>
            );
          })}
      </div>

      {/* Desktop full sidebar lists */}
      <div className="hidden lg:flex p-5 flex-1 flex-col gap-6">
        {/* Saved Favorites */}
        <section aria-labelledby="saved-cities-heading">
          <div className="flex items-center justify-between px-1 mb-2.5">
            <h2
              id="saved-cities-heading"
              className="text-xs font-semibold text-slate-500 flex items-center gap-1.5"
            >
              <Bookmark className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <span>즐겨찾기 지역</span>
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-400">
              {savedCities.length}
            </span>
          </div>

          {savedCities.length === 0 ? (
            <p className="px-2.5 py-3 text-xs leading-relaxed text-slate-500 border border-dashed border-slate-200 rounded-lg">
              자주 확인하는 도시에서 즐겨찾기를 누르면 이곳에 고정됩니다.
            </p>
          ) : (
            <ul className="space-y-1">
              {savedCities.map((city) => {
                const isActive = city.id === activeCityId;
                return (
                  <li key={city.id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectCity(city)}
                      aria-current={isActive ? 'true' : undefined}
                      className={`flex-1 min-w-0 h-10 px-3 rounded-lg text-left flex items-center justify-between text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{city.name}</span>
                      <span className="text-xs text-slate-400 ml-2 shrink-0">
                        {city.country}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSaved(city.id)}
                      aria-label={`${city.name} 즐겨찾기 삭제`}
                      className="h-10 w-10 shrink-0 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Quick Cities */}
        <section aria-labelledby="quick-cities-heading">
          <h2
            id="quick-cities-heading"
            className="px-1 mb-2.5 text-xs font-semibold text-slate-500 flex items-center gap-1.5"
          >
            <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>주요 도시</span>
          </h2>
          <div className="grid grid-cols-2 gap-1.5">
            {quickCities.map((city) => {
              const isActive = city.id === activeCityId;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city)}
                  aria-pressed={isActive}
                  className={`h-10 px-2.5 rounded-lg text-sm text-left flex items-center justify-between transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                    isActive
                      ? 'bg-slate-900 text-white font-medium'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate">{city.name}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
