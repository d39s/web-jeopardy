import type { CSSProperties } from 'react';
import { useTheme } from '../state/theme';

interface SnowflakeSpec {
  id: number;
  glyph: string;
  left: string;
  size: string;
  duration: string;
  delay: string;
  drift: string;
  opacity: number;
  tone: 'snow' | 'gold';
}

const GLYPHS = ['❄', '❅', '❆', '✦', '•'] as const;

/**
 * Deterministische Schneeflocken-Verteilung über drei Tiefenebenen – kein
 * Math.random() beim Rendern, damit Tests und Re-Renders stabil bleiben.
 */
const SNOWFLAKES: SnowflakeSpec[] = Array.from({ length: 30 }, (_, index) => {
  const layer = index % 3; // 0 = fern, 1 = mittel, 2 = nah
  const left = ((index * 37 + 7) % 96) + 2;
  const sizePx = layer === 0 ? 10 : layer === 1 ? 15 : 21;
  const durationSec =
    layer === 0 ? 15 + (index % 5) : layer === 1 ? 10 + (index % 4) : 7 + (index % 3);
  const delaySec = -((index * 1.37) % durationSec);
  const driftPx = (index % 2 === 0 ? 1 : -1) * (14 + (index % 5) * 7);
  const opacity = layer === 0 ? 0.45 : layer === 1 ? 0.68 : 0.88;
  const glyph = GLYPHS[index % GLYPHS.length] ?? '❄';
  const tone: 'snow' | 'gold' = index % 6 === 0 ? 'gold' : 'snow';

  return {
    id: index,
    glyph,
    left: `${left}%`,
    size: `${sizePx}px`,
    duration: `${durationSec}s`,
    delay: `${delaySec.toFixed(2)}s`,
    drift: `${driftPx}px`,
    opacity,
    tone,
  };
});

const BULB_COLORS = [
  'var(--color-cat-1)',
  'var(--color-cat-2)',
  'var(--color-cat-3)',
  'var(--color-cat-4)',
  'var(--color-cat-5)',
] as const;

const FAIRY_LIGHTS = Array.from({ length: 16 }, (_, index) => {
  const x = 32 + index * 62;
  const y = 10 + Math.sin((index / 15) * Math.PI * 3) * 4;
  return {
    id: index,
    x,
    y,
    color: BULB_COLORS[index % BULB_COLORS.length],
    delay: `${((index % 5) * 0.45).toFixed(2)}s`,
  };
});

/**
 * Dekorative Weihnachtsatmosphäre (Lichterkette + fallende Schneeflocken).
 * Rein visuell (`aria-hidden`, `pointer-events-none`) und ausschließlich in den
 * beiden Weihnachtsthemes aktiv.
 */
export function ChristmasAtmosphere() {
  const { theme } = useTheme();
  if (theme !== 'christmas-dark' && theme !== 'christmas-light') return null;

  return (
    <div
      aria-hidden="true"
      data-testid="christmas-atmosphere"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {/* Verspielte Lichterkette am oberen Bildschirmrand */}
      <svg
        viewBox="0 0 1000 32"
        preserveAspectRatio="none"
        className="absolute top-0 left-0 h-6 w-full opacity-90"
      >
        <path
          d="M 0 6 Q 125 20 250 8 T 500 10 T 750 8 T 1000 10"
          fill="none"
          stroke="var(--color-border)"
          strokeWidth="2"
        />
        {FAIRY_LIGHTS.map((bulb) => (
          <g
            key={bulb.id}
            className="xmas-bulb"
            style={{ '--bulb-delay': bulb.delay } as CSSProperties}
          >
            <circle cx={bulb.x} cy={bulb.y + 4} r="5.5" fill={bulb.color} opacity="0.28" />
            <ellipse cx={bulb.x} cy={bulb.y + 4} rx="3.2" ry="4.4" fill={bulb.color} />
            <rect
              x={bulb.x - 1.8}
              y={bulb.y - 1.5}
              width="3.6"
              height="2.5"
              rx="1"
              fill="var(--color-border)"
            />
          </g>
        ))}
      </svg>

      {/* Fallende Schneeflocken in drei Tiefenebenen */}
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="xmas-snowflake"
          data-tone={flake.tone}
          style={
            {
              left: flake.left,
              fontSize: flake.size,
              opacity: flake.opacity,
              '--snow-duration': flake.duration,
              '--snow-delay': flake.delay,
              '--snow-drift': flake.drift,
            } as CSSProperties
          }
        >
          {flake.glyph}
        </span>
      ))}
    </div>
  );
}
