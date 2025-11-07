import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Serve a basic health endpoint
app.get("/healthz", (req, res) => res.json({ status: "ok" }));

// Serve static if public exists (not required)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const question = (req.body.question || "").toString().trim();
    if (!question) return res.status(400).json({ error: "Empty question" });

    const model = "google/flan-t5-base";
    const token = process.env.HF_TOKEN;
    if (!token) return res.status(500).json({ error: "Missing HF_TOKEN in environment" });

    // Call Hugging Face Inference API
    const resp = await fetch(`https://api-inference.huggingface.co/models/${model}`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ inputs: question })
    });

    if (!resp.ok) {
      const txt = await resp.text();
      return res.status(502).json({ error: "HF API error", detail: txt });
    }

    const data = await resp.json();
    // Normalize common HF response shapes
    let reply = "";
    if (Array.isArray(data) && data.length > 0) {
      const first = data[0];
      if (typeof first === "object") {
        reply = first.generated_text || first.text || JSON.stringify(first);
      } else if (typeof first === "string") {
        reply = first;
      } else {
        reply = JSON.stringify(first);
      }
    } else if (typeof data === "string") {
      reply = data;
    } else {
      reply = JSON.stringify(data);
    }

    // Trim to a reasonable length for small devices but keep it informative
    const MAX = 800;
    if (reply.length > MAX) reply = reply.slice(0, MAX) + "...";
    res.json({ answer: reply });
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
