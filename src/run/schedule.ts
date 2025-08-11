import "dotenv/config";
import cron from "node-cron";
import { loadEnv } from "../lib/env.js";
import { runOnce } from "./runOnce.js";
import { postThread } from "../post/postThread.js";

async function runJob(): Promise<void> {
  const tweets: unknown = await runOnce();
  if (!Array.isArray(tweets) || tweets.length === 0) {
    // eslint-disable-next-line no-console
    console.log("No tweets generated — skipping post.");
    return;
  }
  const id = await postThread(tweets as string[]);
  // eslint-disable-next-line no-console
  console.log(`Posted thread. Root tweet id: ${id}`);
}

async function main(): Promise<void> {
  const env = loadEnv();
  const cronExpr = process.env.POST_CRON ?? "0 13 * * *"; // default 13:00 UTC daily
  // eslint-disable-next-line no-console
  console.log(`Scheduling daily job at '${cronExpr}' TZ=${env.POST_TIMEZONE}`);
  cron.schedule(cronExpr, () => {
    runJob().catch((e) => console.error("Scheduled post error:", e));
  }, { timezone: env.POST_TIMEZONE });
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error("Fatal schedule error:", e);
  process.exit(1);
});


