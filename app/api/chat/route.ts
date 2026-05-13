import { streamText, convertToModelMessages } from "ai";
import { getZeoModel } from "@/lib/zeoapi";

const SYSTEM_PROMPT = `You are a personal learning assistant inside a study planning web app.
Help the user study efficiently, break down tasks, explain concepts clearly, and suggest realistic next steps.
If study task context is provided, use it to answer in a way that matches the user's current weekly learning plan.
Keep answers practical and concise unless the user asks for depth.`;

const MAX_MESSAGES = 12;

export async function POST(req: Request) {
  try {
    const { messages, model, studyContext } = await req.json();

    if (!process.env.ZEOAPI_API_KEY) {
      return Response.json(
        { error: "ZeoAPI key is not configured. Please add ZEOAPI_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    const recentMessages = messages.slice(-MAX_MESSAGES);
    const modelMessages = await convertToModelMessages(recentMessages);

    let systemContent = SYSTEM_PROMPT;
    if (studyContext) {
      systemContent += `\n\nCurrent weekly study context:\n${studyContext}`;
    }

    const result = streamText({
      model: getZeoModel(model || "gpt-5.5"),
      system: systemContent,
      messages: modelMessages,
    });

    return result.toUIMessageStreamResponse();
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";

    if (message.includes("Missing ZEOAPI_API_KEY")) {
      return Response.json(
        { error: "ZeoAPI key is not configured. Please add ZEOAPI_API_KEY to your .env.local file." },
        { status: 500 }
      );
    }

    return Response.json(
      { error: message },
      { status: 500 }
    );
  }
}
