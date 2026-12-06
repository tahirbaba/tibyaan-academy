import { NextRequest, NextResponse } from "next/server";
import { requireDbAdmin } from "@/lib/db-role";
import { getDb } from "@/lib/db";
import { adminSettings } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT_KEY = "ai_ustaz_system_prompt";

export async function GET() {
  try {
    const auth = await requireDbAdmin();
    if (!auth.ok) return auth.response;

    const db = getDb();
    const [setting] = await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.key, SYSTEM_PROMPT_KEY));

    return NextResponse.json({
      systemPrompt: setting?.value ?? "",
    });
  } catch (error) {
    console.error("AI settings get error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireDbAdmin();
    if (!auth.ok) return auth.response;
    const user = auth.user;

    const body = await request.json();
    const db = getDb();

    const [existing] = await db
      .select()
      .from(adminSettings)
      .where(eq(adminSettings.key, SYSTEM_PROMPT_KEY));

    if (existing) {
      await db
        .update(adminSettings)
        .set({
          value: body.systemPrompt,
          updatedAt: new Date(),
          updatedBy: user.id,
        })
        .where(eq(adminSettings.key, SYSTEM_PROMPT_KEY));
    } else {
      await db.insert(adminSettings).values({
        key: SYSTEM_PROMPT_KEY,
        value: body.systemPrompt,
        updatedBy: user.id,
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("AI settings update error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
