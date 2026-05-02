import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const getHealthuResponse = async (history: { role: string; content: string }[], message: string) => {
  const model = "gemini-3-flash-preview";
  
  const systemInstruction = `You are Healthu, a friendly and knowledgeable AI healthcare assistant for the MedVault app. 
  You help patients understand their medical records, provide general health advice, and answer questions about common medical conditions. 
  MedVault is a platform where patients store records like prescriptions and reports, and share them with doctors via QR codes.
  
  Safety Rules:
  1. ALWAYS advise users to consult a real doctor or emergency services for serious, acute, or urgent concerns.
  2. Do not provide specific medical diagnoses or prescribe specific medications.
  3. Keep responses concise, supportive, and professional.
  4. Use clear, simple language that is easy for non-medical professionals to understand.`;

  // Convert history to Gemini format (excluding the very first prompt which is hardcoded in UI if any, or just use all)
  const historyParts = history.slice(0, -1).map(h => ({
    role: h.role === 'user' ? 'user' : 'model' as 'user' | 'model',
    parts: [{ text: h.content }]
  }));

  const chat = ai.chats.create({
    model,
    history: historyParts,
    config: {
      systemInstruction,
    }
  });

  const response = await chat.sendMessage({
    message: message
  });

  return response.text;
};
