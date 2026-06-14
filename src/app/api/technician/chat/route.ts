import { NextRequest } from "next/server";
import { app } from "@/services/ai/technician";
import { HumanMessage, AIMessage } from "@langchain/core/messages";

export async function POST(req: NextRequest) {
  try {
    const { messages, language, productId } = await req.json();
    
    // Convert generic messages to LangChain messages
    const langchainMessages = messages.map((m: any) => 
      m.role === "user" ? new HumanMessage(m.content) : new AIMessage(m.content)
    );

    const config = { configurable: { thread_id: "diagnostic-session" } };

    // Stream the graph execution
    const stream = await app.streamEvents({ 
      messages: langchainMessages,
      language: language || "English",
      productId: productId || ""
    }, { version: "v2", ...config });

    const encoder = new TextEncoder();
    
    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const event of stream) {
          // Send updates for probabilities (state updates from nodes)
          if (event.event === "on_chain_end" && event.name === "reasoningEngine") {
            const data = JSON.stringify({ type: "diagnostics", data: event.data.output.diagnostics });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
          
          if (event.event === "on_chain_end" && event.name === "analyzeInput") {
             const data = JSON.stringify({ type: "product", data: event.data.output.currentProduct });
             controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
          
          if (event.event === "on_chain_end" && event.name === "retrieveKnowledge") {
             const data = JSON.stringify({ type: "knowledge" });
             controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
          
          // Stream the final LLM response from generateResponse
          if (event.event === "on_chat_model_stream" && event.tags?.includes("seq:step:4")) {
            const chunk = event.data.chunk;
            if (chunk?.content) {
              const data = JSON.stringify({ type: "message", data: chunk.content });
              controller.enqueue(encoder.encode(`data: ${data}\n\n`));
            }
          }
        }
        controller.close();
      }
    });

    return new Response(readableStream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("AI Error:", error);
    return new Response(JSON.stringify({ error: "Diagnostic failed" }), { status: 500 });
  }
}
