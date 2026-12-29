import type { WeatherConditionKind } from '../types/weather';

interface WeatherIconProps {
  condition: WeatherConditionKind;
  isDay?: boolean;
  size?: number;
  className?: string;
}

export function WeatherIcon({
  condition,
  isDay = true,
  size = 32,
  className = '',
}: WeatherIconProps) {
  switch (condition) {
    case 'clear':
      return isDay ? (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <circle cx="24" cy="24" r="10" fill="#FBBF24" />
          <g stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round">
            <line x1="24" y1="5" x2="24" y2="9.5" />
            <line x1="24" y1="38.5" x2="24" y2="43" />
            <line x1="5" y1="24" x2="9.5" y2="24" />
            <line x1="38.5" y1="24" x2="43" y2="24" />
            <line x1="10.6" y1="10.6" x2="13.8" y2="13.8" />
            <line x1="34.2" y1="34.2" x2="37.4" y2="37.4" />
            <line x1="37.4" y1="10.6" x2="34.2" y2="13.8" />
            <line x1="13.8" y1="34.2" x2="10.6" y2="37.4" />
          </g>
        </svg>
      ) : (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M33.5 29.8A13 13 0 0 1 18.2 14.5a13.2 13.2 0 0 1 .9-4.7A14 14 0 1 0 38.2 28.9a13.2 13.2 0 0 1-4.7.9Z"
            fill="#FDE68A"
          />
          <circle cx="34" cy="14" r="1.6" fill="#FEF3C7" />
          <circle cx="39" cy="19" r="1.1" fill="#FEF3C7" />
        </svg>
      );

    case 'partly-cloudy':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          {isDay ? (
            <>
              <circle cx="19" cy="18" r="7.5" fill="#FBBF24" />
              <g stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round">
                <line x1="19" y1="6.5" x2="19" y2="9" />
                <line x1="7.5" y1="18" x2="10" y2="18" />
                <line x1="10.8" y1="9.8" x2="12.6" y2="11.6" />
                <line x1="27.2" y1="9.8" x2="25.4" y2="11.6" />
              </g>
            </>
          ) : (
            <path
              d="M23.5 20.5a8.5 8.5 0 0 1-8.5-8.5c0-1 .16-1.95.46-2.85A9.5 9.5 0 1 0 26.35 20c-.9.3-1.85.5-2.85.5Z"
              fill="#FDE68A"
            />
          )}
          <path
            d="M17 36h18.5a7.5 7.5 0 0 0 1.4-14.87A10.5 10.5 0 0 0 16.5 19.8 8.2 8.2 0 0 0 17 36Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'cloudy':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M14 35h21a8 8 0 0 0 1.6-15.84A11.5 11.5 0 0 0 14.3 17.5 9 9 0 0 0 14 35Z"
            fill="#CBD5E1"
            stroke="#94A3B8"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'fog':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M14 26h20a6.5 6.5 0 0 0 1.3-12.87A9.5 9.5 0 0 0 16.8 11.8 7.2 7.2 0 0 0 14 26Z"
            fill="#CBD5E1"
          />
          <g stroke="#94A3B8" strokeWidth="2.6" strokeLinecap="round">
            <line x1="10" y1="31.5" x2="36" y2="31.5" />
            <line x1="14" y1="37" x2="38" y2="37" />
          </g>
        </svg>
      );

    case 'drizzle':
    case 'rain':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M13.5 29h21.5a7.2 7.2 0 0 0 1.4-14.26A10.2 10.2 0 0 0 16.5 13.4 8 8 0 0 0 13.5 29Z"
            fill="#CBD5E1"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
          <g stroke="#3B82F6" strokeWidth="2.6" strokeLinecap="round">
            <line x1="17" y1="33.5" x2="15" y2="39.5" />
            <line x1="24" y1="33.5" x2="22" y2="41" />
            <line x1="31" y1="33.5" x2="29" y2="39.5" />
          </g>
        </svg>
      );

    case 'snow':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M13.5 28.5h21.5a7.2 7.2 0 0 0 1.4-14.26A10.2 10.2 0 0 0 16.5 12.9 8 8 0 0 0 13.5 28.5Z"
            fill="#E2E8F0"
            stroke="#94A3B8"
            strokeWidth="1.4"
          />
          <g fill="#60A5FA">
            <circle cx="17" cy="35" r="2.2" />
            <circle cx="24" cy="39" r="2.2" />
            <circle cx="31" cy="35" r="2.2" />
          </g>
        </svg>
      );

    case 'thunderstorm':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className={className}
        >
          <path
            d="M13.5 28h21.5a7.2 7.2 0 0 0 1.4-14.26A10.2 10.2 0 0 0 16.5 12.4 8 8 0 0 0 13.5 28Z"
            fill="#94A3B8"
            stroke="#64748B"
            strokeWidth="1.4"
          />
          <path
            d="M25.5 28.5 20.5 36h4.2l-1.7 6.5 7.5-9.2h-4.3l2-4.8h-2.7Z"
            fill="#F59E0B"
          />
        </svg>
      );
  }
}
