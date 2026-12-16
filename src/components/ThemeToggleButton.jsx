import React from 'react';
import { useNavisafe } from '../context/NavisafeContext.jsx';
import { MaterialIcon } from './MaterialIcon.jsx';

export const ThemeToggleButton = ({ className = '' }) => {
  const { theme, toggleTheme } = useNavisafe();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`w-10 h-10 rounded-md bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center shrink-0 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${className}`}
    >
      <MaterialIcon name={isDark ? 'light_mode' : 'dark_mode'} className="text-[20px]" />
    </button>
  );
};
