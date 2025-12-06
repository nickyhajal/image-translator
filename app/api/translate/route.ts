import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { DEFAULT_TRANSLATION_PROMPT } from "@/lib/prompts";

const MODEL_ID =
  process.env.GOOGLE_NANO_MODEL_ID?.trim() || "models/nano-banana-pro";

interface TranslationRequestBody {
  file: {
    url: string;
    key: string;
    name?: string;
  };
  sourceLanguage: string;
  targetLanguage: string;
  systemPrompt?: string;
  customInstructions?: string;
}

export async function POST(request: NextRequest) {
  if (!process.env.GOOGLE_API_KEY) {
    return NextResponse.json(
      { error: "Missing GOOGLE_API_KEY in environment" },
      { status: 500 },
    );
  }

  let body: TranslationRequestBody;
  try {
    body = (await request.json()) as TranslationRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload" },
      { status: 400 },
    );
  }

  if (!body?.file?.url || !body.targetLanguage) {
    return NextResponse.json(
      { error: "file.url and targetLanguage are required" },
      { status: 400 },
    );
  }

  try {
    const { base64, mimeType } = await downloadAsBase64(body.file.url);
    const prompt = buildPrompt({
      systemPrompt: body.systemPrompt,
      customInstructions: body.customInstructions,
      sourceLanguage: body.sourceLanguage,
      targetLanguage: body.targetLanguage,
      fileName: body.file.name,
    });

    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
    const model = genAI.getGenerativeModel({ model: MODEL_ID });
    const generation = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: base64,
                mimeType,
              },
            },
          ],
        },
      ],
    });

    const text = generation.response.text().trim();

    return NextResponse.json({
      text,
    });
  } catch (error) {
    console.error("Translation failed", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to translate image",
      },
      { status: 500 },
    );
  }
}

async function downloadAsBase64(url: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Unable to download uploaded image");
  }
  const buffer = Buffer.from(await response.arrayBuffer());
  const mimeType =
    response.headers.get("content-type") ||
    guessMimeTypeFromUrl(url) ||
    "image/png";

  return {
    base64: buffer.toString("base64"),
    mimeType,
  };
}

function guessMimeTypeFromUrl(url: string) {
  const extension = url.split(".").pop()?.toLowerCase() ?? "";
  const map: Record<string, string> = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    gif: "image/gif",
    bmp: "image/bmp",
    tif: "image/tiff",
    tiff: "image/tiff",
    heic: "image/heic",
  };

  return map[extension];
}

interface PromptArgs {
  systemPrompt?: string;
  customInstructions?: string;
  sourceLanguage?: string;
  targetLanguage: string;
  fileName?: string;
}

function buildPrompt({
  systemPrompt,
  customInstructions,
  sourceLanguage,
  targetLanguage,
  fileName,
}: PromptArgs) {
  const basePrompt = systemPrompt?.trim() || DEFAULT_TRANSLATION_PROMPT;
  const cleanedCustom = customInstructions?.trim();

  const segments = [
    basePrompt,
    `Source language: ${sourceLanguage?.trim() || "auto"}`,
    `Target language: ${targetLanguage}`,
  ];

  if (fileName) {
    segments.push(`Filename: ${fileName}`);
  }
  if (cleanedCustom) {
    segments.push(`Additional instructions: ${cleanedCustom}`);
  }

  segments.push(
    "Only respond with the Markdown described above. Never include code blocks unless the image explicitly contains code.",
  );

  return segments.join("\n\n");
}
