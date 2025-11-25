import { GoogleGenAI } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

const getClient = () => {
  if (!aiClient) {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      console.error("API_KEY is missing in environment variables.");
      throw new Error("API Key missing");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

export const polishContent = async (content: string): Promise<string> => {
  try {
    const client = getClient();
    const model = 'gemini-2.5-flash';
    
    // Updated prompt for Chinese context
    const prompt = `你是一位专业的文档编辑。请改进以下 Markdown 文本的清晰度、语法和流畅度。
    不要改变原意。
    保持 Markdown 结构（标题、列表、粗体等）。
    仅返回润色后的 Markdown 内容。
    
    输入内容:
    ${content}`;

    const response = await client.models.generateContent({
      model,
      contents: prompt,
    });

    return response.text || content;
  } catch (error) {
    console.error("Gemini Polish Error:", error);
    throw error;
  }
};

export const generateContinuation = async (content: string): Promise<string> => {
    try {
      const client = getClient();
      const model = 'gemini-2.5-flash';
      
      // Updated prompt for Chinese context
      const prompt = `你是一位乐于助人的写作助手。请自然地续写以下文本，增加约 1-2 段相关内容。保持原有的风格和 Markdown 格式。
      
      当前文本:
      ${content}`;
  
      const response = await client.models.generateContent({
        model,
        contents: prompt,
      });
  
      return response.text || "";
    } catch (error) {
      console.error("Gemini Generation Error:", error);
      throw error;
    }
  };