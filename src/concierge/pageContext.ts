/**
 * Date (day precision, for prompt-cache hits) and timezone attached to every turn,
 * so questions like "what was on air yesterday?" can be grounded.
 */
export function pageContext(now: Date = new Date()): Record<string, string> {
  const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  return timezone ? { currentDateTime: date, userTimezone: timezone } : { currentDateTime: date };
}
