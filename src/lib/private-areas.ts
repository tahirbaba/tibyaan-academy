/**
 * The signed-in areas. What happens there is the academy's own work and a
 * student's lessons: no advertising tool sees it, no visitor count includes it
 * and nobody is offered a trial.
 */
const AREAS = ["student", "teacher", "admin"];

/** For a path without its language, as usePathname() from @/i18n/navigation gives it. */
export function isPrivatePath(pathname: string): boolean {
  return AREAS.includes(pathname.split("/")[1]);
}

/** The same for a full path such as /en/admin/users. Understood by JavaScript and by Google Analytics. */
export const PRIVATE_PATH_PATTERN = `^/[a-z][a-z]/(${AREAS.join("|")})(/|$)`;
