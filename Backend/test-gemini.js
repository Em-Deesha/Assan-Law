import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

async function test() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: 'Hello!'
    });
    console.log("SUCCESS:", response.text);
  } catch (err) {
    console.error("RAW ERROR:", JSON.stringify(err, Object.getOwnPropertyNames(err), 2));
  }
}
test();
