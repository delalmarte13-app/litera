import { askAI } from "../utils/aiClient";

export async function chat(userMessage: string): Promise<string> {
  try {
    const response = await askAI(userMessage);
    return response;
  } catch (error) {
    throw new Error(`Error en chat: ${error}`);
  }
}

export async function resumirTexto(texto: string): Promise<string> {
  const prompt = `Resume el siguiente texto en 3 puntos clave:\n\n${texto}`;
  return await askAI(prompt);
}

export async function traducirTexto(texto: string, idioma: string): Promise<string> {
  const prompt = `Traduce el siguiente texto al ${idioma}:\n\n${texto}`;
  return await askAI(prompt);
}