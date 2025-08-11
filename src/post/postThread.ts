import { TwitterApi } from "twitter-api-v2";

function withTimeout<T>(p: Promise<T>, ms = 15000): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`Twitter call timed out after ${ms}ms`)), ms);
    p.then((v) => { clearTimeout(t); resolve(v); })
     .catch((e) => { clearTimeout(t); reject(e); });
  });
}

export async function postThread(tweets: string[]): Promise<string> {
  const required = ["X_API_KEY","X_API_SECRET","X_ACCESS_TOKEN","X_ACCESS_SECRET"] as const;
  for (const k of required) if (!process.env[k]) throw new Error(`Missing ${k} in .env`);

  const client = new TwitterApi({
    appKey: process.env.X_API_KEY!,
    appSecret: process.env.X_API_SECRET!,
    accessToken: process.env.X_ACCESS_TOKEN!,
    accessSecret: process.env.X_ACCESS_SECRET!,
  });

  console.log(`Posting ${tweets.length} tweets…`);

  // 1) Post the first tweet
  console.log(`→ [1/${tweets.length}] posting root tweet…`);
  const first = await withTimeout(client.v2.tweet({ text: tweets[0] }));
  let lastId = first.data.id;
  console.log(`   ✔ posted (id=${lastId})`);

  // 2) Replies
  for (let i = 1; i < tweets.length; i++) {
    const text = tweets[i];
    try {
      console.log(`→ [${i+1}/${tweets.length}] replying to ${lastId}…`);
      const res = await withTimeout(
        client.v2.tweet({ text, reply: { in_reply_to_tweet_id: lastId } })
      );
      lastId = res.data.id;
      console.log(`   ✔ posted (id=${lastId})`);
    } catch (e: any) {
      console.error(`   ✖ failed to post tweet ${i+1}: ${e?.message || e}`);
      // continue with the next one instead of hanging
    }
    await new Promise(r => setTimeout(r, 900)); // small pause
  }

  console.log("All done.");
  return first.data.id;
}
