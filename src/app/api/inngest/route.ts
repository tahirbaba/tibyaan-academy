import { serve } from "inngest/next";
import { inngest } from "@/lib/inngest";
import {
  trialExpiryWorkflow,
  welcomeWorkflow,
  inactivityWorkflow,
  apiLimitMonitor,
} from "@/inngest/functions/automation-workflows";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    trialExpiryWorkflow,
    welcomeWorkflow,
    inactivityWorkflow,
    apiLimitMonitor,
  ],
});
