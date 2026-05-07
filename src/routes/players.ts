import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

// GET all players
router.get("/", async (req, res) => {
  try {
    const players = await prisma.players.findMany();
    res.json(players);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
export default router;