import { Match, Override } from "./types";
import { expectedScore, updateRatings } from "./elo";

/**
 * Simple Poisson sampler using Knuth algorithm.
 */
function samplePoisson(lambda: number) {
  const L = Math.exp(-lambda);
  let p = 1.0;
  let k = 0;
  while (p > L) {
    k++;
    p *= Math.random();
    if (k > 50) break;
  }
  return Math.max(0, k - 1);
}

/**
 * Simulate possible score for two teams given ratings and homeAdv.
 */
export function simulateScore(
  ratingHome: number,
  ratingAway: number,
  homeAdvGoals = 0.2
) {
  const base = 1.35;
  const diff = (ratingHome - ratingAway) / 400;
  let lambdaH = Math.max(0.2, base + diff * 0.6 + homeAdvGoals);
  let lambdaA = Math.max(0.2, base - diff * 0.6);
  const gH = samplePoisson(lambdaH);
  const gA = samplePoisson(lambdaA);
  return { homeGoals: gH, awayGoals: gA };
}

/**
 * Simulate outcome category (win/draw/loss) using Elo expected score and fixed draw probability.
 */
export function simulateOutcomeCategory(
  ratingHome: number,
  ratingAway: number,
  homeAdv = 0,
  drawProbability = 0.24
) {
  const ph = expectedScore(ratingHome, ratingAway, homeAdv);
  const phWin = ph * (1 - drawProbability);
  const paWin = (1 - ph) * (1 - drawProbability);
  const r = Math.random();
  if (r < phWin) return "HOME";
  if (r < phWin + drawProbability) return "DRAW";
  return "AWAY";
}

/**
 * Replays matches in chronological order, applying real results where present, 
 * overrides if provided, or simulated results otherwise.
 */
export function replayMatchesAndComputeRatings(
  matches: Match[],
  overrides: Override[] = [],
  opts: { initialRating: number; kFactor: number; homeAdvantage: number }
) {
  const { initialRating, kFactor, homeAdvantage } = opts;
  const overrideMap = new Map<number, Override>();
  for (const o of overrides) overrideMap.set(o.matchId, o);

  const ratings = new Map<number | string, number>();
  const ensureTeam = (id: number | string) => {
    if (!ratings.has(id)) ratings.set(id, initialRating);
  };
  for (const m of matches) {
    ensureTeam(m.home.id);
    ensureTeam(m.away.id);
  }

  const sorted = matches.slice().sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const appliedMatches: Match[] = [];

  for (const m of sorted) {
    const homeId = m.home.id;
    const awayId = m.away.id;
    let homeGoals: number | null = null;
    let awayGoals: number | null = null;
    let usedOverride = false;
    let simulated = false;

    // 1) Check override
    const ov = overrideMap.get(m.id);
    if (ov) {
      homeGoals = ov.homeGoals;
      awayGoals = ov.awayGoals;
      usedOverride = true;
    } else if (m.homeGoals !== null && m.awayGoals !== null && m.status === "FINISHED") {
      homeGoals = m.homeGoals;
      awayGoals = m.awayGoals;
    } else {
      const rHome = ratings.get(homeId) ?? initialRating;
      const rAway = ratings.get(awayId) ?? initialRating;
      const category = simulateOutcomeCategory(rHome, rAway, homeAdvantage, 0.24);
      const score = simulateScore(rHome, rAway, homeAdvantage / 400);
      if (category === "HOME" && score.homeGoals <= score.awayGoals) {
        score.homeGoals = score.awayGoals + 1;
      } else if (category === "AWAY" && score.awayGoals <= score.homeGoals) {
        score.awayGoals = score.homeGoals + 1;
      } else if (category === "DRAW" && score.homeGoals !== score.awayGoals) {
        score.awayGoals = score.homeGoals;
      }
      homeGoals = score.homeGoals;
      awayGoals = score.awayGoals;
      simulated = true;
    }

    const rA = ratings.get(homeId) ?? initialRating;
    const rB = ratings.get(awayId) ?? initialRating;
    let actualA = 0.5;
    if (homeGoals > awayGoals) actualA = 1;
    else if (homeGoals < awayGoals) actualA = 0;
    const { newA, newB } = updateRatings(rA, rB, actualA, kFactor, homeAdvantage);
    ratings.set(homeId, newA);
    ratings.set(awayId, newB);

    appliedMatches.push({
      ...m,
      homeGoals,
      awayGoals,
      usedOverride,
      simulated
    });
  }

  return {
    matches: appliedMatches,
    ratings
  };
}