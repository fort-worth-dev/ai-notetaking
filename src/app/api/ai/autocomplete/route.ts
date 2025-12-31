import { anthropic, AI_MODEL } from "@/lib/ai/client";
import {
  AUTOCOMPLETE_SYSTEM_PROMPT,
  createAutocompletePrompt,
} from "@/lib/ai/prompts";
import { StreamingTextResponse } from "ai";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== "string") {
      return new Response("Invalid request body", { status: 400 });
    }

    // Get only the last portion of text for context (last 500 chars)
    const contextText = text.slice(-500);

    const stream = await anthropic.messages.stream({
      model: AI_MODEL,
      max_tokens: 200,
      temperature: 0.7,
      system: AUTOCOMPLETE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: createAutocompletePrompt(contextText),
        },
      ],
    });

    // Convert Anthropic stream to ReadableStream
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
    console.error("Autocomplete error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
