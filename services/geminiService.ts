import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeFoodImage(base64Image: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            { text: "Analyze this food image. Detect the food type, estimate the quantity (e.g., '5kg', '10 meals'), and give a freshness score from 1-10. Return strictly in JSON format: { \"detectedType\": string, \"estimatedQuantity\": string, \"freshnessScore\": number }" },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.split(',')[1] || base64Image
              }
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return null;
  }
}

export async function generateImpactStory(donation: any) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, heartwarming impact story (2 sentences) for a donation of ${donation.quantity} of ${donation.foodType}. Mention how many families it might help and the CO2 reduction (estimate based on food waste prevention).`
    });
    return response.text;
  } catch (error) {
    console.error("Story generation failed:", error);
    return "Your donation is making a real difference in the community!";
  }
}
