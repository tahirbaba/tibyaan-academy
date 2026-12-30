"use server";

import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { notifyAdminNewSignup } from "@/lib/utils/notify-admin";
import { chosenCourse, chosenPlan } from "@/lib/auth/signup-choice";
import { selfServiceRole } from "@/lib/auth/signup-role";
import { captchaTokenFrom } from "@/lib/auth/captcha-token";
import { checkContact } from "@/lib/enquiries/contact";
import { SIGNUP_COUNTRIES } from "./countries";

async function uploadAvatar(userId: string, file: File): Promise<string | null> {
  try {
    const admin = createAdminClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const ext = file.name.split(".").pop() ?? "jpg";
    const path = `${userId}.${ext}`;
    const bytes = await file.arrayBuffer();

    const { error } = await admin.storage
      .from("avatars")
      .upload(path, bytes, { contentType: file.type, upsert: true });

    if (error) return null;

    const { data } = admin.storage.from("avatars").getPublicUrl(path);
    return data.publicUrl ?? null;
  } catch {
    return null;
  }
}

export async function signupWithEmail(formData: FormData) {
  // Before the account is made: a confirmation sent to a misspelt address never
  // arrives, and the family is left with an account that cannot be opened.
  const contact = await checkContact({
    email: String(formData.get("email") ?? ""),
    whatsapp: String(formData.get("whatsapp") ?? "").trim(),
    country: SIGNUP_COUNTRIES.find((c) => c.name === formData.get("whatsappCountry"))?.iso,
  });
  if ("problems" in contact) return contact;

  const supabase = await createClient();

  const { email } = contact;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;
  // Never "admin", whatever the form says — see selfServiceRole.
  const role = selfServiceRole(formData.get("role"));
  const language = formData.get("language") as string;
  const locale = formData.get("locale") as string;
  const parentWhatsapp = contact.whatsapp || null;
  const avatarFile = formData.get("avatar") as File | null;

  const metadata = {
    full_name: fullName,
    role,
    preferred_language: language || "ur",
    needs_onboarding: true,
    parent_whatsapp: parentWhatsapp,
    // Filled in already on the next page.
    chosen_course: chosenCourse(formData.get("course")),
    chosen_plan: chosenPlan(formData.get("plan")),
    // The country in front of the number says something only if there is a number.
    chosen_country: parentWhatsapp ? formData.get("whatsappCountry") : null,
  };

  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: { captchaToken: captchaTokenFrom(formData), data: metadata },
  });

  if (error) {
    return { error: error.message };
  }

  // Upload avatar if provided
  if (avatarFile && avatarFile.size > 0 && data.user) {
    const avatarUrl = await uploadAvatar(data.user.id, avatarFile);
    if (avatarUrl) {
      // Update user metadata with avatar URL
      const admin = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      );
      await admin.auth.admin.updateUserById(data.user.id, {
        user_metadata: { ...metadata, avatar_url: avatarUrl },
      }).catch(() => {});

      // Also update users table directly
      try {
        await admin
          .from("users")
          .update({ avatar_url: avatarUrl })
          .eq("id", data.user.id);
      } catch {
        // non-critical, ignore
      }
    }
  }

  // Notify admin about new signup (fire-and-forget)
  notifyAdminNewSignup({
    email,
    fullName,
    role,
  }).catch(() => {});

  // If email confirmation is required, user won't have a session yet
  // Check if we got a session (auto-confirm enabled)
  if (data.session) {
    // User is logged in — go to onboarding
    redirect(`/${locale}/onboarding`);
  } else {
    // Email confirmation required — redirect to login with a message
    redirect(`/${locale}/login?confirmed=pending`);
  }
}
