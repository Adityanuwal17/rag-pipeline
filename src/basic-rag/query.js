import { buildContext } from "./buildContext.js";
import { createEmbeddings } from "./createEmbeddings.js";
import { generateResponse } from "./generateResponse.js";
import { retrieveChunks } from "./retrieveChunks.js";

const query = "who created Anthropic and who were the co founders?";

const [embedding] = await createEmbeddings([query]);

const retrievedChunks = await retrieveChunks(embedding);

const context = buildContext(retrievedChunks);

const response = await generateResponse(query, context);

console.log(response);
