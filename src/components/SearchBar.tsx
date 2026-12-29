import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { CityLocation } from '../types/weather';
import { validateSearchQuery } from '../utils/weather';

interface SearchBarProps {
  onSelectCity: (city: CityLocation) => void;
  onSubmitQuery: (query: string) => void;
  isLoading: boolean;
  resetSignal?: number;
}

export function SearchBar({
  onSelectCity,
  onSubmitQuery,
  isLoading,
  resetSignal = 0,
}: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<CityLocation[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resetSignal > 0) {
      setQuery('');
      setSuggestions([]);
      setIsOpen(false);
      setValidationError(null);
    }
  }, [resetSignal]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      setIsOpen(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(`/api/cities?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!res.ok) return;
        const data = (await res.json()) as { cities?: CityLocation[] };
        const list = Array.isArray(data.cities) ? data.cities : [];
        setSuggestions(list);
        setIsOpen(list.length > 0);
        setActiveIndex(-1);
      } catch {
        // Ignore aborted requests
      }
    }, 200);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function handleSelect(city: CityLocation) {
    setQuery(city.name);
    setValidationError(null);
    setIsOpen(false);
    setSuggestions([]);
    onSelectCity(city);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const check = validateSearchQuery(query);
    if (!check.valid) {
      setValidationError(check.error ?? '도시 이름을 입력해 주세요.');
      return;
    }
    setValidationError(null);
    setIsOpen(false);
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      handleSelect(suggestions[activeIndex]);
      return;
    }
    onSubmitQuery(check.cleaned);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!isOpen || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full sm:flex-1 sm:max-w-xl">
      <form onSubmit={handleSubmit} noValidate className="flex items-center gap-2">
        <label htmlFor="city-search-input" className="sr-only">
          도시 검색
        </label>
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="city-search-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (validationError) setValidationError(null);
            }}
            onFocus={() => {
              if (suggestions.length > 0) setIsOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder="도시 이름을 입력하세요 (예: 서울, 부산, 도쿄, London)"
            autoComplete="off"
            aria-invalid={validationError ? 'true' : 'false'}
            aria-describedby={validationError ? 'city-search-error' : undefined}
            className={`w-full h-11 pl-10 pr-9 rounded-lg bg-white border text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 ${
              validationError
                ? 'border-red-400 focus:border-red-500'
                : 'border-slate-200 focus:border-blue-500'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setSuggestions([]);
                setIsOpen(false);
                setValidationError(null);
              }}
              aria-label="검색어 지우기"
              className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="h-11 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
        >
          검색
        </button>
      </form>

      {validationError && (
        <p id="city-search-error" role="alert" className="mt-1.5 text-xs text-red-600">
          {validationError}
        </p>
      )}

      {isOpen && suggestions.length > 0 && (
        <ul
          role="listbox"
          aria-label="도시 검색 제안"
          className="absolute left-0 right-16 z-30 mt-1.5 py-1 bg-white border border-slate-200 rounded-lg shadow-lg overflow-hidden"
        >
          {suggestions.map((city, idx) => (
            <li key={city.id} role="option" aria-selected={idx === activeIndex}>
              <button
                type="button"
                onClick={() => handleSelect(city)}
                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between text-sm transition-colors ${
                  idx === activeIndex
                    ? 'bg-blue-50 text-blue-900'
                    : 'text-slate-800 hover:bg-slate-50'
                }`}
              >
                <span className="font-medium truncate">{city.name}</span>
                <span className="text-xs text-slate-500 whitespace-nowrap ml-3">
                  {[city.region, city.country].filter(Boolean).join(' · ')}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
