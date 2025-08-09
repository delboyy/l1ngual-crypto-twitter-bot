import Parser from "rss-parser";
import { FEED_SOURCES } from "./sources.js";
import { logJson } from "../lib/logger.js";

export type NormalizedItem = {
  title: string;
  link: string;
  source: string;
  publishedAt: Date;
  summary: string;
};

export async function fetchAllFeeds(): Promise<NormalizedItem[]> {
  const parser: Parser = new (Parser as any)();

  const results = await Promise.all(
    FEED_SOURCES.map(async (source) => {
      try {
        const feed = await parser.parseURL(source.url);
        const items = (feed.items ?? []).map((item) => {
          const title = (item.title ?? "Untitled").trim();
          const link = (item.link ?? "").trim();
          const iso = (item.isoDate ||
            item.pubDate ||
            new Date().toISOString()) as string;
          const publishedAt = new Date(iso);
          const summary = (item.contentSnippet || item.content || "")
            .toString()
            .trim();
          return {
            title,
            link,
            source: source.name,
            publishedAt,
            summary,
          } satisfies NormalizedItem;
        });
        return items;
      } catch (error) {
        logJson("feed_error", { source: source.name, error: String(error) });
        return [] as NormalizedItem[];
      }
    }),
  );

  const flattened = results.flat();
  logJson("feeds_fetched", { count: flattened.length });
  return flattened;
}
