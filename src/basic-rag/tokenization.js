const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "but",
  "by",
  "for",
  "if",
  "in",
  "into",
  "is",
  "it",
  "no",
  "not",
  "of",
  "on",
  "or",
  "such",
  "that",
  "the",
  "their",
  "then",
  "there",
  "these",
  "they",
  "this",
  "to",
  "was",
  "will",
  "with",
]);

/**
 * Tokenizes text consistently for BM25 indexing and querying.
 * @param {string} text
 * @param {object} options
 * @param {boolean} [options.removeStopwords=true]
 * @param {number} [options.minLength=2]
 * @returns {string[]}
 */
export function tokenizeForBM25(
  text,
  { removeStopwords = true, minLength = 2 } = {}
) {
  if (!text) return [];

  return (
    text
      .toLowerCase()
      // Normalize accents/diacritics (e.g., "café" -> "cafe")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      // Replace non-alphanumeric chars with spaces (keeps numbers/codes like "err404" or "v2")
      .replace(/[^a-z0-9]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter((token) => {
        if (token.length < minLength) return false;
        if (removeStopwords && STOPWORDS.has(token)) return false;
        return true;
      })
  );
}

// Example:
//console.log(tokenizeForBM25("How do I return an item with error-404?"));
// -> ["how", "do", "return", "item", "error", "404"]
