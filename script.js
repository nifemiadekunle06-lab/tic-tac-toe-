/* =============================
   TIC TAC TOE — script.js
   ============================= */

// ── State ──────────────────────────────────────────────
const WINNING_COMBOS = [
  [0,1,2],[3,4,5],[6,7,8], // rows
  [0,3,6],[1,4,7],[2,5,8], // cols
  [0,4,8],[2,4,6]          // diagonals
];

let board        = Array(9).fill(null);
let currentPlayer = 'X';
let gameOver      = false;
let scores        = { X: 0, O: 0, tie: 0 };

// Load saved scores from localStorage
function loadScores() {
  const saved = localStorage.getItem('ttt_scores');
  if (saved) {
    try { scores = JSON.parse(saved); } catch(e) {}
  }
}

function saveScores() {
  localStorage.setItem('ttt_scores', JSON.stringify(scores));
}

// ── DOM refs ───────────────────────────────────────────
const cells         = document.querySelectorAll('.cell');
const statusText    = document.getElementById('status-text');
const scoreX        = document.getElementById('score-x');
const scoreO        = document.getElementById('score-o');
const scoreTie      = document.getElementById('score-tie');
const resetGameBtn  = document.getElementById('reset-game-btn');
const resetScoreBtn = document.getElementById('reset-score-btn');

// ── Render helpers ─────────────────────────────────────
function renderStatus(msg) {
  statusText.innerHTML = msg;
}

function setTurnStatus() {
  const mark  = currentPlayer;
  const cls   = mark === 'X' ? 'x-color' : 'o-color';
  const sym   = mark === 'X' ? '✕' : '○';
  renderStatus(`Player <span class="${cls}">${sym} ${mark}</span>'s turn`);
}

function renderScores() {
  scoreX.textContent   = scores.X;
  scoreO.textContent   = scores.O;
  scoreTie.textContent = scores.tie;
}

function bumpScore(el) {
  el.classList.remove('score-bump');
  // force reflow
  void el.offsetWidth;
  el.classList.add('score-bump');
}

// ── Game logic ─────────────────────────────────────────
function checkWinner() {
  for (const [a, b, c] of WINNING_COMBOS) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], combo: [a, b, c] };
    }
  }
  if (board.every(cell => cell !== null)) return { winner: 'tie', combo: [] };
  return null;
}

function handleClick(e) {
  const idx = parseInt(e.currentTarget.dataset.index);
  if (gameOver || board[idx]) return;

  // Place mark
  board[idx] = currentPlayer;
  const cell = cells[idx];
  cell.textContent = currentPlayer === 'X' ? '✕' : '○';
  cell.classList.add(currentPlayer.toLowerCase(), 'pop');
  cell.disabled = true;

  // Check result
  const result = checkWinner();

  if (result) {
    gameOver = true;
    disableAllCells();

    if (result.winner === 'tie') {
      renderStatus(`<span class="tie-color">It's a tie! 🤝</span>`);
      scores.tie++;
      bumpScore(scoreTie);
    } else {
      const mark  = result.winner;
      const cls   = mark === 'X' ? 'x-color' : 'o-color';
      const sym   = mark === 'X' ? '✕' : '○';
      renderStatus(`Player <span class="${cls}">${sym} ${mark}</span> wins! 🎉`);
      result.combo.forEach(i => cells[i].classList.add('winning'));
      scores[mark]++;
      bumpScore(mark === 'X' ? scoreX : scoreO);
    }

    renderScores();
    saveScores();
  } else {
    // Switch player
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
    setTurnStatus();
  }
}

function disableAllCells() {
  cells.forEach(cell => cell.disabled = true);
}

// ── Reset ──────────────────────────────────────────────
function resetGame() {
  board         = Array(9).fill(null);
  currentPlayer = 'X';
  gameOver      = false;

  cells.forEach(cell => {
    cell.textContent = '';
    cell.disabled    = false;
    cell.className   = 'cell'; // strip all state classes
  });

  setTurnStatus();
}

function resetScoreboard() {
  scores = { X: 0, O: 0, tie: 0 };
  renderScores();
  saveScores();
}

// ── Event listeners ────────────────────────────────────
cells.forEach(cell => cell.addEventListener('click', handleClick));
resetGameBtn.addEventListener('click', resetGame);
resetScoreBtn.addEventListener('click', resetScoreboard);

// ── Init ───────────────────────────────────────────────
loadScores();
renderScores();
setTurnStatus();
