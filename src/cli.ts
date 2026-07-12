import * as readline from "readline";
import { chat } from "./services/chatService";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function startChat(): Promise<void> {
  console.log("\n🤖 Litera - Chat con Google AI");
  console.log("Escribe 'exit' para salir\n");

  const askQuestion = (): void => {
    rl.question("Tú: ", async (input: string) => {
      if (input.toLowerCase() === "exit") {
        console.log("\n👋 ¡Hasta luego!");
        rl.close();
        return;
      }

      try {
        const response = await chat(input);
        console.log(`\n🤖 AI: ${response}\n`);
      } catch (error) {
        console.error("Error:", error);
      }

      askQuestion();
    });
  };

  askQuestion();
}

startChat().catch(console.error);