# UEFA Champions League Simulator

This project fetches UEFA Champions League fixtures/results, computes Elo ratings for teams, and can simulate remaining matches. Users may override results and re-run the rating calculation to see how the ranking changes.

Features
- Fetch fixtures and results from football-data.org (configurable provider).
- Elo-based rating system with configurable K factor and home advantage.
- Simulates missing results using Elo-derived probabilities and Poisson score sampling.
- Accepts user overrides for match scores and recalculates ratings.
- Small static frontend to view fixtures, edit overrides, and re-run simulation.

Prerequisites
- Node 18+ (or a Node version that supports fetch)
- An API key for https://www.football-data.org/ (set FOOTBALL_DATA_API_KEY)
- Git and a GitHub repository (you can create one at https://github.com/new)

Quick start
1. Copy files into a new folder (or clone the repo) and create a branch:
   git checkout -b feat/ucl-simulator-with-ui

2. Install dependencies:
   npm install

3. Add .env with FOOTBALL_DATA_API_KEY (see .env.example)

4. Run in dev mode (server only):
   npm run dev

   The backend runs on http://localhost:3000

5. To serve the static frontend during development, you can open web/index.html in a browser (or serve the folder using a static server).

Endpoints
- GET /fixtures
  - Query: season (optional), competition (default CL)
  - Fetch raw fixtures

- POST /simulate
  - Body:
    {
      "season": 2024,
      "competition": "CL",
      "overrides": [{"matchId":123, "homeGoals":2, "awayGoals":1}],
      "initialRating":1500,
      "kFactor":20,
      "homeAdvantage":50
    }
  - Returns matches (applied real / override / simulated) and final Elo ratings.

If you'd like, I can:
- Provide a script to initialize the GitHub repo and push these files,
- Or create the branch and open a PR for you (I’ll need permission to access the repo to perform that).