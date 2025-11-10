
import { GoogleGenAI } from "@google/genai";

// Assume process.env.API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const getSecurityTip = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Provide a single, short, and impactful cybersecurity tip related to QR codes, for a futuristic app called QR Shield. The tip should be easy for a non-technical person to understand. Do not use markdown formatting. Keep it to one sentence.',
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching security tip:", error);
    // Provide a sensible default in case of an API error
    return "Be cautious of QR codes in public places; they can be tampered with. Always verify the source.";
  }
};
