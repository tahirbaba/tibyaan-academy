import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getTeacherRecordings } from "@/lib/db/teacher-queries";
import { RecordingsClient } from "./recordings-client";
import { sendFailureAlert } from "@/lib/alerts";
import { signRecordingUrl } from "@/lib/r2/client";

export default async function TeacherRecordingsPage({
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

  let recordings: Array<{
    id: string;
    studentName: string;
    recordingUrl: string;
    duration: number | null;
    sessionDate: string;
    expiresAt: string;
  }> = [];

  try {
    const raw = await getTeacherRecordings(user.id);
    recordings = await Promise.all(raw.map(async (r) => ({
      id: r.recording.id,
      studentName: r.student.fullName,
      recordingUrl: await signRecordingUrl(r.recording.recordingUrl),
      duration: r.recording.duration,
      sessionDate: r.recording.sessionDate.toISOString(),
      expiresAt: r.recording.expiresAt.toISOString(),
    })));
  } catch (err) {
    // Alert and rethrow — never fall through to an empty list: recordings would otherwise look like none were made.
    // See docs/silent-failure-sites.md.
    await sendFailureAlert({
      source: "/teacher/recordings",
      summary: "Query failed on /teacher/recordings — recordings would otherwise look like none were made.",
      error: err,
    });
    throw err;
  }

  return <RecordingsClient recordings={recordings} />;
}
