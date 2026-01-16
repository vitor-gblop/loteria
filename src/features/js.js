/* --- LÓGICA JAVASCRIPT --- */

// Estado da Aplicação
const state = {
  balance: 100.0,
  betCost: 5.0,
  selectedNumbers: [],
  bets: [], // { id, numbers, status: 'pending'|'finished', drawnNumbers: [], winAmount: 0, redeemed: false }
  currentBetId: 0,
};

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  renderBetGrid();
  updateBalanceDisplay();
});

// --- Funções de Navegação ---
function navTo(screenId) {
  // Remove active de todas as telas
  document
    .querySelectorAll(".screen")
    .forEach((el) => el.classList.remove("active"));
  // Adiciona active na tela desejada
  document.getElementById(screenId).classList.add("active");

  // Atualiza Nav Bar
  document
    .querySelectorAll(".nav-item")
    .forEach((el) => el.classList.remove("active"));
  if (screenId === "screen-bet")
    document.getElementById("nav-bet").classList.add("active");
  if (screenId === "screen-history") {
    document.getElementById("nav-history").classList.add("active");
    renderHistory();
  }
}

// --- Lógica da Tela de Aposta ---
function renderBetGrid() {
  const grid = document.getElementById("bet-grid");
  grid.innerHTML = "";
  for (let i = 1; i <= 30; i++) {
    const ball = document.createElement("div");
    ball.className = "ball";
    ball.innerText = i;
    ball.onclick = () => toggleNumber(i, ball);
    grid.appendChild(ball);
  }
}

function toggleNumber(num, element) {
  const index = state.selectedNumbers.indexOf(num);

  if (index > -1) {
    // Remove se já existe
    state.selectedNumbers.splice(index, 1);
    element.classList.remove("selected");
  } else {
    // Adiciona se não existe (max 5)
    if (state.selectedNumbers.length < 5) {
      state.selectedNumbers.push(num);
      element.classList.add("selected");
    } else {
      alert("Você só pode escolher 5 números!");
    }
  }

  // Habilitar botão se tiver 5 números
  const btn = document.getElementById("btn-place-bet");
  btn.disabled = state.selectedNumbers.length !== 5;
}

function realizarAposta() {
  if (state.balance < state.betCost) {
    alert("Saldo insuficiente!");
    return;
  }

  // Debitar saldo
  state.balance -= state.betCost;
  updateBalanceDisplay();

  // Salvar aposta
  const newBet = {
    id: Date.now(),
    numbers: [...state.selectedNumbers].sort((a, b) => a - b),
    status: "pending", // pendente, ganhou, perdeu
    drawnNumbers: null,
    winAmount: 0,
    redeemed: false,
    date: new Date().toLocaleTimeString(),
  };
  state.bets.unshift(newBet); // Adiciona no começo da lista

  // Resetar UI
  state.selectedNumbers = [];
  document
    .querySelectorAll(".ball.selected")
    .forEach((el) => el.classList.remove("selected"));
  document.getElementById("btn-place-bet").disabled = true;

  alert("Aposta realizada com sucesso!");
  navTo("screen-history");
}

// --- Lógica da Tela de Histórico ---
function renderHistory() {
  const currentList = document.getElementById("list-current-bets");
  const pastList = document.getElementById("list-past-bets");

  currentList.innerHTML = "";
  pastList.innerHTML = "";

  const pendingBets = state.bets.filter((b) => b.status === "pending");
  const finishedBets = state.bets.filter((b) => b.status !== "pending");

  // Render Pendentes
  if (pendingBets.length === 0)
    currentList.innerHTML =
      '<p style="text-align:center; color:#999; padding:10px;">Sem apostas ativas.</p>';
  pendingBets.forEach((bet) => {
    currentList.appendChild(createBetCard(bet));
  });

  // Render Antigas
  if (finishedBets.length === 0)
    pastList.innerHTML =
      '<p style="text-align:center; color:#999; padding:10px;">Histórico vazio.</p>';
  finishedBets.forEach((bet) => {
    pastList.appendChild(createBetCard(bet));
  });
}

function createBetCard(bet) {
  const div = document.createElement("div");
  let statusClass =
    bet.status === "pending" ? "pending" : bet.winAmount > 0 ? "won" : "lost";
  let statusText =
    bet.status === "pending"
      ? "Aguardando Sorteio"
      : bet.winAmount > 0
      ? `GANHOU R$ ${bet.winAmount}`
      : "Não premiado";

  if (bet.redeemed) statusText = "RESGATADO";

  div.className = `bet-card ${statusClass}`;
  div.innerHTML = `
            <div>
                <strong>${bet.numbers.join(" - ")}</strong><br>
                <small>${bet.date}</small>
            </div>
            <div style="text-align:right; font-size:0.8rem; font-weight:bold;">
                ${statusText} <br> >
            </div>
        `;
  div.onclick = () => openDetails(bet.id);
  return div;
}

