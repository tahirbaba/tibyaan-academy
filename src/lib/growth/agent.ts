import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { and, desc, eq, gte } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { adminSettings, agentLogs } from "@/lib/db/schema";

/**
 * Claude, working for the academy on a schedule outside this site.
 *
 * It writes the drafts, so a draft costs no API money, and hands them in at
 * /api/growth/agent with a key made on the Growth page. The key can read the
 * writing brief and add things to the review queue. It cannot publish, delete,
 * or see a student.
 *
 * Only the key's hash is stored. Everything Claude does here is kept in
 * agent_logs, which is also how the site's own writer knows it is not needed.
 */
export const CLAUDE = "claude-schedule";

const SETTING = "growth_agent_key";
const DAY = 86_400_000;

/**
 * The site's own writer, which is paid per article, stays quiet for this long
 * after a draft from Claude. Claude comes every two or three days, so a longer
 * silence means that something is broken.
 */
export const CLAUDE_COVERS_DAYS = 5;

interface StoredKey {
  hash: string;
  createdAt: string;
}

const hash = (key: string) => createHash("sha256").update(key).digest("hex");

async function storedKey(): Promise<StoredKey | null> {
  const [row] = await getDb()
    .select({ value: adminSettings.value })
    .from(adminSettings)
    .where(eq(adminSettings.key, SETTING))
    .limit(1);
  return row ? (JSON.parse(row.value) as StoredKey) : null;
}

/** Makes a new key and ends the old one. The key itself is returned once and never kept. */
export async function createAgentKey(adminId: string): Promise<string> {
  const key = `tibyaan_${randomBytes(32).toString("base64url")}`;
  const now = new Date();
  const row = {
    value: JSON.stringify({ hash: hash(key), createdAt: now.toISOString() } satisfies StoredKey),
    updatedAt: now,
    updatedBy: adminId,
  };
  await getDb()
    .insert(adminSettings)
    .values({ key: SETTING, ...row })
    .onConflictDoUpdate({ target: adminSettings.key, set: row });
  return key;
}

export async function removeAgentKey(): Promise<void> {
  await getDb().delete(adminSettings).where(eq(adminSettings.key, SETTING));
}

export async function isAgentRequest(request: Request): Promise<boolean> {
  const sent = request.headers.get("authorization")?.match(/^Bearer (tibyaan_\S+)$/)?.[1];
  if (!sent) return false;
  const stored = await storedKey();
  return stored !== null && timingSafeEqual(Buffer.from(hash(sent)), Buffer.from(stored.hash));
}

export type AgentTask = "brief" | "article" | "dars" | "topics" | "message";

export async function logAgent(taskType: AgentTask, output: Record<string, unknown>): Promise<void> {
  await getDb().insert(agentLogs).values({ agentName: CLAUDE, taskType, output, status: "success" });
}

export async function agentHistory(days: number) {
  return getDb()
    .select({ taskType: agentLogs.taskType, output: agentLogs.output, createdAt: agentLogs.createdAt })
    .from(agentLogs)
    .where(and(eq(agentLogs.agentName, CLAUDE), gte(agentLogs.createdAt, new Date(Date.now() - days * DAY))))
    .orderBy(desc(agentLogs.createdAt));
}

/** For the Growth page: when the key was made, and when Claude last came and wrote. */
export async function agentStatus() {
  const [key, history] = await Promise.all([storedKey(), agentHistory(60)]);
  return {
    keyMade: key?.createdAt ?? null,
    lastVisit: history[0]?.createdAt.toISOString() ?? null,
    lastDraft: history.find((h) => h.taskType === "article" || h.taskType === "dars")?.createdAt.toISOString() ?? null,
  };
}

/** True while Claude is doing the writing, so that nobody pays for a second writer. */
export async function claudeIsWriting(): Promise<boolean> {
  const { keyMade, lastDraft } = await agentStatus();
  return keyMade !== null && lastDraft !== null && Date.now() - Date.parse(lastDraft) < CLAUDE_COVERS_DAYS * DAY;
}

/** The words Claude suggested for sharing this item, if it wrote any. */
export async function shareTextFor(slug: string): Promise<string | null> {
  const history = await agentHistory(180);
  const draft = history.find((h) => (h.output as { slug?: string } | null)?.slug === slug);
  return (draft?.output as { shareText?: string } | undefined)?.shareText ?? null;
}
