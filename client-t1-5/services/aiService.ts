
import { GoogleGenAI } from "@google/genai";

// Initialize the client using the environment variable as strictly required
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const AiService = {
  /**
   * Chat with Nexus AI
   */
  async chat(message: string, history: {role: string, parts: {text: string}[]}[], systemContext: string) {
    if (!apiKey) return "AI services are currently unavailable (Missing API Key).";
    try {
        const model = "gemini-3-flash-preview";
        const chat = ai.chats.create({
            model: model,
            config: {
                systemInstruction: systemContext,
            },
            history: history
        });
        const result = await chat.sendMessage({ message });
        return result.text;
    } catch (error) {
        console.error("AI Chat Error:", error);
        return "I'm having trouble connecting to the server right now. Please try again later.";
    }
  },

  /**
   * Generate Blog Post for Admin
   */
  async generateBlog(title: string) {
      if (!apiKey) throw new Error("Missing API Key");
      const model = "gemini-3-flash-preview";
      const prompt = `Write a professional, engaging, and SEO-friendly blog post for an international education consultancy based on the title: "${title}".
      
      Target Audience: Students looking to study abroad (Romania, Thailand, etc.) or workers looking for international jobs.
      Tone: Encouraging, informative, professional.
      Format: Plain text with clear paragraph breaks. 
      Length: About 300-400 words.`;
      
      const response = await ai.models.generateContent({
          model,
          contents: prompt
      });
      return response.text;
  },

  /**
   * Enhance Job Description for Admin
   */
  async enhanceDescription(text: string) {
      if (!apiKey) throw new Error("Missing API Key");
      const model = "gemini-3-flash-preview";
      const prompt = `Rewrite the following job description to be more professional, clearer, and appealing to international candidates. Keep specific details like salary and location unchanged, but improve the grammar and flow:
      
      "${text}"`;

      const response = await ai.models.generateContent({
          model,
          contents: prompt
      });
      return response.text;
  }
}
