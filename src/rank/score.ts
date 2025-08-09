import { FEED_SOURCES } from "../feeds/sources.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";

const KEYWORDS = [
  "bitcoin",
  "ethereum",
  "eth",
  "btc",
  "solana",
  "sol",
  "layer 2",
  "l2",
  "airdrop",
  "defi",
  "etf",
  "sec",
];

function keywordHits(title: string): number {
  const lower = title.toLowerCase();
  return KEYWORDS.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
}

function credibilityFor(source: string): number {
  const s = FEED_SOURCES.find((f) => f.name === source);
  return s?.credibility ?? 1;
}

export function scoreItem(item: NormalizedItem): number {
  const now = Date.now();
  const ageHours = Math.max(
    1,
    (now - item.publishedAt.getTime()) / (1000 * 60 * 60),
  );
  const recencyScore = 100 / ageHours; // newer higher
  const keywordScore = keywordHits(item.title) * 10;
  const credibilityScore = credibilityFor(item.source) * 5;
  return recencyScore + keywordScore + credibilityScore;
}

export function rankTop(
  items: NormalizedItem[],
  maxItems: number,
): NormalizedItem[] {
  return [...items]
    .sort((a, b) => scoreItem(b) - scoreItem(a))
    .slice(0, Math.max(1, maxItems));
}
