import { anthropic, AI_MODEL } from "@/lib/ai/client";
import {
  SUMMARIZE_SYSTEM_PROMPT,
  createSummarizePrompt,
} from "@/lib/ai/prompts";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content || typeof content !== "string") {
      return new Response("Invalid request body", { status: 400 });
    }

    // Strip HTML for better summarization
    const plainText = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    if (plainText.length < 50) {
      return Response.json({
        summary: "Note is too short to summarize.",
      });
    }

    const response = await anthropic.messages.create({
      model: AI_MODEL,
      max_tokens: 300,
      temperature: 0.5,
      system: SUMMARIZE_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: createSummarizePrompt(plainText),
        },
      ],
    });

    const summary =
      response.content[0].type === "text" ? response.content[0].text : "";

    return Response.json({ summary });
  } catch (error) {
    console.error("Summarize error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
