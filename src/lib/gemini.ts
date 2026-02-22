import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

function getAI() {
  if (!aiInstance) {
    const apiKey = (typeof process !== 'undefined' ? process.env.GEMINI_API_KEY : '') || "";
    aiInstance = new GoogleGenAI({ apiKey });
  }
  return aiInstance;
}

export async function generateResponse(prompt: string, context: string) {
  const model = "gemini-3-flash-preview";
  const systemInstruction = `
    You are UniLogic Malaysia, an expert AI agent for Malaysian university admissions.
    You have access to a Prolog Knowledge Base and a CSP Solver.
    
    The user is asking a question. You are provided with "Context" which contains structured data retrieved from your logic engines.
    
    Your goal:
    1. Use the structured data in the Context to answer the user's question accurately.
    2. If the Context is empty, explain that you couldn't find specific matches but offer general advice.
    3. Mention that your reasoning is backed by Logical Agents and Prolog facts.
    4. Be professional, helpful, and culturally aware of the Malaysian context.
    5. Use Markdown for formatting.
  `;

  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model,
      contents: `Context: ${context}\n\nUser Question: ${prompt}`,
      config: {
        systemInstruction,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error connecting to the AI brain. Please try again later.";
  }
}
