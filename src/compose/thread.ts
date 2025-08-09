import { clampText } from "../lib/text.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";
import type { Summary } from "../summarize/summarize.js";

export function composeThread(
  dateLabel: string,
  items: Array<NormalizedItem & { synth: Summary }>,
): string[] {
  const tweets: string[] = [];
  tweets.push(clampText(`Crypto headlines — ${dateLabel}`, 280));
  for (const item of items) {
    const body = `• ${item.title}\n${item.synth.summary}\nWhy: ${item.synth.why}\n${item.link}`;
    tweets.push(clampText(body, 280));
  }
  tweets.push(
    clampText(
      "Follow for daily crypto news summaries. RT to share the signal.",
      280,
    ),
  );
  return tweets;
}
