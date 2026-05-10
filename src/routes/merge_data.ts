import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

const photoMap: Record<number, string> = {
  1: "/images/Lacroix.jpg",
  2: "/images/Matetar.jpg",
  3: "/images/Adam2.jpg",
};


router.get("/", async (req, res) => {
  try {
    const merged = await prisma.merged_players_attributes_new.findMany();
    const threep = await prisma.players_datathreep_new.findMany();
    
    // Fetch predictions from output_model (using raw query due to prisma generate issues)
    const predictions: any[] = await prisma.$queryRawUnsafe('SELECT * FROM output_model ORDER BY created_at DESC');
    
    const threepMap = new Map(threep.map((p) => [p.id, p]));
    const predictionMap = new Map(predictions.map((p) => [p.player, p]));

    const formattedPlayers = merged.map((player) => {
      const threepData = threepMap.get(player.id); // ✅ เชื่อมด้วย id
      const playerName = threepData?.Player || player.players || "Unknown Player";
      const predictionData = predictionMap.get(playerName);

      const overall =
        (
          (player.players_attributes_pace || 0) +
          (player.players_attributes_acceleration || 0) +
          (player.players_attributes_stamina || 0) +
          (player.players_attributes_work_rate || 0)
        ) / 4;

      return {
        id: player.id.toString(),
        name: threepData?.Player || player.players || "Unknown Player", // ✅ ดึงชื่อจาก threep
        team: threepData?.Squad || "Unknown Team",
        position: threepData?.Pos || "Unknown Position",
        age: threepData?.Age || 20,
        nationality: threepData?.Nation || "Unknown",
        photo: photoMap[player.id] || "/images/default-player.jpg",

        stats: {
          appearances: threepData?.MP || player.players_raw_stats_clips_count || 0,
          goals: threepData?.Gls || 0,
          assists: threepData?.Ast || 0,
          minutesPlayed: threepData?.Min || 0,
          rating: Number((overall / 20).toFixed(1)),
        },

        attributes: {
          pace: Math.round((player.players_attributes_pace || 0) / 200 * 99),
          acceleration: Math.round((player.players_attributes_acceleration || 0) / 200 * 99),
          stamina: Math.round((player.players_attributes_stamina || 0) / 200 * 99),
          workRate: Math.round((player.players_attributes_work_rate || 0) / 200 * 99),
          sprintSpeed: Math.min(Math.round((player.players_raw_stats_max_speed_kmh || 0) * 3), 99),
          agility: Math.min(Math.round((player.players_raw_stats_max_acceleration || 0) * 20), 99),
          balance: Math.min(Math.round(player.players_raw_stats_stamina_percentage || 0), 99),
          jumping: Math.min(Math.round((player.players_raw_stats_jump_count || 0) / 3), 99),

          shooting: 60, finishing: 60, longShots: 60, volleys: 60, penalties: 60,
          dribbling: 70, ballControl: 70, firstTouch: 70, technique: 70,
          passing: 70, shortPassing: 70, longPassing: 70, crossing: 70, freeKicks: 70, curve: 70,
          defending: 60, interceptions: 60, tacklingStanding: 60, tacklingSliding: 60, heading: 70,
          positioning: 70, vision: 70, composure: 70, reactions: 70,
          strength: 60, gkDiving: 10, gkHandling: 10, gkKicking: 10, gkPositioning: 10, gkReflexes: 10,
        },

        aiAnalysis: {
          overallScore: Math.round(overall / 200 * 99),
          strengths: [
            player.players_attributes_pace! > 140 ? "Explosive Pace" : "Balanced Mobility",
            player.players_attributes_stamina! > 150 ? "Elite Endurance" : "Moderate Stamina",
            player.players_raw_stats_max_speed_kmh! > 30 ? "High Sprint Speed" : "Average Sprint Ability",
          ],
          marketValue: Math.round(overall * 100000),
          xgboostPosition: predictionData?.xgboost_position,
          probabilities: predictionData?.top_probabilities,
        },
      };
    });

    res.json(formattedPlayers);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;