// --- Lógica da Tela de Detalhes / Resgate ---
let currentViewingBetId = null;

function openDetails(betId) {
  currentViewingBetId = betId;
  const bet = state.bets.find((b) => b.id === betId);
  if (!bet) return;

  navTo("screen-details");

  // Renderizar meus números
  const myNumbersContainer = document.getElementById("detail-my-numbers");
  myNumbersContainer.innerHTML = "";

  // Renderizar números sorteados (se houver)
  const drawnContainer = document.getElementById("detail-drawn-numbers");
  drawnContainer.innerHTML = "";
  const winnerBanner = document.getElementById("winner-banner");
  const drawStatus = document.getElementById("draw-status");

  if (bet.status === "pending") {
    winnerBanner.classList.add("hidden");
    drawStatus.innerText = "Sorteio às 20:00";
    drawnContainer.innerHTML =
      '<div style="grid-column: span 5; text-align:center; color:#ccc;">? ? ? ? ?</div>';

    // Apenas mostra os numeros escolhidos sem cor de resultado
    bet.numbers.forEach((n) => {
      const b = document.createElement("div");
      b.className = "ball selected"; // apenas visual
      b.innerText = n;
      myNumbersContainer.appendChild(b);
    });
  } else {
    // Sorteio realizado
    drawStatus.innerText = "Sorteio realizado";

    // Mostrar banner se ganhou e não resgatou
    if (bet.winAmount > 0 && !bet.redeemed) {
      winnerBanner.classList.remove("hidden");
      document.getElementById("prize-amount").innerText =
        bet.winAmount.toFixed(2);
    } else {
      winnerBanner.classList.add("hidden");
    }

    // Renderizar Meus Numeros com highlight de acerto
    bet.numbers.forEach((n) => {
      const b = document.createElement("div");
      const isMatch = bet.drawnNumbers.includes(n);
      b.className = `ball ${isMatch ? "result-match" : "result-miss"}`;
      b.innerText = n;
      myNumbersContainer.appendChild(b);
    });

    // Renderizar Numeros do Sorteio
    bet.drawnNumbers.forEach((n) => {
      const b = document.createElement("div");
      b.className = "ball";
      b.innerText = n;
      drawnContainer.appendChild(b);
    });
  }
}

function resgatarPremio() {
  const bet = state.bets.find((b) => b.id === currentViewingBetId);
  if (bet && bet.winAmount > 0 && !bet.redeemed) {
    state.balance += bet.winAmount;
    bet.redeemed = true;
    updateBalanceDisplay();
    alert(`Parabéns! R$ ${bet.winAmount} adicionados à sua conta.`);
    openDetails(currentViewingBetId); // Atualiza tela
  }
}

// --- Utilitários ---
function updateBalanceDisplay() {
  document.getElementById("user-balance").innerText = state.balance.toFixed(2);
}

// --- SIMULAÇÃO DE BACKEND (SORTEIO) ---
function simularSorteio() {
  // Gerar 5 números aleatórios únicos entre 1 e 30
  const drawn = [];
  while (drawn.length < 5) {
    const r = Math.floor(Math.random() * 30) + 1;
    if (drawn.indexOf(r) === -1) drawn.push(r);
  }
  drawn.sort((a, b) => a - b);

  // Processar todas as apostas pendentes
  let processedCount = 0;
  state.bets.forEach((bet) => {
    if (bet.status === "pending") {
      bet.drawnNumbers = drawn;

      // Calcular acertos
      const matches = bet.numbers.filter((n) => drawn.includes(n)).length;

      // Regra simples de prêmio
      if (matches >= 3) {
        bet.winAmount = matches * 100; // Ex: 3 acertos = 300 reais
      } else {
        bet.winAmount = 0;
      }

      bet.status = "finished";
      processedCount++;
    }
  });

  if (processedCount > 0) {
    alert(
      `Sorteio Realizado!\nNúmeros: ${drawn.join(
        "-"
      )}\n${processedCount} apostas conferidas.`
    );
    // Se estiver na tela de histórico, atualizar
    if (
      document.getElementById("screen-history").classList.contains("active")
    ) {
      renderHistory();
    }
  } else {
    alert("Não há apostas pendentes para sortear.");
  }
}
