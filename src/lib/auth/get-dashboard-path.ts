import { getUserById } from "@/lib/db/queries";

/** The dashboard for a role (the role must come from the users table). */
export function dashboardFor(role: string | null | undefined, locale: string): string {
  if (role === "admin") return `/${locale}/admin/dashboard`;
  if (role === "teacher") return `/${locale}/teacher/dashboard`;
  return `/${locale}/student/dashboard`;
}

/**
 * Returns the correct dashboard path based on the user's role in the DB.
 * Falls back to user_metadata role, then student dashboard.
 */
export async function getDashboardPath(
  userId: string,
  locale: string,
  metadataRole?: string
): Promise<string> {
  try {
    const dbUser = await getUserById(userId);
    const role = dbUser?.role ?? metadataRole ?? "student";

    switch (role) {
      case "admin":
        return `/${locale}/admin/dashboard`;
      case "teacher":
        return `/${locale}/teacher/dashboard`;
      default:
        return `/${locale}/student/dashboard`;
    }
  } catch (error) {
    console.error("getDashboardPath error:", error);
    // Fallback to metadata role if DB fails
    if (metadataRole === "admin") return `/${locale}/admin/dashboard`;
    if (metadataRole === "teacher") return `/${locale}/teacher/dashboard`;
    return `/${locale}/student/dashboard`;
  }
}
