import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const upload = multer({ storage: multer.memoryStorage() });

  // AI Engine Initialization
  const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/analyze", async (req, res) => {
    try {
      const { code } = req.body;
      if (!code) return res.status(400).json({ error: "No code provided" });

      const model = "gemini-3-flash-preview";
      const prompt = `Analyze the following code for complexity and suggest an obfuscation strategy. 
      Return a JSON object with:
      - riskLevel: "Low" | "Medium" | "High"
      - complexityScore: number (0-100)
      - suggestedTechniques: string[]
      - reasoning: string
      
      Code:
      ${code.substring(0, 2000)}`;

      const response = await genAI.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (error) {
      console.error("AI Analysis Error:", error);
      res.status(500).json({ error: "Failed to analyze code" });
    }
  });

  app.post("/api/obfuscate", upload.single("file"), async (req, res) => {
    try {
      const code = req.file ? req.file.buffer.toString() : req.body.code;
      const { settings } = req.body;
      const parsedSettings = typeof settings === 'string' ? JSON.parse(settings) : settings;

      if (!code) return res.status(400).json({ error: "No code provided" });

      // Simple Obfuscation Logic (Simulated for this demo)
      let obfuscated = code;
      const logs: string[] = [];

      if (parsedSettings?.renameIdentifiers) {
        logs.push("Renaming identifiers...");
        // Simple regex-based renaming for demo
        const vars = [...new Set(code.match(/\b(let|const|var)\s+(\w+)/g))];
        vars.forEach((v, i) => {
          const name = (v as string).split(/\s+/)[1];
          const newName = `_0x${Math.random().toString(16).slice(2, 8)}`;
          obfuscated = obfuscated.replace(new RegExp(`\\b${name}\\b`, 'g'), newName);
        });
      }

      if (parsedSettings?.stringEncryption) {
        logs.push("Encrypting strings...");
        obfuscated = obfuscated.replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, (match) => {
          const content = match.slice(1, -1);
          const encoded = Buffer.from(content).toString('base64');
          return `atob("${encoded}")`;
        });
      }

      if (parsedSettings?.controlFlowFlattening) {
        logs.push("Flattening control flow...");
        // Simulated flattening
        obfuscated = `(function(){
          const _state = 0;
          while(true){
            switch(_state){
              case 0:
                ${obfuscated}
                return;
            }
          }
        })()`;
      }

      res.json({ 
        obfuscated, 
        logs,
        stats: {
          originalSize: code.length,
          obfuscatedSize: obfuscated.length,
          increase: ((obfuscated.length - code.length) / code.length * 100).toFixed(2)
        }
      });
    } catch (error) {
      console.error("Obfuscation Error:", error);
      res.status(500).json({ error: "Failed to obfuscate code" });
    }
  });

  // Vite middleware for development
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
