import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveBM25 } from "./retrieveBM25.js";
import { retrieveChunks } from "./retrieveChunks.js";
import { RRF } from "./RRF.js";

const query = process.argv[2] || "who studied Pretoria High school";

// Dense Retrieval / Vector similarity search using embeddings
// keyword search - BM25
// parrallel processing
const [BM25Chunks, vectorChunks] = await Promise.all([
  retrieveBM25(query),
  createEmbeddings([query]).then(([embedding]) => retrieveChunks(embedding)),
]);
// RRF
const relevantChunks = RRF([vectorChunks, BM25Chunks], 3);
const context = buildContext(relevantChunks);

const response = await generateResponse(query, context);

console.log(response);
