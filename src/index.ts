import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env.local" });

const apiKey = process.env.GOOGLE_AI_API_KEY;
const model = process.env.GOOGLE_AI_MODEL || "gemini-pro";

if (!apiKey) {
  throw new Error("GOOGLE_AI_API_KEY is not set in environment variables");
}

const client = new GoogleGenerativeAI(apiKey);

async function main() {
  try {
    console.log("🚀 Conectando con Google AI Studio...");
    console.log(`📦 Modelo: ${model}`);

    const generativeModel = client.getGenerativeModel({ model });

    const prompt = "¿Cuál es tu nombre y para qué sirves?";

    console.log(`\n📝 Pregunta: ${prompt}`);
    console.log("⏳ Esperando respuesta...\n");

    const result = await generativeModel.generateContent(prompt);
    const response = result.response;
    const text = response.text();

    console.log("✅ Respuesta de AI Studio:");
    console.log(text);
    console.log("\n🎉 ¡Conexión exitosa!");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

main();
