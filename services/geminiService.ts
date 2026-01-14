
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeReviewSentiment = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Analyze the sentiment of this customer review. Determine if it's positive (4-5 stars) or negative/neutral (1-3 stars). Also, suggest a more "SEO-friendly" version of the review if it's positive, incorporating keywords like "best restaurant", "great service", and "delicious food".
      
      Review: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isPositive: { type: Type.BOOLEAN },
            sentimentScore: { type: Type.NUMBER, description: "0 to 1 score" },
            seoOptimizedVersion: { type: Type.STRING },
            keyKeywords: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["isPositive", "sentimentScore", "seoOptimizedVersion"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return null;
  }
};
