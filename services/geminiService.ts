import { GoogleGenAI } from "@google/genai";
import { ImageResolution, PhotoStyle } from "../types";

// Helper to get fresh client with latest env var
const getAiClient = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const STYLE_PROMPTS: Record<PhotoStyle, string> = {
  rustic: "Rustic style, dark wood background, moody chiaroscuro lighting, artisanal plating, warm tones, 85mm lens f/1.8",
  modern: "Bright and modern style, clean white marble background, soft natural daylight, minimalist plating, airy atmosphere, high key photography",
  social: "Social media aesthetic, top-down flat lay view, vibrant colors, pop art influence, harsh flash photography, trendy plating"
};

export const generateDishImage = async (
  dishName: string,
  dishDescription: string,
  style: PhotoStyle,
  resolution: ImageResolution
): Promise<string> => {
  const ai = getAiClient();
  
  const prompt = `Professional high-end food photography of ${dishName}. Description: ${dishDescription}. 
  Style direction: ${STYLE_PROMPTS[style]}. 
  Photorealistic, highly detailed, Michelin star presentation.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: {
        parts: [{ text: prompt }],
      },
      config: {
        imageConfig: {
          imageSize: resolution,
          aspectRatio: '4:3',
        },
      },
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

export const editDishImage = async (
  currentImageUrl: string,
  editInstruction: string
): Promise<string> => {
  const ai = getAiClient();
  
  // Extract base64 data (remove data:image/png;base64, prefix)
  const base64Data = currentImageUrl.split(',')[1];
  
  if (!base64Data) {
    throw new Error("Invalid base64 image data");
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/png',
            },
          },
          {
            text: `Edit this food image: ${editInstruction}. Maintain photorealism and high quality.`,
          },
        ],
      },
      // Config is minimal for editing as per instructions for flash-image
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No edited image returned");
  } catch (error) {
    console.error("Error editing image:", error);
    throw error;
  }
};