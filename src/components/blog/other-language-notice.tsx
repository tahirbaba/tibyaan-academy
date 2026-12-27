import { getTranslations } from "next-intl/server";
import { Languages } from "lucide-react";
import { languageName, type SiteLocale } from "@/lib/content/languages";

/** Says so when an article is not written in the language of the page. */
export async function OtherLanguageNotice({
  language,
  locale,
}: {
  language: SiteLocale;
  locale: string;
}) {
  if (language === locale) return null;
  const t = await getTranslations("blog");
  return (
    <p className="mb-6 flex items-center gap-2 rounded-lg border bg-muted/50 px-4 py-2 text-sm text-muted-foreground">
      <Languages className="w-4 h-4 shrink-0" />
      {t("onlyInLanguage", { language: languageName(language, locale) })}
    </p>
  );
}
