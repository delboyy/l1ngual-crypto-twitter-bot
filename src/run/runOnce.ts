import { loadEnv } from "../lib/env.js";
import type { Env } from "../lib/env.js";
import { logJson } from "../lib/logger.js";
import { fetchAllFeeds } from "../feeds/fetchFeeds.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";
import { rankTop } from "../rank/score.js";
import { summarizeItem } from "../summarize/summarize.js";
import { composeThread } from "../compose/thread.js";

// Small helper so one failed summary doesn't break the whole run
async function safeSummarize(
  provider: Env["PROVIDER"],
  item: NormalizedItem
) {
  try {
    const synth = await summarizeItem(provider, item);
    return { ...item, synth };
  } catch (e) {
    // Fallback: use snippet or title, and a generic why-line
    return {
      ...item,
      synth: {
        summary: item.summary && item.summary.length > 40 ? item.summary : item.title,
        why: "Why it matters: Key update in the crypto ecosystem.",
      },
    };
  }
}

export async function runOnce(): Promise<void> {
  const env = loadEnv();

  const all = await fetchAllFeeds();
  logJson("items_total", { count: all.length });

  const top = rankTop(all, env.MAX_ITEMS);
  logJson("items_top", { titles: top.map((t) => t.title) });

  // ⬇️ Parallelize: kick off all summaries at once
  const withSummaries = await Promise.all(
    top.map((item) => safeSummarize(env.PROVIDER, item))
  );

  const dateLabel = new Date().toISOString().slice(0, 10);
  const tweets = composeThread(dateLabel, withSummaries);
  logJson("thread_composed", { tweets });

  for (let i = 0; i < tweets.length; i += 1) {
    // eslint-disable-next-line no-console
    console.log(`[Tweet ${i + 1}] ${tweets[i]}`);
  }
}


