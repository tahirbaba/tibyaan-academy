import { NextIntlClientProvider } from "next-intl";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserById } from "@/lib/db/queries";
import { dashboardFor } from "@/lib/auth/get-dashboard-path";
import { StudentShell } from "./student-shell";

export default async function StudentLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  // Verify student role
  const dbUser = await getUserById(user.id);
  // They left before choosing a course. Until they do, the academy has no record
  // of them and every page here is empty.
  if (!dbUser) redirect(`/${locale}/onboarding`);
  if (dbUser.role !== "student") {
    // Their own dashboard, not the home page (which looked like a failed login).
    redirect(dashboardFor(dbUser.role, locale));
  }

  const userName =
    dbUser.fullName ||
    user.user_metadata?.full_name ||
    user.email?.split("@")[0] ||
    "Student";
  const userEmail = user.email || "";
  const userInitial = userName.charAt(0).toUpperCase();

  // Dashboards get every message namespace; the locale layout sends public
  // pages only theirs (src/i18n/client-namespaces.ts).
  return (
    <NextIntlClientProvider>
      <StudentShell
        userName={userName}
        userEmail={userEmail}
        userInitial={userInitial}
        locale={locale}
      >
        {children}
      </StudentShell>
    </NextIntlClientProvider>
  );
}
