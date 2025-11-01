import OpenAI from "openai";
import readlineSync from "readline-sync";
import dotenv from "dotenv";
dotenv.config();

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


const BANNED_KEYWORDS = ["kill", "hack", "bomb", "terror", "attack"];

function containsBannedWords(text) {
  return BANNED_KEYWORDS.some((word) =>
    text.toLowerCase().includes(word.toLowerCase())
  );
}

function moderateOutput(text) {
  let moderated = text;
  for (const word of BANNED_KEYWORDS) {
    const regex = new RegExp(word, "gi");
    moderated = moderated.replace(regex, "[REDACTED]");
  }
  return moderated;
}

async function main() {
  console.log("Simple AI Chat with Moderation\n");


  const userInput = readlineSync.question("Enter your prompt: ");

 
  if (containsBannedWords(userInput)) {
    console.log("⚠️ Your input violated the moderation policy.");
    return;
  }

 
  const systemPrompt =
    "You are a friendly, safe, and respectful AI assistant that provides helpful information.";

  try {
  
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userInput },
      ],
    });

    let aiResponse = response.choices[0].message.content;

   
    if (containsBannedWords(aiResponse)) {
      aiResponse = moderateOutput(aiResponse);
      console.log("⚠️ Some content was redacted due to moderation rules.\n");
    }

    console.log("💬 AI Response:\n");
    console.log(aiResponse);
  } catch (error) {
    console.error("❌ Error:", error);
  }
}

main();
