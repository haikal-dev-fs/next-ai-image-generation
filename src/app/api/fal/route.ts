import { fal } from "@fal-ai/client";
import { NextResponse } from "next/server";

if (!process.env.FAL_API_KEY) {
  throw new Error('FAL_API_KEY is not defined in environment variables');
}

fal.config({
  credentials: process.env.FAL_API_KEY
});

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json();

    const result = await fal.subscribe("fal-ai/flux-pro/v1.1-ultra", {
      input: {
        prompt,
        num_images: 2,
        enable_safety_checker: true,
        safety_tolerance: "2",
        output_format: "jpeg",
        aspect_ratio: "16:9"
      },
      logs: true,
      onQueueUpdate: (update) => {
        if (update.status === "IN_PROGRESS") {
          console.log(update.logs.map((log) => log.message));
        }
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error generating image:', error);
    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 });
  }
} 