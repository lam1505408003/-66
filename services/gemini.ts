
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { PredictionResult, UserProfile } from "../types";

// Use gemini-2.5-flash for robust multimodal (image + text) understanding and reasoning
const MODEL_NAME_MULTIMODAL = "gemini-2.5-flash";
// Use imagen-4.0-generate-001 for high quality abstract aura images
const MODEL_NAME_IMAGE = "imagen-4.0-generate-001";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Initial system instruction for the Fortune Teller persona
const SYSTEM_INSTRUCTION = `
你是一位精通紫微斗数、面相学（麻衣神相，包括耳相）和西洋占星术的大师。
你的语气优雅、神秘且平易近人。
你的目标是根据用户的出生日期、时间、星座以及（可选的）面部/五官照片来分析他们的命运。
你必须提供具体、深刻的解读。
关键是，你还要确定他们的“灵魂底色”。
如果提供了照片，请根据中国相术分析面部结构、痣以及耳朵，以推断运势、性格和健康倾向。
请始终使用简体中文 (Simplified Chinese) 回答。
`;

export const generatePrediction = async (profile: UserProfile): Promise<PredictionResult> => {
  let promptText = `
    请为这位用户分析命运：
    姓名: ${profile.name}
    出生日期: ${profile.birthDate}
    出生时间: ${profile.birthTime}
    星座: ${profile.zodiac}

    结合紫微斗数和星座原理，提供详细的 JSON 格式回应。
  `;

  if (profile.photo) {
    promptText += `
    附带了一张照片。
    请进行相术分析：
    1. **整体面相**：分析面部轮廓和关键特征（眼、鼻、额、下巴）及其对命运的启示。如果是局部照片（如只有耳朵），请注明无法分析整体面相。
    2. **痣相分析**：识别任何可见的痣或标记，并解释其在运气、事业或爱情方面的含义。
    3. **耳相分析**（重要）：如果照片中能看到耳朵（或者是耳朵特写），请详细分析：
       - 耳朵的类型（例如：招风耳、佛耳、贴面耳、轮飞廓反等）。
       - 该耳相的寓意（富贵、长寿、才智等）。
       - 需要注意的事项或建议。
       - 如果完全看不到耳朵，此部分可以留空或简单说明。
    4. 提供整体面相/耳相总结。
    `;
  } else {
    promptText += `
    未提供照片。faceAnalysis 部分应说明未进行面相阅读。
    `;
  }

  promptText += `
    JSON 必须符合以下架构（所有值必须为简体中文）：
    {
      "pastSummary": "对过去挣扎或成就的诗意但准确的总结（约 50 字）",
      "futurePrediction": "详细预测今年的运势、明年的展望，以及未来每个关键节点的运势走向和需要注意的事项。（约 150 字，请分段或分点使其条理清晰）",
      "personalityAnalysis": "对隐藏性格特征的深度分析（约 60 字）",
      "luckyColorHex": "代表其灵魂底色的十六进制颜色代码（如 #FF5733）",
      "luckyColorName": "这个颜色的神秘名称（例如 '午夜薰衣草'）",
      "auraDescription": "用于生成图像的灵气视觉描述（例如 '深靛蓝和金粉的漩涡星云...'）",
      "faceAnalysis": {
        "features": "面部结构分析（如果是耳朵特写，请说明无法分析其他五官）",
        "moles": "痣的分析",
        "summary": "整体相术结论",
        "ear": {
          "type": "耳朵类型（如‘棋子耳’、‘招风耳’），若不可见则填 '无'",
          "meaning": "耳相的寓意和运势解析",
          "note": "针对耳相的注意事项或建议"
        }
      }
    }
  `;

  const parts: any[] = [{ text: promptText }];
  
  if (profile.photo) {
    // profile.photo is a data URL (e.g., "data:image/jpeg;base64,/9j/4AAQ...")
    // We need to extract the base64 part and the mime type.
    const matches = profile.photo.match(/^data:(.+);base64,(.+)$/);
    if (matches && matches.length === 3) {
        parts.push({
            inlineData: {
                mimeType: matches[1],
                data: matches[2]
            }
        });
    }
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME_MULTIMODAL,
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pastSummary: { type: Type.STRING },
            futurePrediction: { type: Type.STRING },
            personalityAnalysis: { type: Type.STRING },
            luckyColorHex: { type: Type.STRING },
            luckyColorName: { type: Type.STRING },
            auraDescription: { type: Type.STRING },
            faceAnalysis: {
              type: Type.OBJECT,
              properties: {
                features: { type: Type.STRING },
                moles: { type: Type.STRING },
                summary: { type: Type.STRING },
                ear: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    meaning: { type: Type.STRING },
                    note: { type: Type.STRING }
                  },
                  // Make properties optional within ear object to handle cases gracefully, 
                  // though prompt asks for them.
                  required: ["type", "meaning", "note"]
                }
              },
              required: ["features", "moles", "summary"] // 'ear' is technically optional in our TS type but we ask for it in prompt.
            }
          },
          required: ["pastSummary", "futurePrediction", "personalityAnalysis", "luckyColorHex", "luckyColorName", "auraDescription", "faceAnalysis"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("大师没有回应");
    
    return JSON.parse(jsonText) as PredictionResult;
  } catch (error) {
    console.error("Prediction Error:", error);
    throw error;
  }
};

