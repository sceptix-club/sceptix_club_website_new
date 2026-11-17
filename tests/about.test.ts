import { describe, it, expect } from 'bun:test';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { aboutContent } from '../src/data/about';

describe('About Section Static Configuration', () => {
  it('defines core mission, vision, and community philosophy', () => {
    expect(aboutContent.title).toBeTruthy();
    expect(aboutContent.subtitle).toBeTruthy();
    expect(aboutContent.mission.length).toBeGreaterThan(20);
    expect(aboutContent.vision.length).toBeGreaterThan(20);
    expect(aboutContent.communityPhilosophy.length).toBeGreaterThan(20);
  });

  it('defines structured numerical impact stats', () => {
    expect(Array.isArray(aboutContent.stats)).toBe(true);
    expect(aboutContent.stats.length).toBe(4);

    for (const stat of aboutContent.stats) {
      expect(stat.value).toBeTruthy();
      expect(stat.label).toBeTruthy();
      expect(stat.description).toBeTruthy();
    }
  });

  it('contains expected milestone metrics', () => {
    const values = aboutContent.stats.map((s) => s.value);
    expect(values).toContain('250+');
    expect(values).toContain('35+');
    expect(values).toContain('20+');
    expect(values).toContain('4');
  });
});

describe('AboutSection Component Markup', () => {
  const componentSource = readFileSync(
    resolve(__dirname, '../src/components/AboutSection.astro'),
    'utf-8'
  );

  it('defines the #about anchor target with offset scroll margin', () => {
    expect(componentSource).toContain('id="about"');
    expect(componentSource).toContain('scroll-mt-20');
  });

  it('references static configuration from src/data/about', () => {
    expect(componentSource).toContain("import { aboutContent } from '../data/about'");
  });

  it('renders pillar headings and numerical statistics grid', () => {
    expect(componentSource).toContain('{missionTitle}');
    expect(componentSource).toContain('{visionTitle}');
    expect(componentSource).toContain('{communityPhilosophyTitle}');
    expect(componentSource).toContain('{stat.value}');
    expect(componentSource).toContain('{stat.label}');
  });
});
