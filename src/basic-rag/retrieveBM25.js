import { chunkDocument } from "./chunkDocument.js";
import { DOCUMENT_PATHS } from "./config.js";
import { loadDocument } from "./loadDocument.js";
import { tokenizeForBM25 } from "./tokenization.js";

export async function retrieveBM25(query) {
  // load Documents
  const chunks = [];
  for (const filePath of DOCUMENT_PATHS) {
    const paragraphs = chunkDocument(await loadDocument(filePath));
    for (const [index, text] of paragraphs.entries()) {
      chunks.push({
        payload: {
          text,
          filePath,
          paragraphIndex: index + 1,
        },
        tokens: tokenizeForBM25(text), // tokenization
      });
    }
  }

  // for each query term - "Refund recorded course"
  // tokenize query and for each term calculate term frequency
  const queryTerms = tokenizeForBM25(query); // get relevant terms

  // find out the weight for each term. Find out the IDF score
  const N = chunks.length; // number of chunks
  const termWeights = queryTerms.map((term) => {
    // calculate IDF score
    const df = chunks.filter(({ tokens }) => tokens.includes(term)).length;
    const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
    return {
      term,
      idf,
    };
  });
  // for each chunk - length normalization + BM25 score
  const k1 = 1.2;
  const b = 0.75;
  // Average length of tokens per chunk
  const totalTokens = chunks.reduce(
    (sum, chunk) => chunk.tokens.length + sum,
    0
  );
  const avgdl = totalTokens / chunks.length;
  const scoredChunks = chunks.map(({ payload, tokens }) => {
    let score = 0;
    for (const { term, idf } of termWeights) {
      const tf = tokens.filter((token) => token === term).length;
      const d = tokens.length;
      const lengthNorm = 1 - b + (b * d) / avgdl;
      score += (idf * (tf * (k1 + 1))) / (tf + k1 * lengthNorm);
    }
    return { payload, score };
  });

  return scoredChunks
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}
