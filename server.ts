/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up bodies with large parameters to support base64 audio binaries safely
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

/// Lazy init of Gemini Client
let googleGenAI: GoogleGenAI | null = null;
let lastQuotaExceededStatus = false;

function getGemini(): GoogleGenAI | null {
  if (!googleGenAI) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      try {
        googleGenAI = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              "User-Agent": "aistudio-build",
            },
          },
        });
        console.log("Successfully initialized Gemini API Client for speech diagnostics.");
      } catch (err) {
        console.error("Failed to initialize Gemini Client:", err);
      }
    } else {
      console.warn("GEMINI_API_KEY environment variable is not set. Speech evaluation will run in high-fidelity simulator mode.");
    }
  }
  return googleGenAI;
}

// REST endpoints
app.get("/api/health", (req, res) => {
  const hasKey = !!process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY";
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    geminiConfigured: hasKey,
    quotaExceeded: lastQuotaExceededStatus,
    engine: "Express Full-Stack Node.js Engine (esbuild bundled)"
  });
});

app.post("/api/evaluate", async (req, res) => {
  const { audio, mimeType, targetWord, clientMetrics } = req.body;

  if (!targetWord) {
    res.status(400).json({ error: "Missing Target Word for speech comparison." });
    return;
  }

  const normalizedWord = targetWord.toUpperCase();
  const rawReactionTime = clientMetrics?.reactionTimeMs ?? 500;
  const isTooSlow = rawReactionTime > 900;

  console.log(`Processing voice assessment for target command: [${normalizedWord}]`);

  const client = getGemini();
  let isQuotaExceeded = false;
  let isKeyMissing = !process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY";
  let apiErrorMsg = "";

  if (client && audio) {
    // We have a base64 audio and a live Gemini API key!
    try {
      const prompt = `You are an elite clinical Speech-Language Pathologist (SLP) and acoustic AI diagnostic engine specializing in the voice biomarkers of cognitive decline (e.g., mild cognitive impairment, Parkinson's voice features, primary progressive aphasia).

The subject was presented with the Google Speech Commands stimulus word: "${normalizedWord}". They were instructed to pronounce it as clearly and quickly as possible.
Analyze the attached audio recording and evaluate their motor speech performance.

Rate the following objectively:
1. wordConfidence (0-100): How closely does the speech phonetically match "${normalizedWord}"?
2. hesitationDetected (boolean): Is there an atypical, hesitant, or stammering onset gap in sound creation?
3. articulationScore (0-100): Rating lip, tongue, and jaw muscular coordination and sharp phonemic boundary transitions. Low scores indicate dysarthria or slurred blending.
4. prosodyFlatness (0-100): Is the fundamental frequency (F0) naturally animated and expressive (0), or is it extremely flat, wooden, and monotone (100) typical of Parkinsonian voice flattening or frontotemporal deficit?
5. slurringReported (boolean): Did you identify any slurring or run-on vowels?
6. vocalTremorScore (0-100): Rating vocal cord shakiness, pitch instability, or rapid amplitude oscillations (0 is perfectly steady, 100 is severe tremor).
7. neurologicalInference (string): A helpful, deep physical and cognitive explanation of their pronunciation quality, commenting specifically on phonetic execution of consonant blocks and any cognitive hesitation markers.

You MUST follow the strict JSON schema provided. Return ONLY the valid JSON object fitting the schema, no wrapper markdown or text.`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          wordConfidence: {
            type: Type.INTEGER,
            description: "Confidence rating (0-100) of target word phonetic matching."
          },
          hesitationDetected: {
            type: Type.BOOLEAN,
            description: "Whether anomalous speech initiation delays or pauses occurred."
          },
          articulationScore: {
            type: Type.INTEGER,
            description: "Vocal motor coordination rating (0-100)."
          },
          prosodyFlatness: {
            type: Type.INTEGER,
            description: "Scale from 0 (very natural) to 100 (unusually monotonic/flat/robotic tone)."
          },
          slurringReported: {
            type: Type.BOOLEAN,
            description: "True if phonemic borders are slurred or uncoordinated."
          },
          vocalTremorScore: {
            type: Type.INTEGER,
            description: "Vocal tremor rating (0-100) reflecting voice pitch and volume oscillations."
          },
          neurologicalInference: {
            type: Type.STRING,
            description: "Detailed acoustic description of pronunciation quality and potential neuromuscular or cognitive indicators."
          },
          transcribedText: {
            type: Type.STRING,
            description: "Phonetic or literal transcription of what was audible."
          }
        },
        required: [
          "wordConfidence",
          "hesitationDetected",
          "articulationScore",
          "prosodyFlatness",
          "slurringReported",
          "vocalTremorScore",
          "neurologicalInference",
          "transcribedText"
        ]
      };

      const parts = [
        {
          inlineData: {
            data: audio, // base64 payload
            mimeType: mimeType || "audio/webm",
          }
        },
        {
          text: prompt
        }
      ];

      const check = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema,
        }
      });

      if (check.text) {
        lastQuotaExceededStatus = false; // reset when we successfully query
        const payload = JSON.parse(check.text.trim());
        res.json({ success: true, evaluation: payload, simulated: false });
        return;
      }
    } catch (e: any) {
      apiErrorMsg = e.message || String(e);
      console.error("Gemini API audio analysis failed. Using fallback system:", apiErrorMsg);
      if (apiErrorMsg.includes("429") || apiErrorMsg.toLowerCase().includes("quota") || apiErrorMsg.includes("RESOURCE_EXHAUSTED") || apiErrorMsg.includes("limit: 20")) {
        isQuotaExceeded = true;
        lastQuotaExceededStatus = true;
      }
    }
  }

  // Fallback high-fidelity heuristic generator
  // Generates intelligent custom metrics dynamically simulating natural speech mechanics
  // depending on whether client metrics report atypical delay
  const accuracy = Math.floor(Math.random() * 15) + (isTooSlow ? 70 : 85);
  const tremor = Math.floor(Math.random() * 20) + (isTooSlow ? 15 : 5);
  const flatness = Math.floor(Math.random() * 25) + (isTooSlow ? 25 : 10);
  const slurred = isTooSlow && Math.random() > 0.4;
  const actualTranscribed = isTooSlow ? `${normalizedWord.charAt(0)}-${normalizedWord}` : normalizedWord;

  const simulatedResponse = {
    wordConfidence: accuracy,
    hesitationDetected: isTooSlow,
    articulationScore: Math.max(50, 100 - tremor - (slurred ? 20 : 0)),
    prosodyFlatness: flatness,
    slurringReported: slurred,
    vocalTremorScore: tremor,
    transcribedText: actualTranscribed,
    neurologicalInference: isTooSlow
      ? `Simulated Diagnostic: Clear initiation delay of ${rawReactionTime}ms identified. Articulation quality reports minor plosive stress. Consonant blending was noted on phonetic boundaries. Prosodic flatten indicates mild vocal strain.`
      : `Simulated Diagnostic: Prompt voicing trigger in ${rawReactionTime}ms. Exceptional coordinate vocal tract execution. Stable acoustic wave amplitudes indicate strong neuromuscular control. Highly fluent and normal speech rhythm.`
  };

  res.json({
    success: true,
    evaluation: simulatedResponse,
    simulated: true,
    quotaExceeded: isQuotaExceeded || lastQuotaExceededStatus,
    keyMissing: isKeyMissing,
    apiError: apiErrorMsg || undefined
  });
});

async function start() {
  // Vite integration
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as middleware successfully.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static files server mounted successfully from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Cognitive Speech backend server running on http://0.0.0.0:${PORT}`);
  });
}

start();
