"use client";

import { startTransition, useState, useRef } from "react";
import { PasswordStrength } from "@/components/auth/password-strength";
import { Captcha } from "@/components/auth/captcha";
import { useTranslations } from "next-intl";
import { unstable_rethrow, useParams, useSearchParams } from "next/navigation";
import { Camera } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { EmailNote, WhatsAppInput, WhatsAppNote } from "@/components/shared/contact-fields";
import { chosenCourse, chosenPlan } from "@/lib/auth/signup-choice";
import { selfServiceRole } from "@/lib/auth/signup-role";
import type { ContactProblems } from "@/lib/enquiries/contact";
import { signupWithEmail } from "./actions";
import { flag, SIGNUP_COUNTRIES } from "./countries";
import { loginWithGoogle } from "../login/actions";

const languages = [
  { value: "ur", label: "اردو" },
  { value: "ar", label: "العربية" },
  { value: "en", label: "English" },
  { value: "fr", label: "Français" },
  { value: "id", label: "Bahasa Indonesia" },
];

// 16px on phones: iOS zooms the page into any smaller input.
const PHONE_FIELD =
  "h-12 rounded-lg border bg-background px-3 text-base outline-none focus:ring-2 focus:ring-primary/20 sm:text-sm";

export default function SignupPage() {
  const t = useTranslations("auth");
  const tc = useTranslations("common");
  const te = useTranslations("enrollmentForm");
  const to = useTranslations("onboarding");
  const params = useParams();
  const locale = params.locale as string;
  // What the button that led here said: /signup?course=hifz&plan=human_ai
  const search = useSearchParams();
  const course = chosenCourse(search.get("course"));
  const plan = chosenPlan(search.get("plan"));
  const role = selfServiceRole(search.get("role"));
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [password, setPassword] = useState("");
  // A captcha token is single-use: a failed attempt re-mounts the widget.
  const [captchaKey, setCaptchaKey] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string>(role);
  const [email, setEmailValue] = useState("");
  const [country, setCountry] = useState(SIGNUP_COUNTRIES[0]);
  const [whatsapp, setWhatsapp] = useState("");
  const [problems, setProblems] = useState<ContactProblems>({});
  const emailRef = useRef<HTMLInputElement>(null);
  const whatsappRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  function setEmail(value: string) {
    setEmailValue(value);
    setProblems({ ...problems, email: undefined });
  }

  // onSubmit, not action: React empties the form after an action, so somebody
  // with one mistake in it had to type everything again.
  function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!termsAccepted || loading) return;
    const formData = new FormData(event.currentTarget);
    formData.append("locale", locale);
    setLoading(true);
    setError(null);
    startTransition(async () => {
      let result: Awaited<ReturnType<typeof signupWithEmail>>;
      try {
        result = await signupWithEmail(formData);
      } catch (failure) {
        // A redirect arrives as an error too, and that one is the good ending.
        unstable_rethrow(failure);
        console.error("[signup] could not be sent", failure);
        result = { error: te("submitFailed") };
      }
      if (!result) return;
      if ("problems" in result) {
        setProblems(result.problems);
        (result.problems.email ? emailRef : whatsappRef).current?.focus();
      } else {
        setError(result.error);
        setCaptchaKey((k) => k + 1);
      }
      setLoading(false);
    });
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setError(null);
    const result = await loginWithGoogle(locale);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-accent/5 p-4">
      {/* Islamic geometric pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03] bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cGF0aCBkPSJNMzAgMEwzMCAzME0wIDMwTDYwIDMwTTAgMEw2MCA2ME02MCAwTDAgNjAiIHN0cm9rZT0iIzFCNDMzMiIgc3Ryb2tlLXdpZHRoPSIxIiBmaWxsPSJub25lIi8+PC9zdmc+')] pointer-events-none" />

      <Card className="w-full max-w-md relative z-10 border-primary/20 shadow-xl">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto text-3xl font-bold text-primary">
            {tc("appName")}
          </div>
          <CardTitle className="text-2xl">{t("signupTitle")}</CardTitle>
          <CardDescription>
            {course && <span className="block font-semibold text-foreground">{to(course)}</span>}
            {t("signupSubtitle")}
          </CardDescription>
          <Badge
            variant="secondary"
            className="mx-auto bg-accent/10 text-accent border-accent/30"
          >
            {t("freeTrialBadge")}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Google OAuth */}
          <form action={handleGoogleLogin}>
            <Button
              type="submit"
              variant="outline"
              className="w-full h-12 gap-2 border-primary/20 hover:bg-primary/5"
              disabled={loading}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              {t("googleLogin")}
            </Button>
          </form>

          <div className="flex items-center gap-3">
            <Separator className="flex-1" />
            <span className="text-sm text-muted-foreground">{tc("or")}</span>
            <Separator className="flex-1" />
          </div>

          {/* Email Signup Form */}
          <form onSubmit={handleSignup} className="space-y-4">
            <input type="hidden" name="course" value={course ?? ""} />
            <input type="hidden" name="plan" value={plan ?? ""} />
            {/* Profile Photo */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="relative w-20 h-20 rounded-full bg-primary/10 border-2 border-dashed border-primary/30 hover:border-primary/60 transition-colors overflow-hidden flex items-center justify-center group"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="avatar preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-7 h-7 text-primary/40 group-hover:text-primary/70 transition-colors" />
                )}
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              </button>
              <p className="text-xs text-muted-foreground">{t("addPhoto")}</p>
              <input
                ref={avatarInputRef}
                name="avatar"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const url = URL.createObjectURL(file);
                    setAvatarPreview(url);
                  }
                }}
              />
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <Label htmlFor="fullName">{t("fullName")}</Label>
              <Input
                id="fullName"
                name="fullName"
                type="text"
                placeholder={t("fullNamePlaceholder")}
                required
                className="h-12"
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">{t("email")}</Label>
              <Input
                ref={emailRef}
                id="email"
                name="email"
                type="email"
                placeholder={t("emailPlaceholder")}
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!problems.email}
                aria-describedby="email-note"
                className="h-12"
              />
              <EmailNote id="email-note" problem={problems.email} onUse={setEmail} />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password">{t("password")}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder={t("newPasswordPlaceholder")}
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12"
              />
              <PasswordStrength value={password} />
            </div>

            {/* Language Select */}
            <div className="space-y-2">
              <Label>{t("selectLanguage")}</Label>
              <Select name="language" defaultValue={locale}>
                <SelectTrigger className="h-12 w-full">
                  {/* Show the language's name, not its code ("English", not "en"). */}
                  <SelectValue>
                    {(value: string) => languages.find((l) => l.value === value)?.label ?? value}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Role Select */}
            <div className="space-y-2">
              <Label>{t("selectRole")}</Label>
              <Select
                name="role"
                defaultValue={role}
                onValueChange={(val) => setSelectedRole(val ?? "student")}
              >
                <SelectTrigger className="h-12 w-full">
                  <SelectValue>
                    {(value: string) => (value === "teacher" ? t("roleTeacher") : t("roleStudent"))}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">{t("roleStudent")}</SelectItem>
                  <SelectItem value="teacher">{t("roleTeacher")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* The parents' number for a student, their own for a teacher */}
            <div className="space-y-2">
              <Label htmlFor="whatsapp">
                {selectedRole === "teacher" ? t("teacherWhatsapp") : t("parentWhatsapp")}
              </Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <select
                  name="whatsappCountry"
                  aria-label={te("country")}
                  value={country.name}
                  onChange={(e) => {
                    setCountry(SIGNUP_COUNTRIES.find((c) => c.name === e.target.value) ?? SIGNUP_COUNTRIES[0]);
                    setProblems({ ...problems, whatsapp: undefined });
                  }}
                  className={`${PHONE_FIELD} shrink-0 sm:w-[140px]`}
                >
                  {SIGNUP_COUNTRIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {flag(c.iso)} {c.name}
                    </option>
                  ))}
                </select>
                <WhatsAppInput
                  ref={whatsappRef}
                  id="whatsapp"
                  name="whatsapp"
                  country={country}
                  value={whatsapp}
                  onChange={(value) => {
                    setWhatsapp(value);
                    setProblems({ ...problems, whatsapp: undefined });
                  }}
                  aria-invalid={!!problems.whatsapp}
                  aria-describedby="whatsapp-note"
                  className={`${PHONE_FIELD} w-full`}
                />
              </div>
              <WhatsAppNote id="whatsapp-note" country={country} invalid={!!problems.whatsapp} />
            </div>

            {/* Terms Checkbox */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) =>
                  setTermsAccepted(checked === true)
                }
              />
              <Label htmlFor="terms" className="text-sm cursor-pointer">
                {t("acceptTerms")}
              </Label>
            </div>

<Captcha key={captchaKey} locale={locale} />

            {error && (
              <p className="text-sm text-destructive text-center">{error}</p>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
              disabled={loading || !termsAccepted}
            >
              {loading ? tc("loading") : t("signupButton")}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col justify-center gap-2 text-center">
          <p className="text-sm text-muted-foreground">
            {t("trialInstead")}{" "}
            <Link
              href={course ? `/free-trial?course=${course}` : "/free-trial"}
              className="text-primary font-semibold hover:underline"
            >
              {t("trialInsteadLink")}
            </Link>
          </p>
          <p className="text-sm text-muted-foreground">
            {t("hasAccount")}{" "}
            <Link
              href="/login"
              className="text-primary font-semibold hover:underline"
            >
              {tc("login")}
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
