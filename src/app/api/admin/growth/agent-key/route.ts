import { NextResponse } from "next/server";
import { sendFailureAlert } from "@/lib/alerts";
import { requireDbAdmin } from "@/lib/db-role";
import { createAgentKey, removeAgentKey } from "@/lib/growth/agent";

/**
 * POST   make a key for Claude; the answer is the only time it is shown
 * DELETE end the key at once
 */
async function asAdmin(what: string, work: (adminId: string) => Promise<Record<string, unknown>>) {
  const auth = await requireDbAdmin();
  if (!auth.ok) return auth.response;
  try {
    return NextResponse.json(await work(auth.user.id), { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    await sendFailureAlert({ source: "/api/admin/growth/agent-key", summary: `Could not ${what} the key for Claude`, error });
    return NextResponse.json({ error: `Could not ${what} the key` }, { status: 500 });
  }
}

export const POST = () => asAdmin("make", async (adminId) => ({ key: await createAgentKey(adminId) }));

export const DELETE = () =>
  asAdmin("remove", async () => {
    await removeAgentKey();
    return { removed: true };
  });
