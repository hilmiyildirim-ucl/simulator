import { Match, Rating } from "./types";

export type EloOptions = {
  initialRating?: number;
  kFactor?: number;
  homeAdvantage?: number; // in rating points
};

export function expectedScore(rA: number, rB: number, homeAdvantage = 0) {
  const d = rA + homeAdvantage - rB;
  return 1 / (1 + Math.pow(10, -d / 400));
}

export function updateRatings(
  rA: number,
  rB: number,
  actualA: number,
  k: number,
  homeAdvantage = 0
) {
  const expA = expectedScore(rA, rB, homeAdvantage);
  const expB = 1 - expA;
  const newA = rA + k * (actualA - expA);
  const newB = rB + k * ((1 - actualA) - expB);
  return { newA, newB };
}

export function ratingsToArray(ratingsMap: Map<number | string, number>) : Rating[] {
  const arr: Rating[] = [];
  for (const [teamId, rating] of ratingsMap.entries()) {
    arr.push({ teamId, teamName: String(teamId), rating: Math.round(rating * 100) / 100 });
  }
  return arr;
}