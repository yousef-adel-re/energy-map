
import { GoogleGenAI, Type } from "@google/genai";
import type { SimulatorResult } from '../types';

// Fix: Per Gemini API guidelines, initialize the client directly with process.env.API_KEY.
// The availability of the API key is assumed to be handled externally.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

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
