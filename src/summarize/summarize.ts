import axios from "axios";
import OpenAI from "openai";
import { firstSentence, clampText } from "../lib/text.js";
import type { NormalizedItem } from "../feeds/fetchFeeds.js";

export type Summary = { summary: string; why: string };

export async function summarizeItem(
  provider: "none" | "ollama" | "openrouter" | "openai",
  item: NormalizedItem,
): Promise<Summary> {
  // Log which provider is actually used at runtime
  // eslint-disable-next-line no-console
  console.log(JSON.stringify({ label: "summarizer_provider", provider }));
  if (provider === "none") {
    const summary = clampText(firstSentence(item.summary || item.title), 180);
    return { summary, why: "Top crypto headline today" };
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
    const prompt = buildPrompt(item);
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
    const model =
      process.env.OPENROUTER_MODEL ?? "meta-llama/llama-3.1-8b-instruct:free";
    const prompt = buildPrompt(item);
    const { data } = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model,
        messages: [
          { role: "system", content: "Return JSON only: {summary, why}" },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      },
      { headers: { Authorization: `Bearer ${apiKey}` }, timeout: 30_000 },
    );
    const text: string = data?.choices?.[0]?.message?.content ?? "";
    return parseModelJson(text);
  }

  // openai
  const apiKey = process.env.OPENAI_API_KEY ?? "";
  const client = new OpenAI({ apiKey });
  const prompt = buildPrompt(item);
  const chat = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Return JSON only: {summary, why}" },
      { role: "user", content: prompt },
    ],
    temperature: 0.2,
  });
  const text = chat.choices?.[0]?.message?.content ?? "";
  return parseModelJson(text);
}

function buildPrompt(item: NormalizedItem): string {
  return [
    `Title: ${item.title}`,
    `Source: ${item.source}`,
    `Published: ${item.publishedAt.toISOString()}`,
    `URL: ${item.link}`,
    `Snippet: ${item.summary}`,
    "\nSummarize in <= 180 chars and explain why it matters in <= 100 chars.",
    "Return strictly JSON: {summary, why}",
  ].join("\n");
}

function parseModelJson(text: string): Summary {
  try {
    const firstBrace = text.indexOf("{");
    const lastBrace = text.lastIndexOf("}");
    const json = JSON.parse(text.slice(firstBrace, lastBrace + 1));
    return {
      summary: clampText(String(json.summary ?? ""), 180),
      why: clampText(String(json.why ?? ""), 100),
    };
  } catch {
    return { summary: clampText(firstSentence(text), 180), why: "" };
  }
}
