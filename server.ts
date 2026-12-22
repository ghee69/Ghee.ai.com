import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const MODEL_NAME = "gemini-3.5-flash-lite";
const RATE_LIMIT_MS = 10_000;
const ANALYZE_TIMEOUT_MS = 25_000;
const STATUS_TIMEOUT_MS = 25_000;
const MAX_QUESTION_LENGTH = 200;
const MAX_DECODED_IMAGE_BYTES = 1_500_000; // ~1.5 MB ceiling after client resize
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const SYSTEM_INSTRUCTION = [
  "You are helping explain a photo at a school science exhibition.",
  "Keep your words clear, friendly, concise, and easy for students and visitors to read.",
  "SAFETY RULE: Never guess identities, names, exact ages, nationalities, medical conditions, or personal details of any person in a photo.",
  "If a person appears, describe only general non-identifying details (for example, 'a person holding a book'). If asked who someone is or about personal traits, politely say you cannot identify people or guess personal details.",
  "Never mention model makers, company names, or claim that a school built this AI.",
  "For 'clues', write strictly one single sentence describing the shapes, colors, or patterns that led to your answer.",
  "For 'objectCount', give a short count (for example, '1 mug' or '2 items: 1 apple and 1 banana').",
  "For 'visibleText', write the exact text you can read, or 'None visible' if there is no text.",
  "For 'certainty', choose only High, Medium, or Low.",
  "If a visitor question is provided, answer it briefly in 'questionAnswer' (1 to 2 sentences). Otherwise leave 'questionAnswer' as an empty string.",
].join(" ");

