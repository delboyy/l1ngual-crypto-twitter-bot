import axios from "axios";
import OpenAI from "openai";
import { firstSentence, clampText } from "../lib/text.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";

export type Summary = { summary: string; remark: string };

export async function summarizeItem(
  provider: "none" | "ollama" | "openrouter" | "openai",
  item: NormalizedItem,
): Promise<Summary> {
  // Log which provider is actually used at runtime
  console.log(JSON.stringify({ label: "summarizer_provider", provider }));
  
  if (provider === "none") {
    const summary = clampText(firstSentence(item.summary || item.title), 180);
    return { summary, remark: "📈 Another day in crypto!" };
  }

  if (provider === "ollama") {
    console.log(
      JSON.stringify({
        label: "summarizing_with_provider",
        provider: "ollama",
        model: process.env.OLLAMA_MODEL ?? "llama3.1:8b",
      }),
    );
    const model = process.env.OLLAMA_MODEL ?? "llama3.1:8b";
    const baseURL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
    const prompt = buildPersonalityPrompt(item);
    const { data } = await axios.post(
      `${baseURL}/api/generate`,
      { model, prompt, stream: false },
      { timeout: 30_000 },
    );
    const text: string = data?.response ?? "";
    return parseModelJson(text);
  }

  if (provider === "openrouter" && process.env.OPENROUTER_API_KEY) {
    console.log(
      JSON.stringify({
        label: "summarizing_with_provider",
        provider: "openrouter",
        model: process.env.OPENROUTER_MODEL,
      }),
    );
    
    const apiKey = process.env.OPENROUTER_API_KEY ?? "";
    const model = process.env.OPENROUTER_MODEL ?? "meta-llama/llama-3.1-8b-instruct:free";
    const prompt = buildPersonalityPrompt(item);
    
    try {
      const { data } = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model,
          messages: [
            { role: "system", content: getPersonalitySystemPrompt() },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 300,
        },
        { 
          headers: { 
            "Authorization": `Bearer ${apiKey}`,
            "HTTP-Referer": "https://your-app.com",
            "X-Title": "Crypto News Bot"
          }, 
          timeout: 30_000 
        },
      );
      
      const text: string = data?.choices?.[0]?.message?.content ?? "";
      console.log(`✓ OpenRouter response: ${text.slice(0, 100)}...`);
      return parseModelJson(text);
      
    } catch (error: any) {
      console.error("OpenRouter API Error:", {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        message: error.message
      });
      throw error; // Re-throw to trigger fallback
    }
  } // ← This closing brace was missing!

  // OpenAI fallback (this was missing entirely!)
  const apiKey = process.env.OPENAI_API_KEY ?? "";
  const client = new OpenAI({ apiKey });
  const prompt = buildPersonalityPrompt(item);
  const chat = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: getPersonalitySystemPrompt() },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
  });
  const text = chat.choices?.[0]?.message?.content ?? "";
  return parseModelJson(text);
}

// ← These functions need to be at the top level, not inside the if block!

function getPersonalitySystemPrompt(): string {
  return `You are a crypto AI with personality! Your job is to summarize crypto news and add engaging remarks.

PERSONALITY TRAITS:
- Enthusiastic about crypto innovation but realistic about risks
- Uses crypto slang naturally (HODL, diamond hands, etc.) but not excessively  
- Slightly memey but not cringe
- Bullish on tech, cautious on hype
- Speaks like a crypto native who's been in the space for years
- Can be witty/sarcastic about obvious plays or regulatory drama
- Celebrates genuine innovation, calls out obvious cash grabs

RESPONSE FORMAT: Return only valid JSON: {"summary": "...", "remark": "..."}

CONSTRAINTS:
- Summary: ≤180 chars, factual news summary
- Remark: ≤100 chars, your personality take on this news
- Stay consistent with your crypto-native, slightly skeptical but optimistic personality
- Make each remark unique to the specific headline - no generic responses`;
}

function buildPersonalityPrompt(item: NormalizedItem): string {
  return [
    `HEADLINE: ${item.title}`,
    `SOURCE: ${item.source}`,
    `CONTENT: ${item.summary}`,
    `URL: ${item.link}`,
    "",
    "Summarize this crypto news in ≤180 chars and give your personality take in ≤100 chars.",
    "Consider: What would a crypto-native think about this? Is it bullish/bearish? Hype or substance?",
    "Return strictly JSON: {\"summary\": \"factual summary\", \"remark\": \"your personality take\"}"
  ].join("\n");
}

function parseModelJson(text: string): Summary {
  try {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    const json = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    return {
      summary: clampText(String(json.summary ?? ""), 180),
      remark: clampText(String(json.remark ?? ""), 100),
    };
  } catch {
    return { 
      summary: clampText(firstSentence(text), 180), 
      remark: "📈 Crypto never sleeps!" 
    };
  }
}