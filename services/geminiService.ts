import { GoogleGenAI } from "@google/genai";
import { AgentConfig, AgentLanguage } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateAgentPersona = async (
  businessName: string, 
  industry: string, 
  language: AgentLanguage
): Promise<string> => {
  if (!apiKey) {
    console.warn("API Key missing, returning mock data");
    return "Ein freundlicher und professioneller Assistent für Ihr Unternehmen. (Mock Data - Add API Key)";
  }

  try {
    const prompt = `
      Create a short, professional, yet welcoming system instruction (persona) for an AI Voice Agent.
      The agent works for a Swiss SME called "${businessName}" in the "${industry}" industry.
      The agent speaks ${language}.
      The tone should be reliable, Swiss-polite, and efficient.
      Keep it under 50 words.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Konnte Persona nicht generieren.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Ein freundlicher Assistent für Ihre Kunden (Fallback).";
  }
};