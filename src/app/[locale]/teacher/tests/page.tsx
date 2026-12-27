import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getTeacherTests } from "@/lib/db/teacher-queries";
import { TestsClient } from "./tests-client";
import { sendFailureAlert } from "@/lib/alerts";

export default async function TeacherTestsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/${locale}/login`);

  let tests: Array<{
    id: string;
    studentName: string;
    courseName: string;
    weekNumber: number;
    testDate: string | null;
    totalQuestions: number | null;
    correctAnswers: number | null;
    scorePercentage: string | null;
    teacherFeedback: string | null;
    aiFeedback: string | null;
  }> = [];

  try {
    const raw = await getTeacherTests(user.id);
    const localeKey = `name${locale.charAt(0).toUpperCase() + locale.slice(1)}` as keyof typeof raw[0]["course"];
    tests = raw.map((r) => ({
      id: r.test.id,
      studentName: r.student.fullName,
      courseName: (r.course[localeKey] as string) || r.course.nameEn,
      weekNumber: r.test.weekNumber,
      testDate: r.test.testDate?.toISOString() ?? null,
      totalQuestions: r.test.totalQuestions,
      correctAnswers: r.test.correctAnswers,
      scorePercentage: r.test.scorePercentage,
      teacherFeedback: r.test.teacherFeedback,
      aiFeedback: r.test.aiFeedback,
    }));
  } catch (err) {
    // Alert and rethrow — never fall through to an empty list: assigned tests would otherwise be invisible.
    // See docs/silent-failure-sites.md.
    await sendFailureAlert({
      source: "/teacher/tests",
      summary: "Query failed on /teacher/tests — assigned tests would otherwise be invisible.",
      error: err,
    });
    throw err;
  }

  return <TestsClient tests={tests} />;
}
