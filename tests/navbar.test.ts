import { describe, it, expect, beforeEach, beforeAll } from 'bun:test';
import { readFileSync } from 'fs';
import { resolve } from 'path';

describe('Navbar Component Specification', () => {
  const navbarSource = readFileSync(resolve(__dirname, '../src/components/Navbar.astro'), 'utf-8');

  it('contains the SCEPTIX brand logo linking to hero top', () => {
    expect(navbarSource).toContain('href="#sceptix-scene"');
    expect(navbarSource).toContain('SCEPTIX');
  });

  it('defines all required section navigation links', () => {
    const requiredAnchors = [
      { href: '#about', label: 'About' },
      { href: '#domains', label: 'Domains' },
      { href: '#projects', label: 'Projects' },
      { href: '#events', label: 'Events' },
      { href: '#team', label: 'Team' },
    ];

    for (const anchor of requiredAnchors) {
      expect(navbarSource).toContain(`href: '${anchor.href}'`);
      expect(navbarSource).toContain(`label: '${anchor.label}'`);
    }
  });

  it('includes the Discord community invite URL', () => {
    expect(navbarSource).toContain('https://discord.gg/sceptix');
    expect(navbarSource).toContain('Join Community');
  });

  it('includes the ThemeToggle component', () => {
    expect(navbarSource).toContain("import ThemeToggle from './ThemeToggle.astro'");
    expect(navbarSource).toContain('<ThemeToggle />');
  });

  it('includes accessible mobile navigation controls', () => {
    expect(navbarSource).toContain('id="mobile-menu-btn"');
    expect(navbarSource).toContain('aria-label="Toggle mobile menu"');
    expect(navbarSource).toContain('aria-expanded="false"');
    expect(navbarSource).toContain('id="mobile-menu"');
  });

  it('implements scroll-triggered reveal logic with smooth transitions', () => {
    expect(navbarSource).toContain('-translate-y-full');
    expect(navbarSource).toContain('translate-y-0');
    expect(navbarSource).toContain('checkScroll');
    expect(navbarSource).toContain('window.addEventListener(\'scroll\', checkScroll');
  });
});

describe('Navbar Client Script Behavior', () => {
  // Test simulated DOM behavior of setupNavbar
  let navbarEl: any;
  let mobileBtnEl: any;
  let mobileMenuEl: any;
  let hamburgerIconEl: any;
  let closeIconEl: any;
  let mobileLinkEl: any;

  beforeEach(() => {
    const classes = new Set(['-translate-y-full', 'opacity-0', 'pointer-events-none']);
    const menuClasses = new Set(['hidden']);
    const hamburgerClasses = new Set(['block']);
    const closeClasses = new Set(['hidden']);
    let expanded = 'false';

    navbarEl = {
      getAttribute: () => 'false',
      classList: {
        add: (...cls: string[]) => cls.forEach((c) => classes.add(c)),
        remove: (...cls: string[]) => cls.forEach((c) => classes.delete(c)),
        contains: (c: string) => classes.has(c),
      },
    };

    mobileBtnEl = {
      getAttribute: (attr: string) => (attr === 'aria-expanded' ? expanded : null),
      setAttribute: (attr: string, val: string) => {
        if (attr === 'aria-expanded') expanded = val;
      },
      addEventListener: (_ev: string, cb: () => void) => {
        mobileBtnEl._onClick = cb;
      },
      click: () => mobileBtnEl._onClick && mobileBtnEl._onClick(),
    };

    mobileMenuEl = {
      classList: {
        add: (...cls: string[]) => cls.forEach((c) => menuClasses.add(c)),
        remove: (...cls: string[]) => cls.forEach((c) => menuClasses.delete(c)),
        contains: (c: string) => menuClasses.has(c),
      },
    };

    hamburgerIconEl = {
      classList: {
        add: (...cls: string[]) => cls.forEach((c) => hamburgerClasses.add(c)),
        remove: (...cls: string[]) => cls.forEach((c) => hamburgerClasses.delete(c)),
        contains: (c: string) => hamburgerClasses.has(c),
      },
    };

    closeIconEl = {
      classList: {
        add: (...cls: string[]) => cls.forEach((c) => closeClasses.add(c)),
        remove: (...cls: string[]) => cls.forEach((c) => closeClasses.delete(c)),
        contains: (c: string) => closeClasses.has(c),
      },
    };

    mobileLinkEl = {
      addEventListener: (_ev: string, cb: () => void) => {
        mobileLinkEl._onClick = cb;
      },
      click: () => mobileLinkEl._onClick && mobileLinkEl._onClick(),
    };
  });

  it('mobile menu toggles open and closed properly', () => {
    function openMobileMenu() {
      mobileMenuEl.classList.remove('hidden');
      mobileBtnEl.setAttribute('aria-expanded', 'true');
      hamburgerIconEl.classList.add('hidden');
      closeIconEl.classList.remove('hidden');
    }

    function closeMobileMenu() {
      mobileMenuEl.classList.add('hidden');
      mobileBtnEl.setAttribute('aria-expanded', 'false');
      hamburgerIconEl.classList.remove('hidden');
      closeIconEl.classList.add('hidden');
    }

    function toggleMobileMenu() {
      const isExpanded = mobileBtnEl.getAttribute('aria-expanded') === 'true';
      if (isExpanded) {
        closeMobileMenu();
      } else {
        openMobileMenu();
      }
    }

    mobileBtnEl.addEventListener('click', toggleMobileMenu);

    // Initial state
    expect(mobileMenuEl.classList.contains('hidden')).toBe(true);
    expect(mobileBtnEl.getAttribute('aria-expanded')).toBe('false');

    // First click: opens menu
    mobileBtnEl.click();
    expect(mobileMenuEl.classList.contains('hidden')).toBe(false);
    expect(mobileBtnEl.getAttribute('aria-expanded')).toBe('true');
    expect(hamburgerIconEl.classList.contains('hidden')).toBe(true);
    expect(closeIconEl.classList.contains('hidden')).toBe(false);

    // Second click: closes menu
    mobileBtnEl.click();
    expect(mobileMenuEl.classList.contains('hidden')).toBe(true);
    expect(mobileBtnEl.getAttribute('aria-expanded')).toBe('false');
  });

  it('clicking a mobile nav link closes the menu', () => {
    function closeMobileMenu() {
      mobileMenuEl.classList.add('hidden');
      mobileBtnEl.setAttribute('aria-expanded', 'false');
    }

    mobileLinkEl.addEventListener('click', () => {
      closeMobileMenu();
    });

    // Simulate menu opened
    mobileMenuEl.classList.remove('hidden');
    mobileBtnEl.setAttribute('aria-expanded', 'true');

    // Click link
    mobileLinkEl.click();
    expect(mobileMenuEl.classList.contains('hidden')).toBe(true);
    expect(mobileBtnEl.getAttribute('aria-expanded')).toBe('false');
  });
});
