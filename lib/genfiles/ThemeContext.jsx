import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext({ theme: 'auto', effectiveTheme: 'light', toggleTheme: () => {}, setTheme: () => {} });

const DARK_QUERY = '(prefers-color-scheme: dark)';

// Fallback for webviews without matchMedia: dark from 6 PM (18:00) through 6 AM (06:00).
function computeAutoTheme() {
  const hour = new Date().getHours();
  return (hour >= 18 || hour < 6) ? 'dark' : 'light';
}

// Auto follows the device setting, which is what Android's WebView reports.
function systemTheme() {
  if (typeof window === 'undefined') return 'light';
  if (!window.matchMedia) return computeAutoTheme();
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

function readStoredTheme() {
  if (typeof window === 'undefined') return 'auto';
  try {
    return localStorage.getItem('snoozely-theme') || 'auto';
  } catch (e) {
    return 'auto';
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStoredTheme);

  const [effectiveTheme, setEffectiveTheme] = useState(() => theme === 'auto' ? systemTheme() : theme);

  useEffect(() => {
    const apply = () => {
      const eff = theme === 'auto' ? systemTheme() : theme;
      setEffectiveTheme(eff);
      const root = document.documentElement;
      root.classList.toggle('dark', eff === 'dark');
      // An explicit Light choice opts out of the system-dark baseline in index.css.
      root.classList.toggle('theme-light', theme === 'light');
      try {
        localStorage.setItem('snoozely-theme', theme);
      } catch (e) {
        // Storage can be disabled inside a WebView; the theme still applies for the session.
      }
    };

    apply();

    if (theme !== 'auto' || typeof window === 'undefined') return;

    if (window.matchMedia) {
      // Follow the device live when it switches between light and dark.
      const media = window.matchMedia(DARK_QUERY);
      const onChange = () => apply();
      if (media.addEventListener) {
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
      }
      media.addListener(onChange);
      return () => media.removeListener(onChange);
    }

    // Re-check every minute so the fallback still flips at 6 AM / 6 PM.
    const interval = setInterval(apply, 60000);
    return () => clearInterval(interval);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return (
    <ThemeContext.Provider value={{ theme, effectiveTheme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
