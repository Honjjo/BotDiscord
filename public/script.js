document.addEventListener('DOMContentLoaded', async () => {
  const reqUser = await fetch('/api/user');
  const resUser = await reqUser.json();

  const telaLogin = document.getElementById('login-screen');
  const telaApp = document.getElementById('app-screen');

  if (resUser.logado) {
    telaLogin.style.display = 'none';
    telaApp.style.display = 'block';
    
    const reqRanking = await fetch('/api/ranking');
    const ranking = await reqRanking.json();
    
    renderizar(resUser.user, ranking);
  } else {
    telaLogin.style.display = 'block';
    telaApp.style.display = 'none';
  }
});

const escaparHTML = (texto) => {
  return String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
};

const renderizar = (usuarioLogado, dados) => {
  const divPodio = document.getElementById('podio');
  const divSuaPosicao = document.getElementById('sua-posicao');

  if (!dados || dados.length === 0) return;

  const top3 = [...dados].slice(0, 3);
  const podioVisual = [top3[1], top3[0], top3[2]].filter(Boolean); // 2º, 1º, 3º

  divPodio.innerHTML = podioVisual.map((j) => {
    const rankReal = dados.findIndex(d => d.id === j.id) + 1;
    const ehPrimeiro = rankReal === 1;
    
    return `
      <div class="card ${ehPrimeiro ? 'primeiro-lugar' : 'segundo-terceiro'}">
          <div class="posicao-badge">${ehPrimeiro ? '1º 👑' : `${rankReal}º`}</div>
          <img src="${escaparHTML(j.avatar)}" alt="Avatar" class="avatar">
          <div class="nome">${escaparHTML(j.username)}</div>
          <div class="xp">${j.xp} XP</div>
      </div>
    `;
  }).join('');

  const posicaoReal = dados.findIndex(d => d.id === usuarioLogado.id) + 1;
  divSuaPosicao.innerHTML = `
    <div class="sua-posicao-title"><span>🚩</span> Sua posição</div>
    <div class="sua-posicao-card">
      <div class="posicao-info">
         <span class="pos-num">${posicaoReal > 0 ? posicaoReal + 'º' : '--'}</span>
         <img src="${escaparHTML(usuarioLogado.avatar)}" alt="Avatar" class="avatar-small">
         <div class="nome-info">
           <div class="nome">${escaparHTML(usuarioLogado.username)}</div>
           <div class="sub">Nível ${usuarioLogado.level || 1}</div>
         </div>
      </div>
      <div class="xp-info">${usuarioLogado.xp || 0} XP</div>
    </div>
  `;
};