import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** An empty list is a dead end for a visitor, so it offers the free trial. */
export async function NothingYet({ message }: { message: string }) {
  const t = await getTranslations("common");
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-border p-10 text-center">
      <p className="text-muted-foreground">{message}</p>
      <Link
        href="/free-trial"
        className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        {t("startFreeTrial")}
      </Link>
    </div>
  );
}
