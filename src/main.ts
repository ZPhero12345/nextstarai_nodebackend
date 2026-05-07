import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import playersRouter from "./routes/players.js";
import playerDatathreepRouter from "./routes/player_datathreep.js";
import mergeDataRouter from "./routes/merge_data.js";
import geminiRouter from "./routes/gemini.js";


const app = express();

app.use(cors());
app.use(express.json());

// test
app.get("/", (req, res) => {
  res.json({ message: "Backend running 🚀" });
});

// routes
app.use("/players", playersRouter);
app.use("/players-3p", playerDatathreepRouter);
app.use("/merge-data", mergeDataRouter);
app.use("/gemini", geminiRouter);

app.listen(8000, () => {
  console.log("Server running on http://localhost:8000");
});