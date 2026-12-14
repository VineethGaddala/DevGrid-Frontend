import { describe, expect, it } from 'vitest';
import indexHtml from '../index.html?raw';
import manifest from '../public/manifest.json';
import swSource from '../public/sw.js?raw';

describe('PWA manifest and assets', () => {
  it('links manifest.json and Apple touch icon in index.html', () => {
    expect(indexHtml).toContain('<link rel="manifest" href="/manifest.json" />');
    expect(indexHtml).toContain('<link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />');
    expect(indexHtml).toContain('<meta name="apple-mobile-web-app-capable" content="yes" />');
  });

  it('provides a valid installable manifest with required PNG icon sizes', () => {
    expect(manifest.name).toBe('DevGrid');
    expect(manifest.short_name).toBe('DevGrid');
    expect(manifest.start_url).toBe('/');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const sizes = manifest.icons.map((icon) => icon.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  it('keeps push notification listeners alongside navigation shell handling in sw.js', () => {
    expect(swSource).toContain("addEventListener('fetch'");
    expect(swSource).toContain("addEventListener('push'");
    expect(swSource).toContain("addEventListener('notificationclick'");
  });
});
