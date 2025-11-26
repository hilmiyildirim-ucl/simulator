export type Team = {
  id: number | string;
  name: string;
  shortName?: string;
  tla?: string;
};

export type MatchRaw = {
  id: number;
  utcDate: string; // ISO date
  status: string;
  matchday?: number;
  homeTeam: { id: number; name: string };
  awayTeam: { id: number; name: string };
  score: {
    fullTime: { homeTeam: number | null; awayTeam: number | null };
    winner: "HOME_TEAM" | "AWAY_TEAM" | "DRAW" | null;
  };
};

export type Match = {
  id: number;
  date: string;
  status: string;
  matchday?: number;
  home: Team;
  away: Team;
  homeGoals: number | null;
  awayGoals: number | null;
  usedOverride?: boolean;
  simulated?: boolean;
};

export type Override = {
  matchId: number;
  homeGoals: number;
  awayGoals: number;
};

export type Rating = {
  teamId: number | string;
  teamName: string;
  rating: number;
};