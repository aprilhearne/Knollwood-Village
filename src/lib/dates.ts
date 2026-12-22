const TZ = 'America/Chicago';

/** An event has a clock time unless it was entered as a bare date (midnight UTC with no end time). */
export function hasTime(start: Date, end?: Date): boolean {
  return Boolean(end) || start.getUTCHours() !== 0 || start.getUTCMinutes() !== 0;
}
export const timeOf = (d: Date) => d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: TZ });
/** Bare dates are stored at midnight UTC, so format those in UTC to keep the intended day. */
export const dayOf = (d: Date, withYear = false, end?: Date) =>
  d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: hasTime(d, end) ? TZ : 'UTC' });
/** "Thursday, January 21, 6:00 PM to 8:00 PM" or just the day for a bare date. */
export function when(start: Date, end?: Date, withYear = false): string {
  let s = dayOf(start, withYear, end);
  if (hasTime(start, end)) s += ', ' + timeOf(start);
  if (end) s += ' to ' + timeOf(end);
  return s;
}
