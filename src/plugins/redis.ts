import Redis from "ioredis";

import { thirdPartyConfig } from "@config";

const client = new Redis(thirdPartyConfig.REDIS.url, {
  maxRetriesPerRequest: null,
  retryStrategy: (times) => (times > 5 ? null : Math.min(times * 1000, 3000)),
  connectTimeout: 10000,
  lazyConnect: true,
  enableReadyCheck: true,
});

client.on("error", (err) => console.error("Redis error:", err));

async function initRedis() {
  await client.connect();
  console.log("Redis connected");
}

async function cacheSet(key: string, val: any, ttl = 60) {
  await client.set(key, JSON.stringify(val), "EX", ttl);
}

async function cacheGet(key: string) {
  const str = await client.get(key);
  return str ? JSON.parse(str) : null;
}

async function cacheDel(key: string) {
  await client.del(key);
}

async function shutdownRedis() {
  await client.quit();
  console.log("Redis disconnected");
}

export { cacheDel, cacheGet, cacheSet, initRedis, shutdownRedis };
