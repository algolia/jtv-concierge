import { describe, expect, it } from 'vitest';
import { pageContext } from '../../src/concierge/pageContext';

describe('pageContext', () => {
  it('sends the local date at day precision and the timezone', () => {
    const context = pageContext(new Date(2026, 0, 5, 23, 59));
    expect(context.currentDateTime).toBe('2026-01-05');
    expect(context.userTimezone).toBe(Intl.DateTimeFormat().resolvedOptions().timeZone);
  });
});
