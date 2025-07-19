import Redis from "ioredis";

import { thirdPartyConfig } from "@config";

const client = new Redis(thirdPartyConfig.REDIS.url, {
  maxRetriesPerRequest: null, // Disable automatic retries
  retryStrategy: (times) => {
    // Custom retry strategy
    if (times > 5) {
      return null; // Stop retrying after 5 attempts
    }
    return Math.min(times * 1000, 3000); // Exponential backoff
  },
  connectTimeout: 10000, // 10 seconds
  lazyConnect: true, // Connect lazily
  enableReadyCheck: true, // Enable ready check
});

async function cacheSet(key: string, val: any, ttl = 60) {
  await client.set(key, JSON.stringify(val), "EX", ttl);
}

async function cacheGet(key: string) {
  const str = await client.get(key);

  if (!str) return null;

  const dataCache: object | null = JSON.parse(str);
  return dataCache;
}

async function cacheDel(key: string) {
  await client.del(key);
}

export { cacheDel, cacheGet, cacheSet };
