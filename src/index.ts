import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const apiKey = process.env.GOOGLE_AI_API_KEY;
const modelo = process.env.GOOGLE_AI_MODEL || "gemini-1.5-flash";

if (!apiKey) {
  throw new Error("GOOGLE_AI_API_KEY no está configurada en variables de entorno");
}

const client = new GoogleGenerativeAI(apiKey);

async function main() {
  try {
    console.log("\n🚀 Conectando con Google AI Studio...");
    console.log(`📦 Modelo: ${modelo}`);

    const modeloGenerativo = client.getGenerativeModel({ model: modelo });

    const pregunta = "¿Cuál es tu nombre y para qué sirves?";

    console.log(`\n📝 Pregunta: ${pregunta}`);
    console.log("⏳ Esperando respuesta...\n");

    const resultado = await modeloGenerativo.generateContent(pregunta);
    const respuesta = resultado.response;
    const texto = respuesta.text();

    console.log("✅ Respuesta de AI Studio:");
    console.log(texto);
    console.log("\n🎉 ¡Conexión exitosa!");

  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

main();