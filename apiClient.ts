import fetch from "node-fetch";
import { MatchRaw } from "./types";
import dotenv from "dotenv";
dotenv.config();

const FOOTBALL_DATA_URL = "https://api.football-data.org/v2";

/**
 * Fetch matches for a competition and season from football-data.org.
 * You must set FOOTBALL_DATA_API_KEY in env.
 */
export async function fetchMatchesFromFootballData(
  competition = "CL",
  season?: number
): Promise<MatchRaw[]> {
  const apiKey = process.env.FOOTBALL_DATA_API_KEY;
  if (!apiKey) {
    throw new Error(
      "FOOTBALL_DATA_API_KEY not set. Get one from https://www.football-data.org/"
    );
  }

  const seasonParam = season ? `&season=${season}` : "";
  const url = `${FOOTBALL_DATA_URL}/competitions/${competition}/matches?limit=500${seasonParam}`;
  const res = await fetch(url, {
    headers: { "X-Auth-Token": apiKey }
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error fetching matches: ${res.status} ${text}`);
  }
  const json = await res.json();
  return json.matches as MatchRaw[];
}