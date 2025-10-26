// Lista de cores disponíveis (hexadecimal)
const cores = ["#ff0000", "#0000ff", "#00ff00", "#ffff00", "#ff00ff", "#00ffff", "#ffffff", "#000000"];

const colorGrid = document.getElementById("colorGrid");
let corEscolhida = null;

// Criar botões de cor dinamicamente
cores.forEach(cor => {
    const btn = document.createElement("div");
    btn.className = "color-btn";
    btn.style.backgroundColor = cor;

    // Clique pra selecionar a cor
    btn.addEventListener("click", () => {
        corEscolhida = cor;
        // Visual: destacar a cor selecionada
        document.querySelectorAll(".color-btn").forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
        // Salvar no localStorage pro jogo pegar
        localStorage.setItem("corCarro", corEscolhida);
    });

    colorGrid.appendChild(btn);
});

// Salvar o nome do jogador
const startBtn = document.getElementById("startGameBtn");
startBtn.addEventListener("click", () => {
    const nome = document.getElementById("playerName").value.trim();
    if (!nome) {
        alert("Digite seu nome antes de prosseguir!");
        return;
    }
    localStorage.setItem("nomeJogador", nome);

    if (!corEscolhida) {
        alert("Escolha uma cor para o carro antes de prosseguir!");
        return;
    }

    // Vai pra página do jogo
    window.location.href = "jogo.html";
});