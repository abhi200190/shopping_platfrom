export function BrandLogo({ variant = 'dark', size = 'md', showWordmark = true }) {
  const isLight = variant === 'light';
  const strokeColor = isLight ? '#ffffff' : '#111111';
  const accentColor = isLight ? '#d4b88c' : '#8c6d46';
  const markSize = size === 'sm' ? 28 : size === 'lg' ? 40 : 34;
  const textSize = size === 'sm' ? '1.15rem' : size === 'lg' ? '1.75rem' : '1.45rem';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: size === 'sm' ? '0.55rem' : '0.7rem',
        color: strokeColor,
      }}
    >
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Minimalist Luxury Atelier Crest */}
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          rx="1"
          stroke={strokeColor}
          strokeWidth="1.6"
        />
        <rect
          x="6.5"
          y="6.5"
          width="35"
          height="35"
          stroke={accentColor}
          strokeWidth="0.85"
          strokeOpacity="0.85"
        />
        {/* Stylised F + H Architectural Monogram */}
        <path
          d="M15 33V15H24.5M15 23.5H22.5"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="square"
        />
        <path
          d="M25.5 15V33M33 15V33M25.5 23.5H33"
          stroke={strokeColor}
          strokeWidth="2.1"
          strokeLinecap="square"
        />
        {/* Subtle Champagne Atelier Dot */}
        <circle cx="24" cy="10.2" r="1.3" fill={accentColor} />
      </svg>

      {showWordmark && (
        <span
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            lineHeight: 1,
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: textSize,
              fontWeight: 600,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
            }}
          >
            FASHIONHUB
          </span>
          <span
            style={{
              fontSize: '0.54rem',
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: accentColor,
              marginTop: '3px',
              fontWeight: 600,
            }}
          >
            ATELIER
          </span>
        </span>
      )}
    </span>
  );
}
