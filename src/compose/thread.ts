import type { NormalizedItem } from "../feeds/fetchFeeds.js";
import type { Summary } from "../summarize/summarize.js";

export type ThreadItem = NormalizedItem & { synth: Summary };

function smartTrim(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  
  // Find the last complete sentence that fits
  const sentences = text.match(/[^.!?]*[.!?]/g) || [];
  let result = '';
  
  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if ((result + (result ? ' ' : '') + trimmedSentence).length <= maxLength) {
      result += (result ? ' ' : '') + trimmedSentence;
    } else {
      break;
    }
  }
  
  // If no complete sentences fit, or result is too short, try word boundary
  if (result.length === 0 || result.length < maxLength * 0.5) {
    const words = text.split(' ');
    result = '';
    
    for (const word of words) {
      if ((result + (result ? ' ' : '') + word).length <= maxLength - 1) { // -1 for …
        result += (result ? ' ' : '') + word;
      } else {
        break;
      }
    }
    
    if (result.length < text.length) {
      result += '…';
    }
  }
  
  return result.trim();
}

/**
 * Compose one tweet item with personality remark
 * Format: Title + Summary + AI Remark + URL
 */
function composeItem(item: ThreadItem): string[] {
  const titleLine = `• ${item.title}`;
  const url = item.link && item.link.trim() ? item.link.trim() : null;
  const summary = item.synth.summary.trim();
  const remark = item.synth.remark.trim();
  
  const maxTweetLength = 280;
  
  // Try to fit everything in ONE tweet: Title + Summary + Remark + URL
  const allParts: string[] = [titleLine];
  
  // Add summary if it's meaningful (not just a cut-off title)
  if (summary && summary !== item.title && summary.length > 20) {
    allParts.push(summary);
  }
  
  // Add remark if it's not generic
  if (remark && !remark.includes("Breaking") && !remark.includes("update")) {
    allParts.push(remark);
  }
  
  // Add URL
  if (url) {
    allParts.push(url);
  }
  
  const singleTweet = allParts.join('\n');
  
  // If it fits in one tweet, perfect!
  if (singleTweet.length <= maxTweetLength) {
    return [singleTweet];
  }
  
  // If too long, prioritize: Title + URL, then continuation with summary + remark
  const essentialParts: string[] = [titleLine];
  if (url) essentialParts.push(url);
  
  const essentialTweet = essentialParts.join('\n');
  
  if (essentialTweet.length <= maxTweetLength) {
    const tweets = [essentialTweet];
    
    // Add continuation with summary and remark
    const continuationParts: string[] = [];
    if (summary) continuationParts.push(summary);
    if (remark) continuationParts.push(remark);
    
    if (continuationParts.length > 0) {
      const continuation = continuationParts.join('\n');
      if (continuation.length <= maxTweetLength) {
        tweets.push(continuation);
      }
    }
    
    return tweets;
  }
  
  // Fallback: Just title + URL if even that's too long
  const fallbackParts: string[] = [titleLine];
  if (url) fallbackParts.push(url);
  
  return fallbackParts;
}

export function composeThread(dateLabel: string, items: ThreadItem[], signoff?: string): string[] {
  const tweets: string[] = [];
  
  // Header tweet with personality
  tweets.push(`🤖 Crypto Intelligence Report — ${dateLabel}\n\nYour AI analyst breaking down what matters in crypto 👇`);
  
  // Process each item (may generate multiple tweets per item)
  for (const item of items) {
    const itemTweets = composeItem(item);
    tweets.push(...itemTweets);
  }
  
  // Footer tweet with brand signoff
// Use AI-generated sign-off or fallback
tweets.push(signoff || "🤖 That's the alpha for today!\n\nYour AI crypto analyst signing off. RT if this thread hit different! #CryptoAI #Bitcoin");
  
  return tweets;
}