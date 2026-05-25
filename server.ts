import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Lazily initialize the Google Gen AI client
let aiClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Please configure it in your Secrets / Settings panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API endpoint to analyze meeting transcript/notes
  app.post("/api/generate", async (req, res) => {
    try {
      const { transcript } = req.body;
      if (!transcript || typeof transcript !== "string" || transcript.trim() === "") {
        res.status(400).json({ error: "Transcript content is required." });
        return;
      }

      const client = getGenAI();

      const systemInstruction = `You are a high-level corporate assistant and executive analyst. 
Analyze the provided meeting transcript or raw notes and extract structured, high-stakes, concise insights.
Maintain a professional, authoritative, and clean corporate tone.

You must output a single JSON object matching the requested schema. Ensure to parse:
- A crisp and highly specific header title for the meeting.
- A dynamic date and time from the notes if present (or make realistic ones).
- A concise and engaging Overview summary (2-3 sentences).
- exactly 3 main Talking Points (with short headers and descriptive explanation).
- Critical Identified Risks (with a severity property which is "high", "medium", or "low").
- Substantial Next Steps containing clear Action Items, specific human assignees (e.g., Sarah Chen, Marcus Thompson, Alex, David, etc), realistic due dates (like "Tomorrow", "Oct 26", "Next Friday"), and initial status ("Pending" or "Completed").`;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Analyze the following meeting text and return the structured JSON analysis:\n\n${transcript}`,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Main concise and highly professional title of the meeting, e.g. 'Pedagogy Team Sync: Interactive Module Integration'" },
              date: { type: Type.STRING, description: "Meeting date, e.g. 'October 24, 2023'" },
              time: { type: Type.STRING, description: "Meeting time, e.g. '2:00 PM - 3:30 PM EST'" },
              overview: { type: Type.STRING, description: "Clear and professional summary of the meeting, highlighting the primary focus, key numbers/progress, and upcoming milestones." },
              talkingPoints: {
                type: Type.ARRAY,
                description: "List of exactly 3 core talking points discussed during the sync, each with a brief title and a detailed description.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING, description: "Concise talking point headline, e.g. 'Module Accessibility Standards'" },
                    description: { type: Type.STRING, description: "Details on what was covered, decisions made, or feedback received." }
                  },
                  required: ["id", "title", "description"]
                }
              },
              risks: {
                type: Type.ARRAY,
                description: "Vulnerabilities, bottlenecks, or threat vectors identified in the notes.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING, description: "Clear title, e.g. 'Deployment Delays'" },
                    description: { type: Type.STRING, description: "Brief explanation of the risk vector and why prioritising this is required." },
                    severity: { type: Type.STRING, description: "Must be 'high' | 'medium' | 'low'." }
                  },
                  required: ["id", "title", "description", "severity"]
                }
              },
              nextSteps: {
                type: Type.ARRAY,
                description: "Actionable tasks assigned to individuals of the team.",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING, description: "Detailed task / milestone description, e.g. 'Finalize API documentation for LMS integration'" },
                    assignee: { type: Type.STRING, description: "Name of the team member assigned, e.g. 'Sarah Chen'" },
                    dueDate: { type: Type.STRING, description: "Task due indicator, e.g. 'Tomorrow', 'Oct 26'" },
                    status: { type: Type.STRING, description: "Must be either 'Pending' or 'Completed'." }
                  },
                  required: ["id", "title", "assignee", "dueDate", "status"]
                }
              }
            },
            required: ["title", "date", "time", "overview", "talkingPoints", "risks", "nextSteps"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response returned from the model.");
      }

      // Return the parsed JSON response
      const parsedData = JSON.parse(responseText.trim());
      res.json(parsedData);
    } catch (error: any) {
      console.error("Gemini processing error:", error);
      res.status(500).json({
        error: error.message || "An unexpected error occurred during transcript processing."
      });
    }
  });

  // Setup Vite Dev server middleware or serve built assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Meeting Prep Assistant Server] Online and running at http://localhost:${PORT}`);
  });
}

startServer();
