import { generateImage } from "ai";
import { createZeoProvider } from "@/lib/zeoapi";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    if (!process.env.ZEOAPI_API_KEY) {
      return Response.json(
        { error: "ZeoAPI key is not configured." },
        { status: 500 }
      );
    }

    if (!prompt || typeof prompt !== "string") {
      return Response.json(
        { error: "A prompt is required for image generation." },
        { status: 400 }
      );
    }

    const zeo = createZeoProvider();
    const result = await generateImage({
      model: zeo.imageModel("gpt-image-2"),
      prompt,
      n: 1,
      size: "1024x1024",
    });

    const image = result.image;
    const dataUrl = `data:${image.mediaType};base64,${image.base64}`;

    return Response.json({ url: dataUrl, mediaType: image.mediaType });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return Response.json({ error: message }, { status: 500 });
  }
}
