import { askAI } from "../utils/aiClient";

export async function chat(userMessage: string): Promise<string> {
  try {
    const response = await askAI(userMessage);
    return response;
  } catch (error) {
    throw new Error(`Chat error: ${error}`);
  }
}

export async function summarizeText(text: string): Promise<string> {
  const prompt = `Resume el siguiente texto en 3 puntos clave:\n\n${text}`;
  return await askAI(prompt);
}

export async function translateText(text: string, language: string): Promise<string> {
  const prompt = `Traduce el siguiente texto al ${language}:\n\n${text}`;
  return await askAI(prompt);
}