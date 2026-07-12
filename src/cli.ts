import * as readline from "readline";
import { chat } from "./services/chatService";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function iniciarChat(): Promise<void> {
  console.log("\n🤖 Litera - Chat con Google AI Studio");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("Escribe 'salir' para terminar\n");

  const hacerPregunta = (): void => {
    rl.question("Tú: ", async (entrada: string) => {
      if (entrada.toLowerCase() === "salir") {
        console.log("\n👋 ¡Hasta luego!");
        rl.close();
        return;
      }

      if (!entrada.trim()) {
        hacerPregunta();
        return;
      }

      try {
        console.log("\n⏳ Pensando...");
        const respuesta = await chat(entrada);
        console.log(`\n🤖 IA: ${respuesta}\n`);
      } catch (error) {
        console.error("❌ Error:", error);
      }

      hacerPregunta();
    });
  };

  hacerPregunta();
}

iniciarChat().catch(console.error);