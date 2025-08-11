import { loadEnv } from "../lib/env.js";
import type { Env } from "../lib/env.js";
import { logJson } from "../lib/logger.js";
import { fetchAllFeeds } from "../feeds/fetchFeeds.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";
import { rankTop } from "../rank/score.js";
import { summarizeItem } from "../summarize/summarize.js";
import type { Summary } from "../summarize/summarize.js";
import { composeThread } from "../compose/thread.js";
import axios from "axios";

async function generateSignoff(items: NormalizedItemWithSynth[], provider: Env["PROVIDER"]): Promise<string> {
  if (provider === "none") {
    return "🤖 That's the alpha for today!\n\nYour AI crypto analyst signing off. RT if this thread hit different! #CryptoAI #Bitcoin";
  }

  try {
    // Create a summary of today's themes
    const themes = items.map(item => item.title).join('; ');
    
    const prompt = `Based on today's crypto news themes: ${themes}

Create a personality-driven sign-off tweet for a crypto AI bot. Should be:
- 2-3 lines max
- Crypto-native language (anon, fren, WAGMI, etc.)
- Reference today's themes if relevant
- Include RT call-to-action
- Add relevant hashtags
- Stay under 280 characters

Return just the sign-off text, no JSON needed.`;

    const synth = await summarizeItem(provider, {
      title: "Daily crypto sign-off",
      summary: prompt,
      link: "",
      source: "AI",
      publishedAt: new Date()
    } as NormalizedItem);

    return synth.summary || "🤖 That's the alpha for today, anon!\n\nYour AI crypto analyst signing off. RT if this thread hit different! #CryptoAI #Bitcoin";
    
  } catch (error) {
    console.error('Sign-off generation failed:', error);
    return "🤖 That's the alpha for today, anon!\n\nYour AI crypto analyst signing off. RT if this thread hit different! #CryptoAI #Bitcoin";
  }
}

async function checkOpenRouterStatus() {
  console.log("🔍 Checking OpenRouter account status...");
  try {
    const response = await axios.get('https://openrouter.ai/api/v1/key', {
      headers: { 'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}` }
    });
    console.log('✅ OpenRouter Account Status:', JSON.stringify(response.data, null, 2));
  } catch (error: any) {
    console.error('❌ Account check failed:', error.response?.data || error.message);
  }
}

type NormalizedItemWithSynth = NormalizedItem & { synth: Summary };

// Enhanced helper with better error handling and logging
async function safeSummarize(
  provider: Env["PROVIDER"],
  item: NormalizedItem
): Promise<NormalizedItemWithSynth> {
  try {
    console.log(`Summarizing: ${item.title.slice(0, 60)}...`);
    const synth = await summarizeItem(provider, item);
    
    // Validate the result
    if (!synth.summary || synth.summary.trim().length === 0) {
      throw new Error('Empty summary returned');
    }
    
    console.log(`✓ Summary complete: ${synth.summary.slice(0, 50)}...`);
    console.log(`✓ Remark: ${synth.remark}`);
    return { ...item, synth };
  } catch (e) {
    console.error(`✗ Summarization failed for "${item.title}":`, e instanceof Error ? e.message : String(e));
    
    // Better fallback: use first sentence of summary or title
    const fallbackSummary = item.summary && item.summary.length > 40
      ? item.summary.split(/[.!?]/)[0] + (item.summary.includes('.') ? '.' : '')
      : item.title;
    
    const fallbackRemark = `📊 ${item.source} breaking news`;
    
    return {
      ...item,
      synth: {
        summary: fallbackSummary.slice(0, 180),
        remark: fallbackRemark,
      },
    };
  }
} // ← This closing brace was missing!

export async function runOnce(): Promise<string[]> {
  const env = loadEnv();

  await checkOpenRouterStatus();

  console.log(`🔄 Fetching feeds...`);
  const all = await fetchAllFeeds();

  logJson("items_total", { count: all.length });

  if (all.length === 0) {
    console.log("❌ No items fetched from feeds");
    return [];
  }

  console.log(`📊 Ranking top ${env.MAX_ITEMS} items...`);
  const top = rankTop(all, env.MAX_ITEMS);
  logJson("items_top", {
    count: top.length,
    titles: top.map((t) => t.title.slice(0, 60) + '...')
  });

  if (top.length === 0) {
    console.log("❌ No top items after ranking");
    return [];
  }

  console.log(`🤖 Summarizing ${top.length} items with provider: ${env.PROVIDER}`);
  
  // Process summaries in smaller batches to avoid overwhelming APIs
  const batchSize = 1;
  const withSummaries: NormalizedItemWithSynth[] = [];

for (let i = 0; i < top.length; i++) {
  const item = top[i];
  console.log(`Processing item ${i + 1}/${top.length}: ${item.title.slice(0, 60)}...`);
  
  const result = await safeSummarize(env.PROVIDER, item);
  withSummaries.push(result);
  
  // Wait 4 seconds between requests (15 requests per minute max)
  
}

console.log(`📝 Composing thread...`);
const dateLabel = new Date().toISOString().slice(0, 10);

// Generate AI sign-off based on today's themes
console.log(`🎯 Generating personalized sign-off...`);
const aiSignoff = await generateSignoff(withSummaries, env.PROVIDER);

const tweets = composeThread(dateLabel, withSummaries, aiSignoff);
  
  logJson("thread_composed", {
    tweet_count: tweets.length,
    total_chars: tweets.reduce((sum: number, tweet: string) => sum + tweet.length, 0)
  });

  console.log(`\n📋 Generated ${tweets.length} tweets:\n`);
  for (let i = 0; i < tweets.length; i += 1) {
    console.log(`[Tweet ${i + 1}/${tweets.length}] (${tweets[i].length} chars)`);
    console.log(`${tweets[i]}\n`);
    console.log('─'.repeat(50));
  }
  
  return tweets;
}