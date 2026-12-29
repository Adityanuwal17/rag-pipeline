import { readFile } from "node:fs/promises";

export async function loadDocument(filePath) {
  return readFile(filePath, "utf-8");
}
