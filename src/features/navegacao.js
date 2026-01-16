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
