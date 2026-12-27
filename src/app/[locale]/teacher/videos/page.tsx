import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getDb } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getTeacherVideosList } from "@/lib/db/teacher-queries";
import { VideosClient } from "./videos-client";
import { sendFailureAlert } from "@/lib/alerts";

export default async function TeacherVideosPage({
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

  const db = getDb();
  const [dbUser] = await db
    .select({ fullName: users.fullName })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  const teacherName = dbUser?.fullName || "Teacher";

  let videos: Array<{
    id: string;
    title: string;
    description: string | null;
    videoUrl: string;
    thumbnailUrl: string | null;
    duration: number | null;
    status: string;
    adminNotes: string | null;
    isPublic: boolean;
    viewCount: number;
    createdAt: string;
  }> = [];

  try {
    const raw = await getTeacherVideosList(user.id);
    videos = raw.map((v) => ({
      id: v.id,
      title: v.title,
      description: v.description,
      videoUrl: v.videoUrl,
      thumbnailUrl: v.thumbnailUrl,
      duration: v.duration,
      status: v.status,
      adminNotes: v.adminNotes,
      isPublic: v.isPublic,
      viewCount: v.viewCount,
      createdAt: v.createdAt.toISOString(),
    }));
  } catch (err) {
    // Alert and rethrow — never fall through to an empty list: uploaded videos would otherwise look never uploaded.
    // See docs/silent-failure-sites.md.
    await sendFailureAlert({
      source: "/teacher/videos",
      summary: "Query failed on /teacher/videos — uploaded videos would otherwise look never uploaded.",
      error: err,
    });
    throw err;
  }

  return <VideosClient videos={videos} teacherName={teacherName} />;
}
