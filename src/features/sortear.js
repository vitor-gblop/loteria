// --- SIMULAÇÃO DE BACKEND (SORTEIO) ---
function simularSorteio() {
    // Gerar 5 números aleatórios únicos entre 1 e 30
    const drawn = [];
    while (drawn.length < maxSelectedNumbers) {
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
            if (matches >= minMatchesToWin) {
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
            document
                .getElementById("screen-history")
                .classList.contains("active")
        ) {
            renderHistory();
            saveAppState();
        }
    } else {
        alert("Não há apostas pendentes para sortear.");
    }
}
