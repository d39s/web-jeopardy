import { CATEGORY_COLORS } from '@jeopardy/game-core';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ChristmasAtmosphere } from './ChristmasAtmosphere';
import { ThemeSwitcher } from './ThemeSwitcher';
import { themeCategoryColor, themeCategoryColorAt } from '../lib/categoryColor';
import { defaultThemeForDate, loadTheme, ThemeProvider } from '../state/theme';

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute('data-theme');
});

describe('ThemeSwitcher', () => {
  it('schaltet zwischen Standard, Weihnachten Dunkel und Weihnachten Hell um', async () => {
    render(
      <ThemeProvider initialTheme="default">
        <ThemeSwitcher />
      </ThemeProvider>,
    );

    const standard = screen.getByRole('button', { name: 'Standard' });
    const dark = screen.getByRole('button', { name: 'Weihnachten Dunkel' });
    const light = screen.getByRole('button', { name: 'Weihnachten Hell' });

    expect(standard).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();

    await userEvent.click(dark);
    expect(dark).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('christmas-dark');
    expect(localStorage.getItem('jeopardy:v1:theme')).toBe('christmas-dark');

    await userEvent.click(light);
    expect(light).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBe('christmas-light');
    expect(localStorage.getItem('jeopardy:v1:theme')).toBe('christmas-light');

    await userEvent.click(standard);
    expect(standard).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });

  it('stellt gespeichertes Theme beim Laden wieder her', () => {
    localStorage.setItem('jeopardy:v1:theme', 'christmas-dark');

    render(
      <ThemeProvider>
        <ThemeSwitcher />
      </ThemeProvider>,
    );

    expect(screen.getByRole('button', { name: 'Weihnachten Dunkel' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(document.documentElement.getAttribute('data-theme')).toBe('christmas-dark');
  });

  it('zeigt schneeflocken und lichterkette nur in den weihnachtsthemes', async () => {
    render(
      <ThemeProvider initialTheme="default">
        <ChristmasAtmosphere />
        <ThemeSwitcher />
      </ThemeProvider>,
    );

    expect(screen.queryByTestId('christmas-atmosphere')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Weihnachten Dunkel' }));
    const darkAtmosphere = screen.getByTestId('christmas-atmosphere');
    expect(darkAtmosphere).toHaveAttribute('aria-hidden', 'true');
    expect(darkAtmosphere.querySelectorAll('.xmas-snowflake').length).toBeGreaterThan(0);

    await userEvent.click(screen.getByRole('button', { name: 'Weihnachten Hell' }));
    expect(screen.getByTestId('christmas-atmosphere')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Standard' }));
    expect(screen.queryByTestId('christmas-atmosphere')).not.toBeInTheDocument();
  });
});

describe('defaultThemeForDate', () => {
  it('nutzt im Dezember bis einschließlich 31.12. Weihnachten Hell als Standard', () => {
    expect(defaultThemeForDate(new Date(2026, 11, 1))).toBe('christmas-light');
    expect(defaultThemeForDate(new Date(2026, 11, 13))).toBe('christmas-light');
    expect(defaultThemeForDate(new Date(2026, 11, 31, 23, 59, 59))).toBe('christmas-light');
    expect(loadTheme(localStorage, new Date(2026, 11, 24))).toBe('christmas-light');
  });

  it('fällt ab dem 1. Januar wieder auf das Standardtheme zurück', () => {
    expect(defaultThemeForDate(new Date(2027, 0, 1, 0, 0, 0))).toBe('default');
    expect(defaultThemeForDate(new Date(2026, 6, 15))).toBe('default');
    expect(loadTheme(localStorage, new Date(2027, 0, 1))).toBe('default');
  });

  it('bevorzugt eine manuell gespeicherte Auswahl gegenüber dem Datums-Standard', () => {
    localStorage.setItem('jeopardy:v1:theme', 'default');
    expect(loadTheme(localStorage, new Date(2026, 11, 24))).toBe('default');
  });
});

describe('themeCategoryColor', () => {
  it('ordnet jede Kategoriefarbe dem passenden CSS-Token zu', () => {
    expect(themeCategoryColor(CATEGORY_COLORS[0])).toBe('var(--color-cat-1)');
    expect(themeCategoryColor(CATEGORY_COLORS[4])).toBe('var(--color-cat-5)');
    expect(themeCategoryColorAt(0)).toBe('var(--color-cat-1)');
    expect(themeCategoryColorAt(5)).toBe('var(--color-cat-1)');
    expect(themeCategoryColorAt(-1)).toBe('var(--color-cat-5)');
  });
});