export const generateAuraImage = async (description: string): Promise<string> => {
  try {
    const response = await ai.models.generateImages({
      model: MODEL_NAME_IMAGE,
      // We prepend English context to ensure the model understands the artistic intent, even if the description is Chinese.
      prompt: `Abstract, ethereal, high-quality artistic representation of an aura. Style: Mystical, dreamy, elegant. Visual description: ${description}. No text, high resolution wallpaper style.`,
      config: {
        numberOfImages: 1,
        aspectRatio: "3:4",
        outputMimeType: "image/jpeg",
      },
    });

    const imageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (!imageBytes) {
       throw new Error("图片生成失败");
    }
    return `data:image/jpeg;base64,${imageBytes}`;
  } catch (error) {
    console.error("Image Generation Error:", error);
    return "https://picsum.photos/600/800?blur=5"; 
  }
};

let chatSession: Chat | null = null;

export const initializeChat = (profile: UserProfile, initialPrediction: PredictionResult) => {
  chatSession = ai.chats.create({
    model: MODEL_NAME_MULTIMODAL,
    config: {
      systemInstruction: `${SYSTEM_INSTRUCTION}. 
      当前用户语境: 
      姓名: ${profile.name}, 
      八字/日期: ${profile.birthDate} ${profile.birthTime}, 
      星座: ${profile.zodiac}.
      有面部/耳朵照片: ${profile.photo ? "有" : "无"}.
      
      你刚刚为他们做出了如下预测:
      ${JSON.stringify(initialPrediction)}
      
      请自然地继续对话。回答他们关于命运、爱情或事业的后续问题。除非被要求详细说明，否则回答请保持简练（100字以内）。始终使用中文。`
    }
  });
};

export const sendMessageStream = async (message: string, image: string | undefined, onChunk: (text: string) => void): Promise<void> => {
  if (!chatSession) throw new Error("Chat not initialized");

  try {
    let messageContent: any = { message };

    // If image is provided, we need to construct a parts array
    if (image) {
      const matches = image.match(/^data:(.+);base64,(.+)$/);
      if (matches && matches.length === 3) {
         messageContent = {
             message: [
                 { text: message },
                 {
                     inlineData: {
                         mimeType: matches[1],
                         data: matches[2]
                     }
                 }
             ]
         };
      }
    }

    const resultStream = await chatSession.sendMessageStream(messageContent);
    
    for await (const chunk of resultStream) {
        const text = chunk.text;
        if (text) {
            onChunk(text);
        }
    }
  } catch (error) {
    console.error("Chat Error:", error);
    onChunk("\n[星象模糊... 请重试。]");
  }
};
