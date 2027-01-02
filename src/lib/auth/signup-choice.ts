/**
 * The course and plan of the button somebody pressed before signing up. They
 * travel in the address, then in the account's metadata, and are filled in
 * already when the student gets to choose them. Only ever a suggestion.
 */
const COURSES = ["nazra", "hifz", "arabic", "aalim"] as const;
const PLANS = ["human_ai", "pure_ai"] as const;

export type Course = (typeof COURSES)[number];
export type Plan = (typeof PLANS)[number];

export const chosenCourse = (raw: unknown): Course | null => COURSES.find((c) => c === raw) ?? null;
export const chosenPlan = (raw: unknown): Plan | null => PLANS.find((p) => p === raw) ?? null;
