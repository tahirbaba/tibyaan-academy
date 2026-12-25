# Supabase auth email templates

Links point at **tibyaanacademy.com** (`/api/auth/callback` with `token_hash`),
not at `*.supabase.co`. A supabase.co link in mail sent from our domain is
what Gmail flagged as "might be dangerous".

| Supabase template | File | Subject |
|---|---|---|
| Reset Password | `reset-password.html` | Reset your Tibyaan Academy password |
| Confirm signup | `confirm-signup.html` | Confirm your email — Tibyaan Academy |

**Order matters.** Only paste these AFTER the callback that accepts
`token_hash` (commit "Auth callback: accept token_hash…") is live in
production. Before that, the links would land on a callback that ignores them.

`{{ .SiteURL }}` must be `https://tibyaanacademy.com` (Authentication > URL
Configuration > Site URL).
