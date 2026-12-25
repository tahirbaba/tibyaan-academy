import type { SearchRow } from "./search-console";

export interface Opportunities {
  /** Close to the first page: improving the page that already ranks pays most. */
  almostThere: SearchRow[];
  /** On the first page, seen, not clicked: the title or description is weak. */
  seenNotClicked: SearchRow[];
  /** People search it, we barely show: probably needs its own article. */
  noGoodPage: SearchRow[];
}

/**
 * What a searcher on page one usually does. Deliberately low: the point is to
 * find results that clearly underperform, not to grade every one.
 */
const WEAK_CTR = 0.015;

const bySeen = (a: SearchRow, b: SearchRow) => b.impressions - a.impressions;

export function findOpportunities(queries: SearchRow[], limit = 10): Opportunities {
  // Our own name is not an opportunity: they already know us.
  const others = queries.filter((q) => !/tib+y?a+n|تبیان|تبيان/i.test(q.key));
  return {
    almostThere: others
      .filter((q) => q.position > 5 && q.position <= 20 && q.impressions >= 5)
      .sort(bySeen)
      .slice(0, limit),
    seenNotClicked: others
      .filter((q) => q.position <= 10 && q.impressions >= 50 && q.ctr < WEAK_CTR)
      .sort(bySeen)
      .slice(0, limit),
    noGoodPage: others
      .filter((q) => q.position > 20 && q.impressions >= 5)
      .sort(bySeen)
      .slice(0, limit),
  };
}
