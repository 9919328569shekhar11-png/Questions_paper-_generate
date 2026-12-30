import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const MAX_IMAGES_PER_REQUEST = 10;
const MAX_BASE64_LENGTH = 10 * 1024 * 1024; // ~7.5MB binary per image

const EXTRACTION_SCHEMA = {
  type: "object",
  properties: {
    questions: {
      type: "array",
      items: {
        type: "object",
        properties: {
          text: {
            type: "string",
            description: "The complete question wording transcribed cleanly without leading question numbers.",
          },
          type: {
            type: "string",
            enum: ["MCQ", "Short Answer", "Long Answer", "Fill in the Blank", "True / False"],
            description: "The category of the question.",
          },
          options: {
            type: "array",
            items: { type: "string" },
            description: "Answer choices for MCQ questions without leading A./B./C./D. labels. Empty array for non-MCQ.",
          },
          marks: {
            type: "integer",
            description: "Marks shown next to the question, or a sensible default (1 for MCQ/Fill/True-False, 2-3 for Short, 5 for Long).",
          },
          section: {
            type: "string",
            enum: ["Section A", "Section B", "Section C"],
            description: "Recommended exam section: Section A for 1-mark objective/MCQ, Section B for short answer, Section C for long answer.",
          },
          sourceName: {
            type: "string",
            description: "Original image filename the question was extracted from.",
          },
        },
        required: ["text", "type", "options", "marks", "section", "sourceName"],
      },
    },
  },
  required: ["questions"],
} as const;

interface UploadedImagePayload {
  name?: unknown;
  mimeType?: unknown;
  data?: unknown;
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("OCR service is not configured yet (missing GEMINI_API_KEY).");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "60mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/extract-questions", async (req, res) => {
    try {
      const bodyImages = req.body?.images;
      if (!Array.isArray(bodyImages) || bodyImages.length === 0) {
        return res.status(400).json({
          error: "Please upload at least one textbook photo before extracting questions.",
        });
      }

      if (bodyImages.length > MAX_IMAGES_PER_REQUEST) {
        return res.status(400).json({
          error: `Please extract up to ${MAX_IMAGES_PER_REQUEST} photos at a time.`,
        });
      }

      const contentBlocks: Array<
        | { type: "image"; mime_type: string; data: string }
        | { type: "text"; text: string }
      > = [];

      for (let i = 0; i < bodyImages.length; i++) {
        const img = bodyImages[i] as UploadedImagePayload;
        const rawMime = typeof img.mimeType === "string" ? img.mimeType.toLowerCase() : "";
        const normalizedMime = rawMime === "image/jpg" ? "image/jpeg" : rawMime;
        const name = typeof img.name === "string" && img.name.trim() ? img.name.trim().slice(0, 120) : `page-${i + 1}.jpg`;
        const data = typeof img.data === "string" ? img.data.trim() : "";

        if (!ALLOWED_MIME_TYPES.has(rawMime)) {
          return res.status(400).json({
            error: `Unsupported file type for "${name}". Upload JPG, PNG, or WebP images.`,
          });
        }

        if (!data || data.length > MAX_BASE64_LENGTH) {
          return res.status(400).json({
            error: `Image "${name}" is empty or too large. Try a smaller photo.`,
          });
        }

        contentBlocks.push({
          type: "text",
          text: `Image filename: ${name}`,
        });
        contentBlocks.push({
          type: "image",
          mime_type: normalizedMime,
          data,
        });
      }

      contentBlocks.push({
        type: "text",
        text: "Extract every exam/textbook question visible across the uploaded photos in reading order. Preserve exact wording, numbers, units, and formulas cleanly. For multiple choice questions, put the option texts inside the options array without prefix labels like 'A.' or '(a)'. Remove leading question numbers like '1.' or 'Q2.' from the question text. Set sourceName to the matching Image filename given right before each photo. Ignore decorative borders, page headers, footers, and textbook chapter advertisements.",
      });

      const ai = getGeminiClient();

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are a precise OCR assistant for school teachers. Transcribe printed or handwritten textbook questions verbatim without inventing questions that are not present in the images. Return strictly valid JSON matching the requested schema.",
        input: contentBlocks,
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: EXTRACTION_SCHEMA,
        },
        generation_config: {
          thinking_level: "low",
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        return res.status(502).json({
          error: "No questions could be read from the uploaded photos. Try clearer, well-lit photos.",
        });
      }

      const parsed = JSON.parse(outputText) as {
        questions?: Array<{
          text?: string;
          type?: string;
          options?: string[];
          marks?: number;
          section?: string;
          sourceName?: string;
        }>;
      };

      const validTypes = new Set([
        "MCQ",
        "Short Answer",
        "Long Answer",
        "Fill in the Blank",
        "True / False",
      ]);
      const validSections = new Set(["Section A", "Section B", "Section C"]);

      const cleaned = (Array.isArray(parsed.questions) ? parsed.questions : [])
        .map((q) => {
          const text = typeof q.text === "string" ? q.text.trim() : "";
          const type = typeof q.type === "string" && validTypes.has(q.type) ? q.type : "Short Answer";
          const options =
            type === "MCQ" && Array.isArray(q.options)
              ? q.options.map((opt) => String(opt).trim()).filter(Boolean).slice(0, 6)
              : [];
          const defaultMarks = type === "Long Answer" ? 5 : type === "Short Answer" ? 3 : 1;
          const marks =
            typeof q.marks === "number" && Number.isFinite(q.marks) && q.marks >= 1 && q.marks <= 25
              ? Math.round(q.marks)
              : defaultMarks;
          const defaultSection =
            type === "Long Answer" ? "Section C" : type === "Short Answer" ? "Section B" : "Section A";
          const section =
            typeof q.section === "string" && validSections.has(q.section)
              ? q.section
              : defaultSection;
          const sourceName =
            typeof q.sourceName === "string" && q.sourceName.trim()
              ? q.sourceName.trim().slice(0, 120)
              : "Uploaded photo";

          return { text, type, options, marks, section, sourceName };
        })
        .filter((q) => q.text.length > 0);

      return res.json({ questions: cleaned });
    } catch (error) {
      console.error("Question extraction error:", error);
      const message = error instanceof Error ? error.message : "Failed to extract questions.";
      const statusCode =
        /PERMISSION_DENIED|API_KEY_INVALID|403/.test(message)
          ? 403
          : /RESOURCE_EXHAUSTED|429/.test(message)
          ? 429
          : 500;
      return res.status(statusCode).json({
        error: message,
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Paper Maker listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
