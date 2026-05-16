'use strict';

// === ELO CONFIG ===
const ELO_BASE = 1200;
const K_MAX = 64;
const K_MIN = 16;

// Dynamic K-factor: new players get high K, veterans get lower K
function kFactor(gamesPlayed) {
  if (gamesPlayed < 5) return K_MAX;
  if (gamesPlayed < 20) return 40;
  if (gamesPlayed < 40) return 28;
  return K_MIN;
}

function expectedScore(rA, rB) {
  return 1 / (1 + Math.pow(10, (rB - rA) / 400));
}

function calcNewElos(winner, loser) {
  const kW = kFactor(winner.wins + winner.losses);
  const kL = kFactor(loser.wins + loser.losses);
  const expW = expectedScore(winner.elo, loser.elo);
  const expL = expectedScore(loser.elo, winner.elo);
  const deltaW = Math.round(kW * (1 - expW));
  const deltaL = Math.round(kL * (0 - expL));
  return { deltaW, deltaL };
}

// === STATE ===
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem('tt-elo-league');
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { players: [], matches: [] };
}

function saveState() {
  localStorage.setItem('tt-elo-league', JSON.stringify(state));
}

// === RENDER ===
function renderLeaderboard() {
  const tbody = document.getElementById('leaderboard-body');
  const sorted = [...state.players].sort((a, b) => b.elo - a.elo);

  tbody.innerHTML = '';
  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="empty-state">No players yet. Add one above.</td></tr>';
    return;
  }

  sorted.forEach((p, i) => {
    const tr = document.createElement('tr');
    tr.dataset.id = p.id;

    const streakClass = p.streak > 0 ? 'streak-pos' : p.streak < 0 ? 'streak-neg' : 'streak-zero';
    const streakText = p.streak > 0 ? `+${p.streak}W` : p.streak < 0 ? `${Math.abs(p.streak)}L` : '—';

    tr.innerHTML = `
      <td class="rank">${i + 1}</td>
      <td>${escHtml(p.name)}</td>
      <td class="elo-val">${p.elo}</td>
      <td>${p.wins}</td>
      <td>${p.losses}</td>
      <td class="${streakClass}">${streakText}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderSelects() {
  const winnerSel = document.getElementById('winner-select');
  const loserSel = document.getElementById('loser-select');
  const prevW = winnerSel.value;
  const prevL = loserSel.value;

  const sorted = [...state.players].sort((a, b) => b.elo - a.elo);

  [winnerSel, loserSel].forEach(sel => {
    const firstOpt = sel.options[0];
    sel.innerHTML = '';
    sel.appendChild(firstOpt);
    sorted.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.elo})`;
      sel.appendChild(opt);
    });
  });

  winnerSel.value = prevW;
  loserSel.value = prevL;
}

function renderHistory() {
  const list = document.getElementById('history-list');
  list.innerHTML = '';

  if (state.matches.length === 0) {
    list.innerHTML = '<li class="empty-state">No matches yet.</li>';
    return;
  }

  [...state.matches].reverse().forEach(m => {
    const li = document.createElement('li');
    const d = new Date(m.ts);
    const time = d.toLocaleDateString('no-NO', { day: '2-digit', month: '2-digit' })
      + ' ' + d.toLocaleTimeString('no-NO', { hour: '2-digit', minute: '2-digit' });

    li.innerHTML = `
      <span>
        <span class="match-winner">${escHtml(m.winnerName)}</span>
        <span style="color:#888"> def. </span>
        ${escHtml(m.loserName)}
      </span>
      <span class="match-delta">+${m.deltaW} / ${m.deltaL}</span>
      <span class="match-time">${time}</span>
    `;
    list.appendChild(li);
  });
}

function render() {
  renderLeaderboard();
  renderSelects();
  renderHistory();
}

// === ACTIONS ===
function addPlayer(name) {
  name = name.trim().toUpperCase();
  if (!name) return 'Enter a player name.';
  if (name.length > 20) return 'Name too long (max 20 chars).';
  if (state.players.some(p => p.name === name)) return `"${name}" already exists.`;

  state.players.push({
    id: crypto.randomUUID(),
    name,
    elo: ELO_BASE,
    wins: 0,
    losses: 0,
    streak: 0,
  });
  saveState();
  return null;
}

function logMatch(winnerId, loserId) {
  if (!winnerId || !loserId) return 'Select both players.';
  if (winnerId === loserId) return 'Winner and loser must be different players.';

  const winner = state.players.find(p => p.id === winnerId);
  const loser = state.players.find(p => p.id === loserId);
  if (!winner || !loser) return 'Player not found.';

  const { deltaW, deltaL } = calcNewElos(winner, loser);

  winner.elo += deltaW;
  loser.elo += deltaL;
  winner.wins++;
  loser.losses++;
  winner.streak = winner.streak > 0 ? winner.streak + 1 : 1;
  loser.streak = loser.streak < 0 ? loser.streak - 1 : -1;

  state.matches.push({
    id: crypto.randomUUID(),
    ts: Date.now(),
    winnerId,
    winnerName: winner.name,
    loserId,
    loserName: loser.name,
    deltaW,
    deltaL,
  });

  saveState();
  return { winner, loser, deltaW, deltaL };
}

// === FLASH ROW ===
function flashRow(playerId, cls) {
  const row = document.querySelector(`#leaderboard-body tr[data-id="${playerId}"]`);
  if (!row) return;
  row.classList.remove('flash-win', 'flash-loss');
  void row.offsetWidth;
  row.classList.add(cls);
  setTimeout(() => row.classList.remove(cls), 1000);
}

// === FORM HANDLERS ===
document.getElementById('player-form').addEventListener('submit', e => {
  e.preventDefault();
  const input = document.getElementById('player-name');
  const err = document.getElementById('player-error');
  const error = addPlayer(input.value);
  if (error) {
    err.textContent = error;
    return;
  }
  err.textContent = '';
  input.value = '';
  render();
  input.focus();
});

document.getElementById('match-form').addEventListener('submit', e => {
  e.preventDefault();
  const winnerId = document.getElementById('winner-select').value;
  const loserId = document.getElementById('loser-select').value;
  const errEl = document.getElementById('match-error');
  const resEl = document.getElementById('match-result');

  const result = logMatch(winnerId, loserId);
  if (typeof result === 'string') {
    errEl.textContent = result;
    resEl.textContent = '';
    return;
  }

  errEl.textContent = '';
  resEl.textContent = `${result.winner.name} +${result.deltaW} elo · ${result.loser.name} ${result.deltaL} elo`;

  render();

  flashRow(result.winner.id, 'flash-win');
  flashRow(result.loser.id, 'flash-loss');

  setTimeout(() => { resEl.textContent = ''; }, 4000);
});

// === UTILS ===
function escHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// === INIT ===
render();
