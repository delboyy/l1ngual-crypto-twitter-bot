export type FeedConfig = { name: string; url: string; weight?: number };

export const FEEDS: FeedConfig[] = [
  { name: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/" },
  { name: "CoinTelegraph", url: "https://cointelegraph.com/rss" },
  { name: "The Block", url: "https://www.theblock.co/rss" },
  { name: "Coinbase Blog", url: "https://www.coinbase.com/blog/rss" },           // fixed
  { name: "Ethereum Blog", url: "https://blog.ethereum.org/en/rss.xml" }         // fixed
];



