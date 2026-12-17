import { useEffect } from 'react';
import type { ThemeMode } from '../types/card';

export function useTheme(theme: ThemeMode) {
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const isDark = theme === 'dark' || (theme === 'auto' && media.matches);
      root.classList.toggle('dark', isDark);

      const color = isDark ? '#090d16' : '#f4f5f7';
      const metaTheme = document.querySelector('meta[name="theme-color"]:not([media])');
      if (metaTheme) {
        metaTheme.setAttribute('content', color);
      }
      // Remove media-scoped theme-color overrides when user explicitly picks light or dark
      document.querySelectorAll('meta[name="theme-color"][media]').forEach((el) => {
        el.setAttribute('content', theme === 'auto'
          ? (el.getAttribute('media')?.includes('dark') ? '#090d16' : '#f4f5f7')
          : color);
      });
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);
}
