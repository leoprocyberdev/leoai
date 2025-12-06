import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Role } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing in the environment variables.");
    }
    // Initialize with the key directly from env
    this.ai = new GoogleGenAI({ apiKey: apiKey });
  }

  public initChat(systemInstruction?: string) {
    this.chatSession = this.ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: systemInstruction || "You are Leo, a helpful, witty, and sophisticated AI assistant. You provide clear, concise, and accurate answers.",
      },
    });
  }

  public async *sendMessageStream(message: string): AsyncGenerator<string, void, unknown> {
    if (!this.chatSession) {
      this.initChat();
    }

    if (!this.chatSession) {
      throw new Error("Failed to initialize chat session.");
    }

    try {
      const result = await this.chatSession.sendMessageStream({ message });

      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        if (c.text) {
          yield c.text;
        }
      }
    } catch (error) {
      console.error("Error in sendMessageStream:", error);
      throw error;
    }
  }

  public resetChat() {
    this.initChat();
  }
}

export const geminiService = new GeminiService();