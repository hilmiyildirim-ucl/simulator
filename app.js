const API_BASE = "http://localhost:3000";

const el = (id) => document.getElementById(id);

async function loadFixtures() {
  const season = el("season").value;
  const res = await fetch(`${API_BASE}/fixtures?season=${season}`);
  const json = await res.json();
  const tbody = el("fixturesTable").querySelector("tbody");
  tbody.innerHTML = "";
  json.matches.forEach(m => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${m.id}</td>
      <td>${new Date(m.date).toLocaleString()}</td>
      <td>${m.home.name}</td>
      <td>${m.away.name}</td>
      <td>${m.homeGoals !== null ? m.homeGoals + " - " + m.awayGoals : "-"}</td>
      <td>
        <input data-id="${m.id}" class="ov-home" type="number" style="width:48px" placeholder="H" />
        -
        <input data-id="${m.id}" class="ov-away" type="number" style="width:48px" placeholder="A" />
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function simulate() {
  const season = Number(el("season").value);
  const initialRating = Number(el("initRating").value);
  const kFactor = Number(el("kFactor").value);
  const homeAdvantage = Number(el("homeAdv").value);

  const overrides = [];
  document.querySelectorAll(".ov-home").forEach(i => {
    const id = Number(i.dataset.id);
    const h = i.value;
    const a = document.querySelector(`.ov-away[data-id='${id}']`).value;
    if (h !== "" && a !== "") {
      overrides.push({ matchId: id, homeGoals: Number(h), awayGoals: Number(a) });
    }
  });

  const body = {
    season,
    overrides,
    initialRating,
    kFactor,
    homeAdvantage
  };

  const res = await fetch(`${API_BASE}/simulate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const json = await res.json();
  populateMatches(json.matches);
  populateRatings(json.ratings);
}

function populateMatches(matches) {
  const tbody = el("fixturesTable").querySelector("tbody");
  tbody.innerHTML = "";
  matches.forEach(m => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${m.id}</td>
      <td>${new Date(m.date).toLocaleString()}</td>
      <td>${m.home.name}</td>
      <td>${m.away.name}</td>
      <td>${m.homeGoals} - ${m.awayGoals} ${m.usedOverride ? "(override)" : m.simulated ? "(simulated)" : "(real)"}</td>
      <td></td>
    `;
    tbody.appendChild(tr);
  });
}

function populateRatings(ratings) {
  const tbody = el("ratingsTable").querySelector("tbody");
  tbody.innerHTML = "";
  ratings.forEach(r => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${r.teamName}</td><td>${r.rating}</td>`;
    tbody.appendChild(tr);
  });
}

el("load").addEventListener("click", loadFixtures);
el("simulate").addEventListener("click", simulate);

// load default on open
loadFixtures();