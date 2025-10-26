const colors = ['#0b5fff','#ff1e1e','#ffd400','#00b050','#6b2bbf','#ff79c6','#000000','#6b3b1a','#ff7f00','#00cccc'];
const colorGrid = document.getElementById('colorGrid');
let selectedColor = colors[0];

// Cria botões de cores
colors.forEach(c => {
  const btn = document.createElement('button');
  btn.style.background = c;
  btn.className = 'color-btn';
  btn.addEventListener('click', () => selectedColor = c);
  colorGrid.appendChild(btn);
});

// Quando apertar o botão "Prosseguir"
document.getElementById('startGameBtn').addEventListener('click', () => {
  const name = document.getElementById('playerName').value || 'Player';
  localStorage.setItem('playerName', name);    // salva nome
  localStorage.setItem('playerColor', selectedColor); // salva cor
  window.location.href = "game.html"; // redireciona para o jogo
});
