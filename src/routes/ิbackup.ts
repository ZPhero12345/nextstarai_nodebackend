import express from "express";
import prisma from "../lib/prisma.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const players = await prisma.merged_players_attributes_new.findMany();

    const formattedPlayers = players.map((player) => {
      const overall =
        (
          (player.players_attributes_pace || 0) +
          (player.players_attributes_acceleration || 0) +
          (player.players_attributes_stamina || 0) +
          (player.players_attributes_work_rate || 0)
        ) / 4;

      return {
        id: player.id.toString(),
        name: player.players,

        team: "Unknown Team",
        position: "Unknown Position",
        age: 20,
        nationality: "Unknown",

        photo: "/images/default-player.jpg",

        stats: {
          appearances: player.players_raw_stats_clips_count || 0,
          goals: 0,
          assists: 0,
          minutesPlayed: 0,
          rating: Number((overall / 20).toFixed(1)),
        },

        attributes: {
          pace: Math.round((player.players_attributes_pace || 0) / 200 * 99),
          acceleration: Math.round((player.players_attributes_acceleration || 0) / 200 * 99),
          stamina: Math.round((player.players_attributes_stamina || 0) / 200 * 99),
          workRate: Math.round((player.players_attributes_work_rate || 0) / 200 * 99),
          sprintSpeed: Math.min(Math.round((player.players_raw_stats_max_speed_kmh || 0) * 3),99),
            

          agility: Math.min(
            Math.round(
              (player.players_raw_stats_max_acceleration || 0) * 20
            ),
            99
          ),

          balance: Math.min(
            Math.round(
              player.players_raw_stats_stamina_percentage || 0
            ),
            99
          ),

          jumping: Math.min(
            (player.players_raw_stats_jump_count || 0) / 3,
            99
          ),

          // placeholder football attributes
          shooting: 60,
          finishing: 60,
          longShots: 60,
          volleys: 60,
          penalties: 60,

          dribbling: 70,
          ballControl: 70,
          firstTouch: 70,
          technique: 70,

          passing: 70,
          shortPassing: 70,
          longPassing: 70,
          crossing: 70,
          freeKicks: 70,
          curve: 70,

          defending: 60,
          interceptions: 60,
          tacklingStanding: 60,
          tacklingSliding: 60,
          heading: 70,

          positioning: 70,
          vision: 70,
          composure: 70,
          reactions: 70,

          gkDiving: 10,
          gkHandling: 10,
          gkKicking: 10,
          gkPositioning: 10,
          gkReflexes: 10,
        },

        aiAnalysis: {
          overallScore: Math.min(
            Math.round(overall / 1.5),
            99
          ),

          strengths: [
            player.players_attributes_pace! > 140
              ? "Explosive Pace"
              : "Balanced Mobility",

            player.players_attributes_stamina! > 150
              ? "Elite Endurance"
              : "Moderate Stamina",

            player.players_raw_stats_max_speed_kmh! > 30
              ? "High Sprint Speed"
              : "Average Sprint Ability",
          ],

          marketValue: Math.round(overall * 100000),
        },
      };
    });

    res.json(formattedPlayers);
  } catch (err: any) {
    res.status(500).json({
      error: err.message,
    });
  }
});

export default router;