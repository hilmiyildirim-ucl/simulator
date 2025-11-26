import express from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { fetchMatchesFromFootballData } from "./apiClient";
import { MatchRaw, Match as MatchType, Override } from "./types";
import { replayMatchesAndComputeRatings } from "./simulator";
import { ratingsToArray } from "./elo";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

function convertRawToMatch(r: MatchRaw): MatchType {
  return {
    id: r.id,
    date: r.utcDate,
    status: r.status,
    matchday: r.matchday,
    home: { id: r.homeTeam.id, name: r.homeTeam.name },
    away: { id: r.awayTeam.id, name: r.awayTeam.name },
    homeGoals: r.score?.fullTime?.homeTeam ?? null,
    awayGoals: r.score?.fullTime?.awayTeam ?? null
  };
}

app.get("/fixtures", async (req, res) => {
  try {
    const season = req.query.season ? Number(req.query.season) : undefined;
    const competition = (req.query.competition as string) || "CL";
    const raw = await fetchMatchesFromFootballData(competition, season);
    const matches = raw.map(convertRawToMatch);
    res.json({ count: matches.length, matches });
  } catch (err: any) {
    res.status(500).json({ error: String(err.message ?? err) });
  }
});

app.post("/simulate", async (req, res) => {
  try {
    const {
      season,
      competition = "CL",
      overrides = [],
      initialRating = 1500,
      kFactor = 20,
      homeAdvantage = 50
    } = req.body;

    const raw = await fetchMatchesFromFootballData(competition, season);
    const matches = raw.map(convertRawToMatch);

    const { matches: applied, ratings } = replayMatchesAndComputeRatings(matches, overrides as Override[], {
      initialRating,
      kFactor,
      homeAdvantage
    });

    const ratingArr = ratingsToArray(ratings).map(r => {
      const m = applied.find(mm => mm.home.id === r.teamId || mm.away.id === r.teamId);
      if (m) {
        return { ...r, teamName: (m.home.id === r.teamId ? m.home.name : m.away.name) };
      }
      return r;
    });

    ratingArr.sort((a, b) => b.rating - a.rating);

    res.json({
      meta: { countMatches: applied.length },
      matches: applied,
      ratings: ratingArr
    });
  } catch (err: any) {
    res.status(500).json({ error: String(err.message ?? err) });
  }
});

app.listen(PORT, () => {
  console.log(`UCL simulator listening on http://localhost:${PORT}`);
  console.log("Make sure FOOTBALL_DATA_API_KEY is set in env to fetch real fixtures.");
});