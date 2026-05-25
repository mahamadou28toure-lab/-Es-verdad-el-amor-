import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API routes
app.post("/api/generate-letter", async (req, res) => {
  const { recipient, relation, timeApart, specialMemory, additionalMessage, tone } = req.body;

  if (!recipient || !relation) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const prompt = `Escribe una carta de amor o afecto profunda y conmovedora para ${recipient}, que es mi ${relation}. 
    Hace ${timeApart} que no hablamos. 
    Un recuerdo especial que tengo con esta persona es: ${specialMemory}.
    Mensaje adicional o contexto: ${additionalMessage || "Ninguno"}.
    El tono de la carta debe ser: ${tone || "Nostálgico y Emotivo"}.
    
    La carta debe ser escrita en español, con un lenguaje natural y sincero. Evita clichés excesivos, sé auténtico.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.8,
      }
    });

    res.json({ letter: response.text });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Error generating letter" });
  }
});

// Vite middleware
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();
