
import { GoogleGenAI } from "@google/genai";
import { Sale, Product } from "../types";

// Safety check for API Key
const API_KEY = process.env.API_KEY || '';

if (!API_KEY) {
    console.warn("Security Warning: Gemini API Key is missing. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const sanitizeInput = (str: string): string => {
    // Basic sanitization to prevent prompt injection or control character attacks
    return str.replace(/[^\w\s.,$-]/g, '').slice(0, 1000);
};

export const generateBusinessInsights = async (
  sales: Sale[],
  products: Product[],
  tenantName: string
): Promise<string> => {
  if (!API_KEY) {
    return "API Key configuration missing. Please check your environment variables.";
  }

  try {
    // Summarize data to avoid context limit overflow and sanitize
    const salesSummary = sales.slice(0, 20).map(s => 
      `Date: ${sanitizeInput(s.date)}, Total: ${s.total}, Method: ${sanitizeInput(s.paymentMethod)}`
    ).join('\n');

    const inventorySnapshot = products.slice(0, 10).map(p => 
      `${sanitizeInput(p.name)} (Stock: ${p.stock}, Price: ${p.price})`
    ).join('\n');

    const prompt = `
      You are an expert retail business analyst for ${sanitizeInput(tenantName)}.
      Analyze the following sales data and inventory snapshot.
      
      Sales Data (Sample):
      ${salesSummary}

      Inventory Snapshot (Sample):
      ${inventorySnapshot}

      Provide a concise 3-bullet point summary of actionable insights for the store manager.
      Focus on revenue trends and potential stock risks.
      Keep it professional and encouraging. Do not hallucinate data not present here.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate insights at this time.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "AI Service is temporarily unavailable. Please try again later.";
  }
};
