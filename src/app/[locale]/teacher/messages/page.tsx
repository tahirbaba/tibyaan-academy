import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getTeacherMatches } from "@/lib/db/teacher-queries";
import { MessagesClient } from "./messages-client";
import { sendFailureAlert } from "@/lib/alerts";

export default async function TeacherMessagesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect(`/${locale}/login`);

  let matches: Array<{
    id: string;
    studentName: string;
    courseName: string;
    status: string;
    createdAt: string;
  }> = [];

  try {
    const raw = await getTeacherMatches(user.id);
    const nameKey = `name${locale.charAt(0).toUpperCase() + locale.slice(1)}` as keyof typeof raw[0]["course"];

    matches = raw.map((r) => ({
      id: r.match.id,
      studentName: r.student.fullName,
      courseName: (r.course[nameKey] as string) || r.course.nameEn,
      status: r.match.status,
      createdAt: r.match.createdAt.toISOString(),
    }));
  } catch (err) {
    // Alert and rethrow — never fall through to an empty list: a teacher would otherwise see no conversations.
    // See docs/silent-failure-sites.md.
    await sendFailureAlert({
      source: "/teacher/messages",
      summary: "Query failed on /teacher/messages — a teacher would otherwise see no conversations.",
      error: err,
    });
    throw err;
  }

  return <MessagesClient matches={matches} currentUserId={user.id} role="teacher" />;
}
