/**
 * The only roles a person may choose for themselves when they sign up.
 *
 * The signup form's `role` field and `user_metadata.role` both come from the
 * browser, so neither can be trusted. Before this guard, a signup posted with
 * `role=admin` was written into the `users` table as an admin by onboarding.
 * "admin" is granted only by an existing admin (Admin → Users).
 */
export type SelfServiceRole = "student" | "teacher";

export function selfServiceRole(raw: unknown): SelfServiceRole {
  return raw === "teacher" ? "teacher" : "student";
}
