'use client';
import { useEffect, useSyncExternalStore } from 'react';
import { Icon } from '@/components/ui/Icon';

const themeEvent = 'claaps:theme';
const subscribe = (notify: () => void) => {
  window.addEventListener(themeEvent, notify);
  return () => window.removeEventListener(themeEvent, notify);
};
const isDark = () => document.documentElement.dataset.theme === 'dark';

function toggle() {
  const choice = isDark() ? 'light' : 'dark';
  document.documentElement.dataset.theme = choice;
  try {
    localStorage.setItem('claaps-theme', choice);
  } catch {
    /* Still usable with storage disabled. */
  }
  window.dispatchEvent(new Event(themeEvent));
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#252A2B' : '#D5DED6');
  }, [dark]);
  return (
    <button
      type="button"
      className="theme-toggle inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-steel-900 hover:bg-steel-50"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggle}
    >
      <Icon name="moon" size={20} className="moon" />
      <Icon name="sun" size={21} className="sun" />
    </button>
  );
}