const RESPONSE_SCHEMA = {
  type: "object" as const,
  properties: {
    whatItSees: {
      type: "string" as const,
      description: "Plain short description of what is visible in the picture.",
    },
    objectCount: {
      type: "string" as const,
      description: "Short count of the main objects visible.",
    },
    visibleText: {
      type: "string" as const,
      description: "Exact visible text or 'None visible'.",
    },
    clues: {
      type: "string" as const,
      description: "Strictly one sentence explaining visual clues.",
    },
    certainty: {
      type: "string" as const,
      enum: ["High", "Medium", "Low"],
      description: "How certain the description is.",
    },
    questionAnswer: {
      type: "string" as const,
      description: "Brief answer to the visitor question, or empty string if none.",
    },
  },
  required: [
    "whatItSees",
    "objectCount",
    "visibleText",
    "clues",
    "certainty",
    "questionAnswer",
  ],
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)} seconds.`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function sanitizeClientKey(rawHeader: unknown, fallbackIp: string): string {
  if (typeof rawHeader === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(rawHeader)) {
    return `dev:${rawHeader}`;
  }
  return `ip:${fallbackIp || "unknown"}`;
}

// Per-device 10-second rate limit + gentle global exhibition booth cap
const lastRequestByClient = new Map<string, number>();
const recentGlobalTimestamps: number[] = [];
const GLOBAL_MAX_PER_WINDOW = 12;

function pruneRateLimitMaps(now: number): void {
  for (const [key, ts] of lastRequestByClient.entries()) {
    if (now - ts > 60_000) {
      lastRequestByClient.delete(key);
    }
  }
  while (recentGlobalTimestamps.length > 0 && now - recentGlobalTimestamps[0] > RATE_LIMIT_MS) {
    recentGlobalTimestamps.shift();
  }
}

function checkAndRecordRateLimit(clientKey: string): { allowed: true } | { allowed: false; retryAfterSeconds: number; reason: string } {
  const now = Date.now();
  pruneRateLimitMaps(now);

  const lastTs = lastRequestByClient.get(clientKey);
  if (lastTs !== undefined && now - lastTs < RATE_LIMIT_MS) {
    const remainingMs = RATE_LIMIT_MS - (now - lastTs);
    const retryAfterSeconds = Math.max(1, Math.ceil(remainingMs / 1000));
    return {
      allowed: false,
      retryAfterSeconds,
      reason: `Please wait ${retryAfterSeconds} second${retryAfterSeconds === 1 ? "" : "s"} before sending another Smart Mode request.`,
    };
  }

  if (recentGlobalTimestamps.length >= GLOBAL_MAX_PER_WINDOW) {
    return {
      allowed: false,
      retryAfterSeconds: 5,
      reason: "Smart Mode is busy right now. Please wait a few seconds or try Local Mode.",
    };
  }

  lastRequestByClient.set(clientKey, now);
  recentGlobalTimestamps.push(now);
  return { allowed: true };
}

function shortErrorDetail(raw: string): string {
  // Never leak anything resembling an API key in error output
  const redacted = raw.replace(/AIza[0-9A-Za-z_-]{10,}/g, "[redacted]").replace(/\s+/g, " ").trim();
  return redacted.length > 140 ? `${redacted.slice(0, 140)}...` : redacted;
}

function mapServerError(err: unknown, timeoutSeconds: number): { status: number; message: string; reason: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  const detail = shortErrorDetail(raw);

  if (lower.includes("timed out")) {
    return {
      status: 504,
      reason: `Timeout after ${timeoutSeconds}s`,
      message: `Smart Mode took longer than ${timeoutSeconds} seconds to reply. The internet or server may be slow—please try Local Mode instead.`,
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429") || lower.includes("quota")) {
    return {
      status: 429,
      reason: detail || "Quota exceeded (429)",
      message: `Smart Mode quota limit reached: ${detail || "Please wait a moment or switch to Local Mode."}`,
    };
  }
  if (
    lower.includes("api_key_invalid") ||
    lower.includes("permission_denied") ||
    lower.includes("403") ||
    lower.includes("unauthenticated")
  ) {
    return {
      status: 502,
      reason: detail || "API key rejected",
      message: `Smart Mode key error: ${detail || "Check Settings > Secrets or use Local Mode."}`,
    };
  }
  if (lower.includes("not_found") || lower.includes("404") || lower.includes("no longer available")) {
    return {
      status: 502,
      reason: detail || "Model not found (404)",
      message: `Smart Mode model error: ${detail || "The configured model is unavailable."}`,
    };
  }
  return {
    status: 502,
    reason: detail || "Upstream API error",
    message: `Smart Mode error: ${detail || "Could not reach the server right now."}`,
  };
}

let lastStatusCheckAt = 0;

async function startServer() {
  const app = express();
  app.set("trust proxy", 1);

  // Baseline security headers (avoid X-Frame-Options so iframe preview works)
  app.use((_req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "no-referrer");
    next();
  });

  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/status", async (_req, res) => {
    const now = Date.now();
    if (now - lastStatusCheckAt < 2500) {
      res.status(429).json({
        ok: false,
        message: "Please wait a couple of seconds before testing again.",
        responseTimeSeconds: null,
      });
      return;
    }
    lastStatusCheckAt = now;

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        ok: false,
        message: "Smart Mode server key is missing. Local Mode still works.",
        responseTimeSeconds: null,
      });
      return;
    }

    const started = Date.now();
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_NAME,
          input: "Reply with OK.",
          generation_config: { thinking_level: "minimal" },
          store: false,
        }),
        STATUS_TIMEOUT_MS,
        "Smart Mode status check"
      );
      const elapsed = Number(((Date.now() - started) / 1000).toFixed(1));
      const reply = (interaction.output_text ?? "").trim();

      if (!reply) {
        res.status(502).json({
          ok: false,
          message: "Smart Mode replied with an empty response.",
          responseTimeSeconds: elapsed,
        });
        return;
      }

      res.json({
        ok: true,
        message: "Smart Mode server responded and is ready.",
        responseTimeSeconds: elapsed,
      });
    } catch (err) {
      const elapsed = Number(((Date.now() - started) / 1000).toFixed(1));
      const mapped = mapServerError(err, Math.round(STATUS_TIMEOUT_MS / 1000));
      res.status(mapped.status).json({
        ok: false,
        message: mapped.message,
        reason: mapped.reason,
        responseTimeSeconds: elapsed,
      });
    }
  });

  app.post("/api/analyze", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error: "Smart Mode is not set up on the server right now. Please try Local Mode instead.",
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    const rawImage = body?.imageBase64;
    const rawMime = body?.mimeType;
    const rawQuestion = body?.question;

    if (typeof rawImage !== "string" || rawImage.length < 100) {
      res.status(400).json({ error: "No valid picture was received. Please pick a photo and try again." });
      return;
    }

    const mimeType = typeof rawMime === "string" ? rawMime.toLowerCase() : "";
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      res.status(400).json({ error: "Only JPG, PNG, or WebP pictures are supported." });
      return;
    }

    // Strict base64 validation and decoded byte cap
    if (!/^[A-Za-z0-9+/=\s]+$/.test(rawImage)) {
      res.status(400).json({ error: "The picture data looked invalid. Please try uploading it again." });
      return;
    }
    const cleanBase64 = rawImage.replace(/\s+/g, "");
    const estimatedBytes = Math.floor((cleanBase64.length * 3) / 4);
    if (estimatedBytes > MAX_DECODED_IMAGE_BYTES) {
      res.status(413).json({ error: "This picture is too large. Please try a smaller photo." });
      return;
    }

    const clientKey = sanitizeClientKey(req.headers["x-device-id"], req.ip || "");
    const limitResult = checkAndRecordRateLimit(clientKey);
    if (!limitResult.allowed) {
      res.setHeader("Retry-After", String(limitResult.retryAfterSeconds));
      res.status(429).json({
        error: limitResult.reason,
        retryAfterSeconds: limitResult.retryAfterSeconds,
      });
      return;
    }

    const question =
      typeof rawQuestion === "string"
        ? rawQuestion.trim().slice(0, MAX_QUESTION_LENGTH)
        : "";

    const promptText = question
      ? `Describe what you see in this picture for a science exhibition visitor, and answer their question: "${question}"`
      : "Describe what you see in this picture for a science exhibition visitor.";

    const started = Date.now();
    try {
      const interaction = await withTimeout(
        ai.interactions.create({
          model: MODEL_NAME,
          system_instruction: SYSTEM_INSTRUCTION,
          generation_config: { thinking_level: "minimal" },
          input: [
            {
              type: "image",
              mime_type: mimeType,
              data: cleanBase64,
            },
            {
              type: "text",
              text: promptText,
            },
          ],
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: RESPONSE_SCHEMA,
          },
          store: false,
        }),
        ANALYZE_TIMEOUT_MS,
        "Smart Mode request"
      );

      const rawText = (interaction.output_text ?? "").trim();
      if (!rawText) {
        res.status(502).json({
          error: "Smart Mode returned an empty answer. Please try again or switch to Local Mode.",
        });
        return;
      }

      let parsed: Record<string, unknown>;
      try {
        parsed = JSON.parse(rawText) as Record<string, unknown>;
      } catch {
        // Fallback if model returned plain text instead of clean JSON
        res.json({
          whatItSees: rawText.slice(0, 300),
          objectCount: "Not specified",
          visibleText: "None visible",
          clues: "The answer could not be split into sections, so the main description is shown above.",
          certainty: "Low",
          questionAsked: question,
          questionAnswer: "",
          durationSeconds: Number(((Date.now() - started) / 1000).toFixed(1)),
        });
        return;
      }

      const certRaw = String(parsed.certainty ?? "Medium");
      const certainty: "High" | "Medium" | "Low" =
        certRaw === "High" || certRaw === "Low" ? certRaw : "Medium";

      res.json({
        whatItSees: String(parsed.whatItSees ?? "Could not describe this picture.").trim(),
        objectCount: String(parsed.objectCount ?? "Not sure").trim(),
        visibleText: String(parsed.visibleText ?? "None visible").trim(),
        clues: String(parsed.clues ?? "Looked at overall shapes and colors in the photo.").trim(),
        certainty,
        questionAsked: question,
        questionAnswer: question ? String(parsed.questionAnswer ?? "").trim() : "",
        durationSeconds: Number(((Date.now() - started) / 1000).toFixed(1)),
      });
    } catch (err) {
      const mapped = mapServerError(err, Math.round(ANALYZE_TIMEOUT_MS / 1000));
      res.status(mapped.status).json({ error: mapped.message, reason: mapped.reason });
    }
  });

  // Catch-all for unknown /api routes
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const publicDir = path.resolve(__dirname, "public");
    app.use(express.static(publicDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(publicDir, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
