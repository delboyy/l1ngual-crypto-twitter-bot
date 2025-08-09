import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { existsSync } from "fs";

// Load .env from inner project root, falling back to parent if needed
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const candidates = [
  join(__dirname, "..", ".env"), // /l1ngual-bot/l1ngual-bot/.env
  join(__dirname, "..", "..", ".env"), // /l1ngual-bot/.env (parent)
];
for (const envPath of candidates) {
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath });
    break;
  }
}
import { runOnce } from "./run/runOnce.js";

async function main(): Promise<void> {
  await runOnce();
}

main().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Fatal error:", error);
  process.exit(1);
});
