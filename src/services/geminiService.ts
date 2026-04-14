import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

export const getGeminiResponse = async (prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) => {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  // Use gemini-3-flash-preview for fast and smart responses
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are a helpful, creative, and highly intelligent AI assistant. You provide clear, concise, and accurate information. Use markdown for formatting when appropriate.",
    },
    history: history,
  });

  const response: GenerateContentResponse = await chat.sendMessage({ message: prompt });
  return response.text;
};

export const getGeminiStream = async (prompt: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) => {
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not set in the environment.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction: "You are a helpful, creative, and highly intelligent AI assistant. You provide clear, concise, and accurate information. Use markdown for formatting when appropriate.",
    },
    history: history,
  });

  return await chat.sendMessageStream({ message: prompt });
};
