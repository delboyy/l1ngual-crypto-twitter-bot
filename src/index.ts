import "dotenv/config";
import { runOnce } from "./run/runOnce.js";
import { postThread } from "./post/postThread.js";

async function main() {
  const doPost = process.argv.includes("--post");
  const tweets = await runOnce();

  if (!tweets?.length) {
    console.log("No tweets generated.");
    process.exit(0); // Exit cleanly
  }

  if (doPost) {
    console.log("Posting to X (Twitter)...");
    const rootId = await postThread(tweets);
    console.log(`Posted. Root tweet ID: ${rootId}`);
  } else {
    console.log("Dry-run only. Use --post to actually publish.");
  }

  process.exit(0); // ✅ Forces exit after posting or dry-run
}

main().catch((e) => {
  console.error("Fatal error:", e);
  process.exit(1);
});
