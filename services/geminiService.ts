// ملف: geminiService.ts (النسخة النهائية بعد التعديل)
import { GoogleGenAI, Type } from "@google/genai";
import type { SimulatorResult } from '../types';

// استخدام المتغير العام الموضوع في index.html أو الرجوع لـ process.env في حالة التطوير المحلي
const apiKey = (window as any).GEMINI_API_KEY || process.env.API_KEY; 

const ai = new GoogleGenAI({ apiKey: apiKey });

export const getEnergyAnalysis = async (solarPanels: number, windTurbines: number): Promise<SimulatorResult | null> => {
  // Fix: Simplified prompt. Instructions for JSON output are redundant when using responseSchema.
  const prompt = `
    You are an expert energy analyst for Egypt.
    Based on the following inputs, provide a detailed analysis.

    Inputs:
    - Number of Solar Panels: ${solarPanels}
    - Number of Wind Turbines: ${windTurbines}

    Assume average Egyptian solar irradiance and wind speeds.
    - Average solar panel capacity: 400W
    - Average wind turbine capacity: 2.5MW
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            expectedAnnualProductionMWh: { type: Type.NUMBER },
            co2EmissionsAvoidedTons: { type: Type.NUMBER },
            homesPowered: { type: Type.NUMBER },
            analysisText: {
              type: Type.OBJECT,
              properties: {
                en: { type: Type.STRING },
                ar: { type: Type.STRING },
              },
            },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const result: SimulatorResult = JSON.parse(jsonString);
    return result;

  } catch (error) {
    console.error("Error fetching analysis from Gemini:", error);
    return null;
  }
};