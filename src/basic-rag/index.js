import { loadDocument } from "./loadDocument.js";
import { chunkDocument } from "./chunkDocument.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { storeEmbeddings } from "./storeEmbeddings.js";

const files = ["sam.txt", "dario.txt", "elon.txt"];

for (const [index, file] of files.entries()) {
  const filePath = `./src/docs/${file}`;
  console.log(`[${index + 1}/${files.length}] Processing ${file}`);
  const data = await loadDocument(filePath);
  const chunks = chunkDocument(data);
  console.log(`Created ${chunks.length} chunks`);
  if (!chunks.length) continue;

  const embeddings = await createEmbeddings(chunks, (done, total) => {
    if (done % 25 === 0 || done === total) {
      console.log(`Generated ${done}/${total} embeddings`);
    }
  });

  await storeEmbeddings(filePath, chunks, embeddings);
  console.log(`Stored ${embeddings.length} vectors for ${file}`);
}
