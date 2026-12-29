import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({});
export async function generateResponse(query, context) {
  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: `Context:\n${context}\n\nQuestion: ${query}`,
    config: {
      systemInstruction:
        "Answer strictly from the provided Context. If the answer isn't there, say 'I don't have enough information in the provided documents.' Cite sources using [Source X].",
      temperature: 0.2,
    },
  });
  return response.text;
}
