/**
 * The day and time a family asks for on the free trial form.
 *
 * It is saved as the last line of the enquiry's message, not in columns of its
 * own, so it needed no migration. This file is the only one that writes that
 * line and the only one that reads it. Safe for the browser.
 */
export interface TrialTime {
  at: Date;
  /** The family's own time zone, such as "Europe/London". */
  zone: string;
}

const ACADEMY_ZONE = "Asia/Karachi";
const CLASS_MINUTES = 30;
const HOUR = 60 * 60 * 1000;

/** We promise an answer within 24 hours, so nothing earlier can be asked for. */
export const NOTICE_MS = 24 * HOUR;
export const DAYS_OFFERED = 8;

/** What the browser sent, or null when it is not a time we offer. */
export function checkTrialTime(at: unknown, zone: unknown, now = Date.now()): TrialTime | null {
  if (typeof at !== "string" || typeof zone !== "string") return null;
  const time = new Date(at);
  const ahead = time.getTime() - now;
  // Hours to spare: the page may have been open for a while.
  if (!(ahead > NOTICE_MS - 6 * HOUR && ahead < (DAYS_OFFERED + 2) * 24 * HOUR)) return null;
  return isZone(zone) ? { at: time, zone } : null;
}

function isZone(zone: string): boolean {
  if (!/^[\w+\-/]{1,64}$/.test(zone)) return false;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
    return true;
  } catch {
    return false;
  }
}

const LINE = /(?:^|\n)Trial time: (\d{4}-\d\d-\d\dT[\d:.]+Z) \(([\w+\-/]+)\)$/;

export function withTrialTime(message: string | null, trial: TrialTime | null): string | null {
  if (!trial) return message;
  return `${message ? `${message}\n` : ""}Trial time: ${trial.at.toISOString()} (${trial.zone})`;
}

/** The message as the family wrote it, and the time they asked for. */
export function readTrialTime(message: string | null): { message: string | null; trial: TrialTime | null } {
  const found = message?.match(LINE);
  if (!message || !found || !isZone(found[2])) return { message, trial: null };
  return {
    message: message.slice(0, found.index) || null,
    trial: { at: new Date(found[1]), zone: found[2] },
  };
}

/** "Sat 2 Jan, 22:00 in Pakistan (17:00 in Europe/London)", for the academy. */
export function trialTimeForAcademy({ at, zone }: TrialTime): string {
  const say = (timeZone: string) =>
    new Intl.DateTimeFormat("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone,
    }).format(at);
  const here = `${say(ACADEMY_ZONE)} in Pakistan`;
  return zone === ACADEMY_ZONE ? here : `${here} (${say(zone)} in ${zone.replace(/_/g, " ")})`;
}

/** Opens Google Calendar with the class filled in. The person presses Save. */
export function googleCalendarLink(event: { title: string; details: string; at: Date; guest?: string }): string {
  const stamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, "");
  const start = event.at.getTime();
  const query = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${stamp(start)}/${stamp(start + CLASS_MINUTES * 60 * 1000)}`,
    details: event.details,
    ...(event.guest ? { add: event.guest } : {}),
  });
  return `https://calendar.google.com/calendar/render?${query}`;
}
