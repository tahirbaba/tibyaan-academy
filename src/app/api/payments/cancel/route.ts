import { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { and, eq } from "drizzle-orm";
import { cancelSubscription, reactivateSubscription } from "@/lib/stripe";
import { getDb } from "@/lib/db";
import { enrollments, subscriptions } from "@/lib/db/schema";

/**
 * Is this Stripe subscription one of the signed-in student's own?
 *
 * Before Dec 2026 this route cancelled or reactivated ANY subscription id it
 * was sent, so any signed-in user could cancel another family's plan. Group
 * classes (cohorts) have their own cancel route and are not handled here.
 */
async function ownsSubscription(userId: string, subscriptionId: string) {
  const db = getDb();
  const [sub] = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.studentId, userId),
        eq(subscriptions.stripeSubscriptionId, subscriptionId)
      )
    )
    .limit(1);
  if (sub) return true;
  const [enrollment] = await db
    .select({ id: enrollments.id })
    .from(enrollments)
    .where(
      and(
        eq(enrollments.studentId, userId),
        eq(enrollments.stripeSubscriptionId, subscriptionId)
      )
    )
    .limit(1);
  return Boolean(enrollment);
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subscriptionId, reactivate = false } = await request.json();

    if (typeof subscriptionId !== "string" || !subscriptionId) {
      return Response.json(
        { error: "Missing subscriptionId" },
        { status: 400 }
      );
    }

    // Not yours and not found look the same, so ids cannot be probed.
    if (!(await ownsSubscription(user.id, subscriptionId))) {
      return Response.json({ error: "Subscription not found" }, { status: 404 });
    }

    if (reactivate) {
      const subscription = await reactivateSubscription(subscriptionId);
      return Response.json({
        message: "Subscription reactivated",
        subscription,
      });
    }

    const subscription = await cancelSubscription(subscriptionId);
    return Response.json({
      message: "Subscription will cancel at period end",
      subscription,
    });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return Response.json(
      { error: "Failed to update subscription" },
      { status: 500 }
    );
  }
}
