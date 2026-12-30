import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | undefined;

/* Created on first use, so a missing key only breaks the chat, not the server */
function getGemini() {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_AI_MODEL;

  if (!apiKey || !model) {
    throw new Error("GEMINI_API_KEY and GEMINI_AI_MODEL must be set.");
  }

  ai ??= new GoogleGenAI({ apiKey });
  return { ai, model };
}

export { getGemini };
