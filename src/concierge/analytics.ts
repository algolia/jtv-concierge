declare global {
  interface Window {
    gtag?: (
      command: 'event',
      eventName: 'concierge_open' | 'concierge_close',
      parameters: { widget_name: string },
    ) => void;
  }
}

/**
 * Sends `concierge_open` / `concierge_close` through the host page's own `gtag`,
 * if it has one, so events land in the host's configured property.
 * Fixed UI events only; never shopper messages or preference data.
 */
export function trackConciergeVisibility(open: boolean): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', open ? 'concierge_open' : 'concierge_close', {
      widget_name: 'jtv_concierge',
    });
  } catch {
    // Analytics failures must not interrupt the panel.
    if (import.meta.env?.DEV)
      console.warn('jtv_analytics_event_failed', {
        event: open ? 'concierge_open' : 'concierge_close',
      });
  }
}
