import { z } from "zod";

const EnvSchema = z.object({
  PROVIDER: z.enum(["none", "ollama", "openrouter", "openai"]).default("none"),
  OPENAI_API_KEY: z.string().optional(),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default("meta-llama/llama-3.1-8b-instruct:free"),
  OLLAMA_MODEL: z.string().default("llama3.1:8b"),
  OLLAMA_BASE_URL: z.string().default("http://localhost:11434"),
  POST_TIMEZONE: z.string().default("UTC"),
  POST_CRON: z.string().default("0 13 * * *"),
  MAX_ITEMS: z
    .string()
    .transform((s) => Number(s))
    .refine(
      (n) => Number.isFinite(n) && n > 0,
      "MAX_ITEMS must be a positive number",
    )
    .default("5" as unknown as string),
});

export type Env = z.infer<typeof EnvSchema>;

export function loadEnv(): Env {
  const parsed = EnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const message = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid environment variables: ${message}`);
  }
  return parsed.data;
}
