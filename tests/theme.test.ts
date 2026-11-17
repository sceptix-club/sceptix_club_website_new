import { describe, it, expect, beforeEach, beforeAll } from 'bun:test';

// Setup browser globals mock for test environment
let mockStore: Record<string, string> = {};
const mockClassList = new Set<string>();

const mockLocalStorage = {
  getItem: (key: string) => mockStore[key] ?? null,
  setItem: (key: string, value: string) => { mockStore[key] = String(value); },
  removeItem: (key: string) => { delete mockStore[key]; },
  clear: () => { mockStore = {}; },
};

const mockDoc = {
  documentElement: {
    classList: {
      add: (cls: string) => mockClassList.add(cls),
      remove: (cls: string) => mockClassList.delete(cls),
      contains: (cls: string) => mockClassList.has(cls),
    },
    className: '',
  },
};

const listeners: Record<string, Array<(e: any) => void>> = {};
const mockWin = {
  matchMedia: (_query: string) => ({ matches: false }),
  addEventListener: (event: string, fn: (e: any) => void) => {
    if (!listeners[event]) listeners[event] = [];
    listeners[event].push(fn);
  },
  removeEventListener: (event: string, fn: (e: any) => void) => {
    if (!listeners[event]) return;
    listeners[event] = listeners[event].filter((l) => l !== fn);
  },
  dispatchEvent: (event: CustomEvent) => {
    const handlers = listeners[event.type] || [];
    handlers.forEach((h) => h(event));
    return true;
  },
};

beforeAll(() => {
  // @ts-ignore
  globalThis.localStorage = mockLocalStorage;
  // @ts-ignore
  globalThis.document = mockDoc;
  // @ts-ignore
  globalThis.window = mockWin;
});

import { getTheme, setTheme, toggleTheme } from '../src/lib/theme';

describe('theme switcher', () => {
  beforeEach(() => {
    mockLocalStorage.clear();
    mockClassList.clear();
  });

  it('defaults to light when localStorage is empty and system does not prefer dark', () => {
    expect(getTheme()).toBe('light');
  });

  it('reads stored dark theme from localStorage', () => {
    mockLocalStorage.setItem('theme', 'dark');
    expect(getTheme()).toBe('dark');
  });

  it('reads stored light theme from localStorage', () => {
    mockLocalStorage.setItem('theme', 'light');
    expect(getTheme()).toBe('light');
  });

  it('setTheme("dark") adds .dark class and updates localStorage', () => {
    setTheme('dark');
    expect(mockDoc.documentElement.classList.contains('dark')).toBe(true);
    expect(mockLocalStorage.getItem('theme')).toBe('dark');
  });

  it('setTheme("light") removes .dark class and updates localStorage', () => {
    mockDoc.documentElement.classList.add('dark');
    setTheme('light');
    expect(mockDoc.documentElement.classList.contains('dark')).toBe(false);
    expect(mockLocalStorage.getItem('theme')).toBe('light');
  });

  it('toggleTheme switches between dark and light', () => {
    setTheme('light');
    const t1 = toggleTheme();
    expect(t1).toBe('dark');
    expect(mockDoc.documentElement.classList.contains('dark')).toBe(true);

    const t2 = toggleTheme();
    expect(t2).toBe('light');
    expect(mockDoc.documentElement.classList.contains('dark')).toBe(false);
  });

  it('dispatches a theme-change custom event on setTheme', () => {
    let eventFired = false;
    let detailTheme = '';

    const handler = (e: any) => {
      eventFired = true;
      detailTheme = e.detail.theme;
    };

    mockWin.addEventListener('theme-change', handler);
    setTheme('dark');
    mockWin.removeEventListener('theme-change', handler);

    expect(eventFired).toBe(true);
    expect(detailTheme).toBe('dark');
  });
});
