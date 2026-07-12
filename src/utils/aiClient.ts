import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const apiKey = process.env.GOOGLE_AI_API_KEY;
if (!apiKey) throw new Error("GOOGLE_AI_API_KEY not set");

export const client = new GoogleGenerativeAI(apiKey);

export async function askAI(prompt: string): Promise<string> {
  const model = client.getGenerativeModel({ model: "gemini-pro" });
  const result = await model.generateContent(prompt);
  return result.response.text();
}