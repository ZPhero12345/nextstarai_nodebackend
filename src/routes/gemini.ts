import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import prisma from "../lib/prisma.js";

const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// POST /gemini
router.post("/", async (req, res) => {
  try {
    const { prompt, player_id } = req.body; // เพิ่ม player_id

    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required" });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // ✅ Save ลง DB
    if (player_id) {
      const existing = await prisma.ai_analysis.findFirst({ where: { player_id } });

      if (existing) {
        await prisma.ai_analysis.update({
          where: { id: existing.id },
          data: { summary_report: text, create_at: new Date() },
        });
      } else {
        await prisma.ai_analysis.create({
          data: { player_id, summary_report: text, create_at: new Date() },
        });
      }
    }

    res.json({ text });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;