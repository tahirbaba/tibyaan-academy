/**
 * The token Cloudflare Turnstile put in the form (see
 * src/components/auth/captcha.tsx), for Supabase's `captchaToken`.
 * Undefined when there is none, so nothing changes while captcha is off.
 */
export function captchaTokenFrom(formData: FormData): string | undefined {
  const token = formData.get("cf-turnstile-response");
  return typeof token === "string" && token ? token : undefined;
}
