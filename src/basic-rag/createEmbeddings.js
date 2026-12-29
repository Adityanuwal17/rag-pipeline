import { waitForBudget } from "./rateLimiter.js";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { setTimeout as delay } from "node:timers/promises";

dotenv.config();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function embedChunk(chunk) {
  for (let attempt = 0; ; attempt++) {
    await waitForBudget(chunk);
    try {
      const response = await ai.models.embedContent({
        model: "gemini-embedding-2",
        contents: chunk,
        config: { outputDimensionality: 1536 },
      });
      return response.embeddings[0].values;
    } catch (error) {
      if (attempt >= 3) throw error;
      const code = error.cause?.code ?? error.code;
      const transient = ["ETIMEDOUT", "ECONNRESET", "UND_ERR_CONNECT_TIMEOUT"].includes(code);
      const retry = error.status === 429 && error.message?.match(/retry in (\d+(?:\.\d+)?)s/i);
      if (!retry && !transient) throw error;

      const seconds = retry ? Math.ceil(Number(retry[1])) + 1 : 2 ** (attempt + 1);
      const reason = retry ? "rate limit reached" : code;
      console.warn(`Gemini ${reason}. Retrying this chunk in ${seconds}s (${attempt + 1}/3).`);
      await delay(seconds * 1000);
    }
  }
}

export async function createEmbeddings(chunks, onProgress) {
  const embeddings = [];
  for (const chunk of chunks) {
    embeddings.push(await embedChunk(chunk));
    onProgress?.(embeddings.length, chunks.length);
  }
  return embeddings;
}
