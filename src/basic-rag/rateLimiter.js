import { setTimeout as delay } from "node:timers/promises";

// Shared across documents and retries in this process.
const requests = [];
const tokenLimit = 25_000;
const requestLimit = 60; // Local pacing target, adjustable to your project quota.
const windowMs = 60_000;

export async function waitForBudget(text) {
  // Rough estimate for English prose.
  const tokens = Math.ceil(text.length / 4);
  if (tokens > tokenLimit) throw new Error("Chunk exceeds the minute budget");

  while (true) {
    const now = Date.now();
    while (requests.length && requests[0].time <= now - windowMs) {
      requests.shift();
    }
    const used = requests.reduce((sum, request) => sum + request.tokens, 0);
    if (requests.length < requestLimit && used + tokens <= tokenLimit) {
      requests.push({ time: now, tokens });
      return;
    }

    const wait = requests[0].time + windowMs - now;
    console.log(`Embedding budget reached. Waiting ${Math.ceil(wait / 1000)}s.`);
    await delay(wait);
  }
}
