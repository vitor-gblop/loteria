/* --- LÓGICA JAVASCRIPT --- */

let maxSelectedNumbers = 15;
let minGain = minMatchesToWin = 10

// Estado da Aplicação
let state = {
    balance: 100.0,
    betCost: 5.0,
    selectedNumbers: [],
    bets: [], // { id, numbers, status: 'pending'|'finished', drawnNumbers: [], winAmount: 0, redeemed: false }
    currentBetId: 0,
};

// --- Utilitários ---
function updateBalanceDisplay() {
    document.getElementById("user-balance").innerText =
        state.balance.toFixed(2);
}

function simularSorteio() {
    // Simular sorteio a cada 2 minutos
    setInterval(simularSorteio, 5 * 60 * 1000);
}

function saveAppState() {
    localStorage.setItem("appState", JSON.stringify(state));
}

function loadAppState() {
    let savedState = localStorage.getItem("appState");
    return savedState ? JSON.parse(savedState) : state;
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
    if (loadAppState()) {
        state = loadAppState();

        updateBalanceDisplay();
        renderHistory();
    } else {
        saveAppState();
    }
    renderBetGrid();
});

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
        if (state.selectedNumbers.length < maxSelectedNumbers) {
            state.selectedNumbers.push(num);
            element.classList.add("selected");
        } else {
            alert("Você só pode escolher 5 números!");
        }
    }

    // Habilitar botão se tiver 5 números
    const btn = document.getElementById("btn-place-bet");
    btn.disabled = state.selectedNumbers.length !== maxSelectedNumbers;
}

function toggleNumbers() {
    // selecione números aleatórios
    state.selectedNumbers = [];
    while (state.selectedNumbers.length < maxSelectedNumbers) {
        const r = Math.floor(Math.random() * 30) + 1;
        if (state.selectedNumbers.indexOf(r) === -1) {
            state.selectedNumbers.push(r);
        }
    }

    // Atualiza UI com os numeros selecionados
    document.querySelectorAll(".ball").forEach((ball) => {
        const num = parseInt(ball.innerText);
        if (state.selectedNumbers.includes(num)) {
            ball.classList.add("selected");
        } else {
            ball.classList.remove("selected");
        }
    });

    // Enable bet button
    const btn = document.getElementById("btn-place-bet");
    btn.disabled = state.selectedNumbers.length !== maxSelectedNumbers;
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
    saveAppState();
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
        bet.status === "pending"
            ? "pending"
            : bet.winAmount > 0
            ? "won"
            : "lost";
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
        //
        state.balance += bet.winAmount;
        bet.redeemed = true;

        updateBalanceDisplay();
        saveAppState();
        //
        alert(`Parabéns! R$ ${bet.winAmount} adicionados à sua conta.`);
        openDetails(currentViewingBetId); // Atualiza tela
    }
}

(() => {
    simularSorteio();
})();
