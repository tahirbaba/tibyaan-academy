import { NextIntlClientProvider } from "next-intl";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserById } from "@/lib/db/queries";
import { dashboardFor } from "@/lib/auth/get-dashboard-path";
import { AdminShell } from "./admin-shell";

export default async function AdminLayout({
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

  // Verify admin role
  const dbUser = await getUserById(user.id);
  if (!dbUser) redirect(`/${locale}/onboarding`);
  if (dbUser.role !== "admin") {
    redirect(dashboardFor(dbUser.role, locale));
  }

  const userName = dbUser.fullName || user.email?.split("@")[0] || "Admin";
  const userEmail = user.email || "";
  const userInitial = userName.charAt(0).toUpperCase();

  // Dashboards get every message namespace; the locale layout sends public
  // pages only theirs (src/i18n/client-namespaces.ts).
  return (
    <NextIntlClientProvider>
      <AdminShell
        userName={userName}
        userEmail={userEmail}
        userInitial={userInitial}
      >
        {children}
      </AdminShell>
    </NextIntlClientProvider>
  );
}
