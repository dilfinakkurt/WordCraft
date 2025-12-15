import { GoogleGenAI, Type } from "@google/genai";
import { ChartData, DocAnalysis, MagicActionType, Source } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are WordCraft, an advanced AI writing assistant integrated into a modern document editor.
- Your goal is to help users write faster, better, and with more confidence.
- You are professional, efficient, and precise.
- You MUST output in Turkish by default unless the user explicitly asks for another language.
- You have access to Google Search to fact-check or gather data when requested.
- When asked to generate templates (like CV, Blog, Memo), format them with clear HTML structure (h1, h2, ul, etc.).
`;

export const GeminiService = {
  /**
   * Standard Chat with optional Grounding
   */
  async generateChatResponse(
    history: { role: string; text: string }[],
    newMessage: string,
    context?: string,
    useSearch?: boolean
  ): Promise<{ text: string, sources?: Source[] }> {
    try {
      const model = "gemini-2.5-flash"; 
      
      let prompt = newMessage;
      if (context) {
        prompt = `REFERENCED CONTENT:\n"${context}"\n\nUSER REQUEST: ${newMessage}`;
      }
      
      const config: any = { 
        systemInstruction: SYSTEM_INSTRUCTION 
      };

      if (useSearch) {
        config.tools = [{ googleSearch: {} }];
      }
      
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: config,
      });

      const text = response.text || "Yanıt oluşturulamadı.";
      
      let sources: Source[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) {
            sources.push({
              title: chunk.web.title || "Web Kaynağı",
              uri: chunk.web.uri
            });
          }
        });
      }

      return { text, sources: sources.length > 0 ? sources : undefined };
    } catch (error) {
      console.error("Chat Error:", error);
      throw error;
    }
  },

  /**
   * Magic Edit for selected text
   */
  async magicEdit(text: string, action: MagicActionType): Promise<string> {
    try {
      const model = "gemini-2.5-flash";
      let instruction = "";

      switch (action) {
        case 'fix_grammar': instruction = "Yazım ve dilbilgisi hatalarını düzelt. Orijinal anlamı koru. Yanıt sadece düzeltilmiş metin olsun."; break;
        case 'make_professional': instruction = "Bu metni daha profesyonel, kurumsal ve akıcı bir dille yeniden yaz. Yanıt sadece yeni metin olsun."; break;
        case 'make_shorter': instruction = "Bu metni tek bir paragraf veya cümle halinde özetle/kısalt. Yanıt sadece kısaltılmış metin olsun."; break;
        case 'translate_en': instruction = "Translate this text to English."; break;
        case 'summarize_selection': instruction = "Bu seçimi madde işaretleri (bullet-points) ile özetle."; break;
      }

      const prompt = `TALİMAT: ${instruction}\n\nİŞLENECEK METİN:\n"${text}"\n\nÇIKTI (Sadece sonuç, ekstra konuşma yok):`;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
      });

      return response.text || text;
    } catch (error) {
      console.error("Magic Edit Error:", error);
      throw error;
    }
  },

  /**
   * Analyze entire document
   */
  async analyzeDocument(text: string): Promise<DocAnalysis> {
    try {
      const model = "gemini-2.5-flash";
      const prompt = `Aşağıdaki metni analiz et.
      Metin: "${text.substring(0, 10000)}" 
      
      Aşağıdaki özelliklere sahip bir JSON döndür (Değerler TÜRKÇE olmalıdır):
      - summary (string, en fazla 50 kelime, metnin Türkçe özeti)
      - keywords (string dizisi, en fazla 5 adet, Türkçe anahtar kelimeler)
      - sentiment (Sadece şunlardan biri olmalı: 'Positive', 'Neutral', 'Negative')
      - readingTime (string, örn: "2 dk")`;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
              sentiment: { type: Type.STRING, enum: ['Positive', 'Neutral', 'Negative'] },
              readingTime: { type: Type.STRING },
            },
            required: ['summary', 'keywords', 'sentiment', 'readingTime']
          },
        },
      });

      return JSON.parse(response.text || "{}") as DocAnalysis;
    } catch (error) {
      throw error;
    }
  },

  /**
   * Image Gen
   */
  async generateImage(prompt: string): Promise<string> {
    try {
      const model = "gemini-2.5-flash-image";
      // Ensure the prompt is treated as an image generation request clearly
      const enhancedPrompt = `Generate an image based on this description: ${prompt}`;
      const response = await ai.models.generateContent({ model, contents: enhancedPrompt });
      for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
      throw new Error("Görsel oluşturulamadı.");
    } catch (error) {
      throw error;
    }
  },

  /**
   * Chart Gen
   */
  async generateChartData(text: string): Promise<ChartData> {
    try {
      const model = "gemini-2.5-flash";
      const prompt = `Şu metindeki verileri analiz et: "${text}". 
      Başlık (title), grafik tipi (type: bar, pie, line) ve veri dizisi (data) içeren bir JSON döndür.
      Veri nesneleri 'name' ve 'value' içermelidir. Başlık Türkçe olsun.`;
      
      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              type: { type: Type.STRING, enum: ["bar", "pie", "line"] },
              data: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: { name: { type: Type.STRING }, value: { type: Type.NUMBER } },
                  required: ["name", "value"],
                },
              },
            },
            required: ["title", "type", "data"],
          },
        },
      });
      return JSON.parse(response.text || "{}") as ChartData;
    } catch (error) {
      throw error;
    }
  }
};