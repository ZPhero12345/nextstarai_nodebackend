import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

// GET all data from players_datathreep_new
router.get("/", async (req, res) => {
  try {
    const data = await prisma.players_datathreep_new.findMany();

    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;