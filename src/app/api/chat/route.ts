import { openai } from "@ai-sdk/openai";
import { convertToModelMessages, streamText } from "ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSystemPrompt } from "@/lib/prompts";

export const runtime = "nodejs";
export const MAX_INPUT_LENGTH = 2000;

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "OpenAI API key not configured. Set OPENAI_API_KEY in .env.local" },
      { status: 500 }
    );
  }

  if (!checkRateLimit(ip)) {
    return Response.json(
      { error: "Bahut saare requests aa rahe hain. Thoda wait karo, 1 minute mein try karna." },
      { status: 429 }
    );
  }

  try {
    const { messages, persona } = await req.json();

    const lastUserMessage = [...messages]
      .reverse()
      .find((m: { role: string }) => m.role === "user");
    if (lastUserMessage) {
      const textLength =
        lastUserMessage.parts
          ?.filter((p: { type: string }) => p.type === "text")
          .reduce(
            (sum: number, p: { text: string }) => sum + (p.text?.length ?? 0),
            0
          ) ?? 0;
      if (textLength > MAX_INPUT_LENGTH) {
        return Response.json(
          { error: `Message too long. Maximum ${MAX_INPUT_LENGTH} characters allowed.` },
          { status: 400 }
        );
      }
    }

    const validPersona = persona === "piyush" ? "piyush" : "hitesh";
    const systemPrompt = getSystemPrompt(validPersona);
    const modelMessages = await convertToModelMessages(messages);

    const result = streamText({
      model: openai("gpt-4o-mini-2024-07-18"),
      system: systemPrompt,
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat API error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
