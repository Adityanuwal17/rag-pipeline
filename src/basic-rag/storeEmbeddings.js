import "dotenv/config";
import { QdrantClient } from "@qdrant/js-client-rest";
import { randomUUID } from "node:crypto";
if (!process.env.QDRANT_HOST || !process.env.QDRANT_API_KEY) {
  throw new Error(
    "Set QDRANT_HOST and QDRANT_API_KEY in .env before indexing."
  );
}

const client = new QdrantClient({
  url: process.env.QDRANT_HOST,
  apiKey: process.env.QDRANT_API_KEY,
});

const { exists } = await client.collectionExists("people");

if (!exists) {
  await client.createCollection("people", {
    vectors: { size: 1536, distance: "Cosine" },
  });
}

export async function storeEmbeddings(filePath, chunks, embeddings) {
  const points = chunks.map((chunk, index) => ({
    id: randomUUID(),
    vector: embeddings[index],
    payload: {
      text: chunk,
      filePath: filePath,
      paragraphIndex: index + 1,
    },
  }));

  await client.upsert("people", { points });
}
