import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';

export const isNativePlatform = () => Capacitor.isNativePlatform();

/**
 * Opens external e-commerce / web links cleanly via Chrome Custom Tabs on Android,
 * falling back to standard anchor navigation on desktop web.
 */
export async function openExternalUrl(event, url) {
  if (!url || !isNativePlatform()) return;
  if (event && typeof event.preventDefault === 'function') {
    event.preventDefault();
  }
  try {
    await Browser.open({ url });
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}
