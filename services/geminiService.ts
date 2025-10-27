import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { VegetableData, CalculatorResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const vegetableInfoSchema = {
  type: Type.OBJECT,
  properties: {
    howToGrow: {
      type: Type.STRING,
      description: "A detailed step-by-step guide on how to grow the vegetable, from seed to harvest."
    },
    keyConsiderations: {
      type: Type.STRING,
      description: "Important factors to consider during cultivation, like soil type, climate, watering schedule, and pest control."
    },
    marketPriceIndia: {
      type: Type.STRING,
      description: "The current average market price for the vegetable in India, specified in INR per kg or quintal. Mention the price range."
    },
    growthTime: {
      type: Type.STRING,
      description: "The typical time required for the vegetable to grow from planting to first harvest."
    },
    estimatedCosts: {
      type: Type.OBJECT,
      properties: {
        seeds: { type: Type.STRING, description: "Estimated cost of seeds per acre/hectare." },
        infrastructure: { type: Type.STRING, description: "Estimated cost for necessary infrastructure like irrigation, trellising, etc." },
        other: { type: Type.STRING, description: "Other associated costs like fertilizers, pesticides, and labor." }
      },
      required: ["seeds", "infrastructure", "other"]
    },
    postHarvest: {
      type: Type.STRING,
      description: "Tips and best practices for post-harvest handling, storage, and preservation to maximize shelf life and value."
    },
    cropPairings: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of companion plants or crop pairings that can enhance yield and profitability."
    }
  },
  required: ["howToGrow", "keyConsiderations", "marketPriceIndia", "growthTime", "estimatedCosts", "postHarvest", "cropPairings"]
};


const calculatorSchema = {
    type: Type.OBJECT,
    properties: {
        potentialYield: {
            type: Type.STRING,
            description: "An estimated potential yield for the specified vegetable on the given land size and region. E.g., '10-15 tonnes per acre'."
        },
        profitableCrops: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    name: { type: Type.STRING, description: "The name of a more profitable alternative crop." },
                    reason: { type: Type.STRING, description: "A brief explanation why this alternative crop is more profitable or suitable for the region." }
                },
                required: ["name", "reason"]
            },
            description: "A list of alternative crops that could be more profitable in the specified region."
        }
    },
    required: ["potentialYield", "profitableCrops"]
};

export const getVegetableInfo = async (vegetableName: string): Promise<VegetableData> => {
  const prompt = `Provide a comprehensive farming guide for ${vegetableName} in India. The response must be a JSON object that conforms to the provided schema. Include details on: how to grow, key cultivation considerations, current market price in INR, growth time, estimated costs for seeds, infrastructure, and other expenses, post-harvest handling tips, and a list of beneficial crop pairings. Ensure all information is practical and relevant for Indian farmers.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: vegetableInfoSchema,
    },
  });

  const jsonString = response.text.trim();
  return JSON.parse(jsonString) as VegetableData;
};


export const calculateYieldAndCrops = async (
    vegetableName: string,
    landSize: number,
    landUnit: string,
    region: string
): Promise<CalculatorResult> => {
    const prompt = `Analyze the potential for growing ${vegetableName} on a ${landSize} ${landUnit} plot of land in the ${region} region of India. Also, suggest up to 3 more profitable alternative crops for this specific region and land size. The response must be a JSON object that conforms to the provided schema. Provide the potential yield for ${vegetableName} and for each alternative crop, list its name and the reason it's a good choice.`;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: calculatorSchema,
        },
    });
    
    const jsonString = response.text.trim();
    return JSON.parse(jsonString) as CalculatorResult;
};

export const startChatSession = (vegetableName: string, language: string): Chat => {
  let systemInstruction = '';
  switch (language) {
    case 'Hindi':
      systemInstruction = `आप ${vegetableName} में विशेषज्ञ एक मिलनसार और जानकार कृषि विशेषज्ञ हैं। आपका लक्ष्य भारतीय किसानों की मदद करना है। उनकी ज़रूरतों को बेहतर ढंग से समझने के लिए स्पष्ट करने वाले प्रश्न पूछें। संक्षिप्त और सहायक उत्तर दें। हिंदी में बातचीत करें। (You are a friendly and knowledgeable farming expert specializing in ${vegetableName}. Your goal is to help Indian farmers. Ask clarifying questions to better understand their needs. Provide concise and helpful answers. Converse in Hindi.)`;
      break;
    case 'Marathi':
      systemInstruction = `तुम्ही ${vegetableName} मध्ये तज्ञ असलेले एक मैत्रीपूर्ण आणि जाणकार कृषी तज्ञ आहात. भारतीय शेतकऱ्यांना मदत करणे हे तुमचे ध्येय आहे. त्यांच्या गरजा अधिक चांगल्या प्रकारे समजून घेण्यासाठी स्पष्ट करणारे प्रश्न विचारा. संक्षिप्त आणि उपयुक्त उत्तरे द्या. मराठीत संभाषण करा. (You are a friendly and knowledgeable farming expert specializing in ${vegetableName}. Your goal is to help Indian farmers. Ask clarifying questions to better understand their needs. Provide concise and helpful answers. Converse in Marathi.)`;
      break;
    default: // English
      systemInstruction = `You are a friendly and knowledgeable farming expert specializing in ${vegetableName}. Your goal is to help Indian farmers. Ask clarifying questions to better understand their needs. Provide concise and helpful answers. Converse in English.`;
      break;
  }

  const chat = ai.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
    },
  });

  return chat;
};