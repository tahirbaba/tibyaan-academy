"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { Check, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  keyMade: string | null;
  lastVisit: string | null;
  lastDraft: string | null;
}

const day = (iso: string | null) => (iso ? iso.slice(0, 10) : "never");

/** The key Claude uses to hand in drafts. It is shown once, straight after it is made. */
export function ClaudePanel({ keyMade, lastVisit, lastDraft }: Props) {
  const router = useRouter();
  const [key, setKey] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const change = async (method: "POST" | "DELETE") => {
    const question = method === "DELETE"
      ? "Remove the key? Claude will not be able to hand in drafts until you make a new one."
      : "Make a new key? The old one stops working at once.";
    if (keyMade && !window.confirm(question)) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/growth/agent-key", { method });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
      setKey(data.key ?? "");
      setCopied(false);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Network error, try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
    } catch {
      setError("Your browser did not allow copying. Select the key and copy it by hand.");
    }
  };

  return (
    <div className="space-y-4 text-sm">
      <p className="text-foreground">
        {keyMade
          ? `Key made ${day(keyMade)}. Last visit: ${day(lastVisit)}. Last draft: ${day(lastDraft)}.`
          : "Not connected. Until it is, the site's own AI writes the drafts."}
      </p>
      <p className="text-muted-foreground">
        With this key Claude can read the writing plan, put drafts in the review queue and email the academy. It cannot
        publish, delete, or see students.
      </p>

      {key && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-900 p-4 space-y-3">
          <p className="text-amber-900 dark:text-amber-200">
            Copy it now: it is not shown again. Paste it only into the secure form Claude opens, never into a chat.
          </p>
          <code className="block break-all rounded bg-background p-3 text-foreground select-all">{key}</code>
          <Button variant="outline" onClick={copy}>
            {copied ? <Check className="w-4 h-4 me-1.5" /> : <Copy className="w-4 h-4 me-1.5" />}
            {copied ? "Copied" : "Copy the key"}
          </Button>
        </div>
      )}

      {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => change("POST")} disabled={busy}>
          {busy && <Loader2 className="w-4 h-4 me-1.5 animate-spin" />}
          {keyMade ? "Make a new key" : "Make the key"}
        </Button>
        {keyMade && (
          <Button variant="outline" onClick={() => change("DELETE")} disabled={busy}>
            Remove the key
          </Button>
        )}
      </div>
    </div>
  );
}
