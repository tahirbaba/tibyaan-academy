"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarClock, CheckCircle2, Clock, Megaphone, Users, RefreshCw } from "lucide-react";
import { sourceLabel, type Attribution } from "@/lib/attribution";
import { googleCalendarLink, readTrialTime, trialTimeForAcademy } from "@/lib/enquiries/trial-time";

interface Request {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  /** Null when the country cannot be told from what was typed. */
  whatsapp_international: string | null;
  country: string;
  course: string;
  plan: string;
  message: string | null;
  locale: string;
  status: string;
  created_at: string;
  attribution: Attribution | null;
}

export default function EnrollmentRequestsClient() {
  const t = useTranslations("admin");
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const fetch_ = () => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  };

  // A failed load says so; it used to swallow the error and show no leads.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/enrollment-requests")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((d) => {
        if (cancelled) return;
        setRequests(d.requests ?? []);
        setLoadError(null);
      })
      .catch((e: unknown) => {
        if (!cancelled) setLoadError(e instanceof Error ? e.message : "failed");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const markContacted = async (id: string) => {
    await fetch(`/api/enrollment-requests/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "contacted" }) });
    fetch_();
  };

  if (loading) return <div className="p-8 text-muted-foreground">Loading...</div>;
  if (loadError)
    return (
      <div role="alert" className="p-8 text-destructive">
        Enrollment requests could not be loaded ({loadError}).{" "}
        <button type="button" className="underline" onClick={fetch_}>
          Try again
        </button>
      </div>
    );

  const pending = requests.filter((r) => r.status === "pending");
  const contacted = requests.filter((r) => r.status !== "pending");

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Users className="w-6 h-6 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">{t("sidebarEnrollmentRequests")}</h1>
          {pending.length > 0 && (
            <Badge className="bg-accent text-white">{pending.length} new</Badge>
          )}
        </div>
        <Button size="sm" variant="outline" onClick={fetch_}>
          <RefreshCw className="w-4 h-4 me-2" /> Refresh
        </Button>
      </div>

      {requests.length === 0 && (
        <p className="text-muted-foreground text-center py-12">No enrollment requests yet.</p>
      )}

      <div className="space-y-3">
        {requests.map((req) => {
          const { message, trial } = readTrialTime(req.message);
          return (
          <div
            key={req.id}
            className="border rounded-xl p-5 bg-card hover:shadow-sm transition-shadow"
          >
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{req.name}</span>
                  <Badge variant="secondary" className="text-xs">{req.country}</Badge>
                  <Badge variant="outline" className="text-xs">{req.locale?.toUpperCase()}</Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  <a href={`mailto:${req.email}`} className="hover:underline text-primary">{req.email}</a>
                  {" · "}
                  {req.whatsapp_international ? (
                    <a href={`https://wa.me/${req.whatsapp_international.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline text-accent">
                      <bdi dir="ltr">{req.whatsapp_international}</bdi>
                    </a>
                  ) : (
                    <>
                      <bdi dir="ltr">{req.whatsapp}</bdi> (not a full number, answer by email)
                    </>
                  )}
                </div>
                <div className="text-sm text-foreground">
                  <span className="font-medium">{req.course}</span>
                  {" · "}
                  <span className="text-muted-foreground">{req.plan === "plan1" ? "Human Teacher + AI" : "AI Only"}</span>
                </div>
                {trial && (
                  <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium text-foreground">
                    <CalendarClock className="h-4 w-4 text-accent" aria-hidden />
                    Free trial: {trialTimeForAcademy(trial)}
                    <a
                      href={googleCalendarLink({
                        title: `Free trial: ${req.name}, ${req.course}`,
                        details: `${req.country}, WhatsApp ${req.whatsapp_international ?? req.whatsapp}`,
                        at: trial.at,
                        guest: req.email,
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      Put it in Google Calendar
                    </a>
                  </p>
                )}
                {message && (
                  <p className="text-xs text-muted-foreground italic mt-1">&ldquo;{message}&rdquo;</p>
                )}
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Megaphone className="w-3 h-3" />
                  Came from: {sourceLabel(req.attribution)}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(req.created_at).toLocaleString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {req.status === "pending" ? (
                  <Button size="sm" variant="outline" onClick={() => markContacted(req.id)}>
                    <CheckCircle2 className="w-4 h-4 me-1 text-accent" /> Mark Contacted
                  </Button>
                ) : (
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">Contacted</Badge>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>

      {pending.length > 0 && contacted.length > 0 && (
        <p className="text-xs text-muted-foreground text-center">
          {pending.length} pending · {contacted.length} contacted
        </p>
      )}
    </div>
  );
}
