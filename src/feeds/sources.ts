export type FeedSource = {
  name: string;
  url: string;
  credibility: number; // 1..5
};

export const FEED_SOURCES: FeedSource[] = [
  {
    name: "CoinDesk",
    url: "https://www.coindesk.com/arc/outboundfeeds/rss/",
    credibility: 5,
  },
  {
    name: "CoinTelegraph",
    url: "https://cointelegraph.com/rss",
    credibility: 4,
  },
  { name: "The Block", url: "https://www.theblock.co/rss.xml", credibility: 4 },
  {
    name: "Coinbase Blog",
    url: "https://www.coinbase.com/blog/rss.xml",
    credibility: 3,
  },
  {
    name: "Ethereum Blog",
    url: "https://blog.ethereum.org/en/rss.xml",
    credibility: 4,
  },
];
