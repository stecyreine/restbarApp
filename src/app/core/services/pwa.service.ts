import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Service to manage PWA installation and dynamic theming
 */
@Injectable({
  providedIn: 'root',
})
export class PwaService {
  private readonly document = inject(DOCUMENT);

  private deferredPrompt = signal<BeforeInstallPromptEvent | null>(null);

  readonly canInstall = signal(false);
  readonly isInstalled = signal(false);

  constructor() {
    this.initInstallPrompt();
    this.checkIfInstalled();
  }

  /**
   * Listen for the beforeinstallprompt event
   */
  private initInstallPrompt(): void {
    if (typeof window === 'undefined') return;

    window.addEventListener('beforeinstallprompt', (event: Event) => {
      event.preventDefault();
      this.deferredPrompt.set(event as BeforeInstallPromptEvent);
      this.canInstall.set(true);
    });

    window.addEventListener('appinstalled', () => {
      this.deferredPrompt.set(null);
      this.canInstall.set(false);
      this.isInstalled.set(true);
    });
  }

  /**
   * Check if the app is running in standalone mode (installed)
   */
  private checkIfInstalled(): void {
    if (typeof window === 'undefined') return;

    const isStandalone = window.matchMedia(
      '(display-mode: standalone)',
    ).matches;
    const isIOSStandalone =
      'standalone' in window.navigator &&
      (window.navigator as { standalone?: boolean }).standalone === true;

    this.isInstalled.set(isStandalone || isIOSStandalone);
  }

  /**
   * Prompt the user to install the PWA
   */
  async promptInstall(): Promise<boolean> {
    const prompt = this.deferredPrompt();

    if (!prompt) {
      return false;
    }

    await prompt.prompt();
    const { outcome } = await prompt.userChoice;

    if (outcome === 'accepted') {
      this.deferredPrompt.set(null);
      this.canInstall.set(false);
      return true;
    }

    return false;
  }

  /**
   * Update the primary color CSS variable for dynamic restaurant branding
   */
  updatePrimaryColor(color: string): void {
    if (!color) return;

    const root = this.document.documentElement;
    root.style.setProperty('--color-primary', color);

    // Calculate light and dark variants
    root.style.setProperty(
      '--color-primary-light',
      this.lightenColor(color, 35),
    );
    root.style.setProperty('--color-primary-dark', this.darkenColor(color, 15));

    // Update theme-color meta tag
    this.updateThemeColorMeta(color);
  }

  /**
   * Update the theme-color meta tag for browser UI
   */
  private updateThemeColorMeta(color: string): void {
    let metaTheme = this.document.querySelector('meta[name="theme-color"]');

    if (!metaTheme) {
      metaTheme = this.document.createElement('meta');
      metaTheme.setAttribute('name', 'theme-color');
      this.document.head.appendChild(metaTheme);
    }

    metaTheme.setAttribute('content', color);
  }

  /**
   * Lighten a hex color by a percentage
   */
  private lightenColor(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const amount = Math.round(2.55 * percent);
    const r = Math.min(255, rgb.r + amount);
    const g = Math.min(255, rgb.g + amount);
    const b = Math.min(255, rgb.b + amount);

    return this.rgbToHex(r, g, b);
  }

  /**
   * Darken a hex color by a percentage
   */
  private darkenColor(hex: string, percent: number): string {
    const rgb = this.hexToRgb(hex);
    if (!rgb) return hex;

    const amount = Math.round(2.55 * percent);
    const r = Math.max(0, rgb.r - amount);
    const g = Math.max(0, rgb.g - amount);
    const b = Math.max(0, rgb.b - amount);

    return this.rgbToHex(r, g, b);
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }

  private rgbToHex(r: number, g: number, b: number): string {
    return (
      '#' +
      [r, g, b]
        .map((x) => {
          const hex = x.toString(16);
          return hex.length === 1 ? '0' + hex : hex;
        })
        .join('')
    );
  }
}
