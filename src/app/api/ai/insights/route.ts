import { anthropic, AI_MODEL } from "@/lib/ai/client";
import {
  INSIGHTS_SYSTEM_PROMPT,
  createInsightsPrompt,
} from "@/lib/ai/prompts";

export const runtime = "edge";

export async function POST(req: Request) {
  try {
    const { content } = await req.json();

    if (!content || typeof content !== "string") {
      return new Response("Invalid request body", { status: 400 });
    }

    // Strip HTML for better analysis
    const plainText = content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    if (plainText.length < 50) {
      return Response.json({
        insights: ["Note is too short to generate insights."],
      });
    }

    const response = await anthropic.messages.create({
      model: AI_MODEL,
      max_tokens: 500,
      temperature: 0.6,
      system: INSIGHTS_SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: createInsightsPrompt(plainText),
        },
      ],
    });

    const insightsText =
      response.content[0].type === "text" ? response.content[0].text : "";

    // Parse bulleted list into array
    const insights = insightsText
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .map((line) => line.replace(/^[•\-*]\s*/, "").trim())
      .filter((line) => line.length > 0);

    return Response.json({ insights });
  } catch (error) {
    console.error("Insights error:", error);
    return new Response("Internal server error", { status: 500 });
  }
}
