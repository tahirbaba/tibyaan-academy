/**
 * The Claude model every AI feature runs on, in one place.
 *
 * It used to be typed into five files as "claude-sonnet-4-5-20250929".
 * Anthropic retired that model on 30 November 2026, and a retired model answers
 * every request with a 404 — so AI Ustaz, the Tajweed checker, dars and blog
 * generation, matching and moderation all stopped at once. Retirement dates are
 * announced at https://platform.claude.com/docs/en/about-claude/model-deprecations;
 * moving to the next model is now a one-line change here.
 */
export const CLAUDE_MODEL = "claude-sonnet-5-6";

export const CLAUDE_MESSAGES_URL = "https://api.anthropic.com/v1/messages";

/** How hard the model thinks before it answers. Lower is faster and cheaper. */
export type ClaudeEffort = "low" | "medium" | "high";

/**
 * Added to the length a caller asks for.
 *
 * On this model thinking cannot be switched off and is counted inside
 * `max_tokens`. The old limits (50 tokens for a spam score, 512 for a match)
 * were sized for the answer alone, so thinking could use all of it and leave
 * the answer empty. This is a ceiling, not a spend: unused room costs nothing.
 */
export const THINKING_HEADROOM_TOKENS = 8000;

export interface ClaudeResponse {
  content: Array<{ type: string; text?: string }>;
  stop_reason: string | null;
  usage: { input_tokens: number; output_tokens: number };
}

/**
 * The text of a finished reply — or an error, never a half answer.
 *
 * Reads blocks by type, because the first block is now usually a thinking block
 * and `content[0].text` is undefined. A reply that was cut off, refused or did
 * not match its schema throws: half a JSON object or half an article must not
 * be saved as if it were whole.
 */
export function readClaudeText(data: ClaudeResponse): string {
  if (data.stop_reason !== "end_turn" && data.stop_reason !== "stop_sequence") {
    throw new Error(`Claude did not finish its reply (stop_reason: ${data.stop_reason})`);
  }
  const text = data.content
    .filter((block) => block.type === "text")
    .map((block) => block.text ?? "")
    .join("");
  if (!text.trim()) throw new Error("Claude returned an empty reply");
  return text;
}
