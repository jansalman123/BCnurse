
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini Client
export const getGeminiClient = () => {
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

// --- Models ---
const MODEL_CHAT = 'gemini-3-pro-preview';
const MODEL_VISION = 'gemini-3-pro-preview';
const MODEL_IMAGE_EDIT = 'gemini-2.5-flash-image';
const MODEL_MAPS = 'gemini-2.5-flash';

// --- Chat Service ---
export const createChatSession = (systemInstruction: string) => {
  const ai = getGeminiClient();
  return ai.chats.create({
    model: MODEL_CHAT,
    config: { systemInstruction }
  });
};

// --- Vision Service (Analyze) ---
export const analyzeImage = async (
  base64Image: string, 
  mimeType: string, 
  prompt: string
): Promise<string> => {
  const ai = getGeminiClient();
  
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_VISION,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          { text: prompt }
        ]
      }
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Vision Analysis Error:", error);
    throw error;
  }
};

// --- Image Edit Service (Nano Banana) ---
export const editImage = async (
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<{ text?: string, imageUrl?: string }> => {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: MODEL_IMAGE_EDIT,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
    });

    let resultText = '';
    let resultImageUrl = '';

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          resultImageUrl = `data:image/png;base64,${part.inlineData.data}`;
        } else if (part.text) {
          resultText += part.text;
        }
      }
    }

    return { text: resultText, imageUrl: resultImageUrl };

  } catch (error) {
    console.error("Image Edit Error:", error);
    throw error;
  }
};

// --- Maps Grounding Service ---
export const findProvidersNearLocation = async (location: string): Promise<GenerateContentResponse> => {
  const ai = getGeminiClient();
  
  return ai.models.generateContent({
    model: MODEL_MAPS,
    contents: `Find postpartum care clinics, midwifery groups, or OB/GYN clinics near ${location}, British Columbia. 
    List at least 3 clinical options with their approximate distance from ${location}. 
    For each, describe their services briefly. 
    Focus on providers that support the "Day 2 to Week 6" care window.`,
    config: {
      tools: [{ googleMaps: {} }],
    },
  });
};
