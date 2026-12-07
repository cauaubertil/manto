/* ============================================================
   Página de favoritos
   ============================================================ */

(function () {
  'use strict';

  const { $, esc, fmt, porId, resumoOfertas, cardHTML, jerseySVG, toast, ICON } = window.Manto;
  const container = $('#favoritos-conteudo');

  function renderizar() {
    const ids = window.Manto.favoritos;
    const camisas = ids.map(porId).filter(Boolean);

    document.title = camisas.length
      ? `Favoritos (${camisas.length}) — Manto`
      : 'Favoritos — Manto';

    if (!camisas.length) {
      container.innerHTML = `
        <div class="favorites-empty">
          <div class="empty-jersey">${jerseySVG(porId('flamengo-2025-casa') || window.CAMISAS[0], 'jersey-ghost')}</div>
          <h2>Sua lista está vazia</h2>
          <p>Toque no coração das camisas que você gostou. Elas ficam guardadas aqui, com o menor preço sempre atualizado.</p>
          <a class="btn btn-primary" href="index.html">Explorar camisas ${ICON.arrow}</a>
        </div>`;
      return;
    }

    const resumos = camisas.map((camisa) => ({
      camisa,
      resumo: resumoOfertas(camisa)
    })).filter((item) => item.resumo);

    const economiaTotal = resumos.reduce((soma, item) => {
      const precos = item.camisa.ofertas.map((oferta) => oferta.preco);
      return soma + (Math.max(...precos) - Math.min(...precos));
    }, 0);

    const melhorPreco = resumos.reduce((menor, item) =>
      item.resumo.menor.preco < menor ? item.resumo.menor.preco : menor, Infinity);

    container.innerHTML = `
      <div class="favorites-stats">
        <div class="fav-stat">
          <span class="fav-stat-icon">${ICON.heart}</span>
          <div><strong>${camisas.length}</strong><span>${camisas.length === 1 ? 'camisa salva' : 'camisas salvas'}</span></div>
        </div>
        <div class="fav-stat">
          <span class="fav-stat-icon">${ICON.tag}</span>
          <div><strong>${fmt(economiaTotal)}</strong><span>economia potencial na lista</span></div>
        </div>
        <div class="fav-stat">
          <span class="fav-stat-icon">${ICON.shield}</span>
          <div><strong>${Number.isFinite(melhorPreco) ? fmt(melhorPreco) : '—'}</strong><span>menor preço entre os favoritos</span></div>
        </div>
        <button class="btn btn-ghost fav-clear" type="button" id="limpar-favoritos">Limpar lista</button>
      </div>

      <div class="favorites-toolbar">
        <h2>${camisas.length} ${camisas.length === 1 ? 'camisa guardada' : 'camisas guardadas'}</h2>
        <span>Os preços consideram a oferta mais barata de cada modelo.</span>
      </div>

      <div class="cards" id="grid-favoritos">
        ${resumos.map((item) => cardHTML(item.camisa)).join('')}
      </div>

      <p class="favorites-note">${ICON.shield} Favoritos salvos no seu navegador. Nenhum dado é enviado para servidores.</p>`;

    $('#limpar-favoritos').addEventListener('click', () => {
      window.Manto.limparFavoritos();
      toast('Lista de favoritos limpa.');
      renderizar();
    });
  }

  document.addEventListener('manto:favoritos', () => renderizar());
  renderizar();
})();
