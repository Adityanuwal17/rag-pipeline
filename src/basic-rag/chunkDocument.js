export function chunkDocument(text) {
  const paragraphs = text.split(/\r?\n[ \t]*\r?\n/);
  const chunks = [];
  const chunkSize = 1000;
  const overlap = 150;

  for (const paragraph of paragraphs) {
    const content = paragraph.trim();
    for (let start = 0; start < content.length; start += chunkSize - overlap) {
      const end = start + chunkSize;
      const chunk = content.slice(start, end);
      if (chunk.trim()) chunks.push(chunk);
      if (end >= content.length) break;
    }
  }
  return chunks;
}
