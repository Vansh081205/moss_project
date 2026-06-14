import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ChatOpenAI } from "@langchain/openai";
import { HumanMessage, SystemMessage } from "@langchain/core/messages";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { text, language } = await req.json();
    if (!text) {
      return NextResponse.json({ message: "No transcription text provided" }, { status: 400 });
    }

    let spokenResponse = "I hear you. Let me check the troubleshooting steps. Please check if your power source is plugged in correctly.";
    
    // Attempt OpenAI to generate a short, voice-friendly response
    if (process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.includes("your_")) {
      try {
        const llm = new ChatOpenAI({ modelName: "gpt-4o", temperature: 0.2 });
        const systemPrompt = `You are a Voice Technician. Keep your responses extremely concise, friendly, and clear (1-2 sentences maximum). 
        Guide the user through hands-free debugging. 
        Respond in the selected language: ${language || "English"}.`;

        const response = await llm.invoke([
          new SystemMessage(systemPrompt),
          new HumanMessage(text)
        ]);
        spokenResponse = response.content.toString();
      } catch (err) {
        console.warn("Voice LLM failed, using default response.");
      }
    } else {
      // Localized offline defaults
      const lang = (language || "English").toLowerCase();
      if (lang.includes("hindi")) {
        spokenResponse = "मुझे आपकी समस्या समझ आ रही है। कृपया जांचें कि क्या पावर केबल ठीक से जुड़ी हुई है।";
      } else if (lang.includes("punjabi")) {
        spokenResponse = "ਮੈਨੂੰ ਤੁਹਾਡੀ ਸਮੱਸਿਆ ਸਮਝ ਆ ਰਹੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਪਾਵਰ ਪਲੱਗ ਚੈੱਕ ਕਰੋ।";
      } else if (lang.includes("tamil")) {
        spokenResponse = "உங்கள் மின்சார இணைப்பைச் சரிபார்க்கவும். சுவிட்ச் ஆன் செய்யப்பட்டுள்ளதா என்பதை உறுதிப்படுத்தவும்.";
      }
    }

    return NextResponse.json({
      spokenResponse,
      timestamp: new Date().toISOString()
    }, { status: 200 });

  } catch (error: any) {
    console.error("Voice route error:", error);
    return NextResponse.json({ message: "Failed to process voice command" }, { status: 500 });
  }
}
