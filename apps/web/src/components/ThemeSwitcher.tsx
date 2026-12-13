import { de } from '../i18n/de';
import { cn } from '../lib/cn';
import { THEME_IDS, useTheme } from '../state/theme';
import type { ThemeId } from '../state/theme';

export interface ThemeSwitcherProps {
  compact?: boolean;
  className?: string;
}

const LABELS: Record<ThemeId, { full: string; short: string; icon: string }> = {
  default: { full: de.theme.default, short: de.theme.defaultShort, icon: '◆' },
  'christmas-dark': {
    full: de.theme.christmasDark,
    short: de.theme.christmasDarkShort,
    icon: '🎄',
  },
  'christmas-light': {
    full: de.theme.christmasLight,
    short: de.theme.christmasLightShort,
    icon: '❄️',
  },
};

export function ThemeSwitcher({ compact = false, className }: ThemeSwitcherProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label={de.theme.groupLabel}
      className={cn(
        'inline-flex flex-wrap items-center gap-1 rounded-btn border border-border bg-surface p-1',
        className,
      )}
    >
      {THEME_IDS.map((id) => {
        const active = theme === id;
        const label = compact ? LABELS[id].short : LABELS[id].full;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-[10px] font-semibold transition-colors',
              compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm',
              active
                ? 'bg-cat-1 text-on-cat'
                : 'text-text-muted hover:bg-surface-hi hover:text-text',
            )}
          >
            <span aria-hidden="true">{LABELS[id].icon}</span>
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
