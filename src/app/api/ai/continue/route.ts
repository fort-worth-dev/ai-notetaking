import { anthropic, AI_MODEL } from "@/lib/ai/client";
import {
  CONTINUE_SYSTEM_PROMPT,
  createContinuePrompt,
} from "@/lib/ai/prompts";
import { StreamingTextResponse } from "ai";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content || typeof content !== "string") {
      return new Response("Invalid request body", { status: 400 });
    }

    // Strip HTML for better context
    const plainText = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    // Get last 1000 characters for context
    const contextText = plainText.slice(-1000);

    const stream = await anthropic.messages.stream({
      model: AI_MODEL,
      max_tokens: 500,
      temperature: 0.7,
      system: CONTINUE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: createContinuePrompt(contextText),
        },
      ],
    });

    const readableStream = new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (
            chunk.type === "content_block_delta" &&
            chunk.delta.type === "text_delta"
          ) {
            controller.enqueue(new TextEncoder().encode(chunk.delta.text));
          }
        }
        controller.close();
      },
    });

    return new StreamingTextResponse(readableStream);
  } catch (error) {
    console.error("Continue writing error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
