/* ============================================================
   Página de detalhe: melhor preço, ofertas e similares
   ============================================================ */

(function () {
  'use strict';

  const { $, $$, esc, fmt, resumoOfertas, ofertasValidas, jerseySVG, cardHTML, porId, toast, ICON } = window.Manto;

  const container = $('#detalhe');
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const camisa = porId(id);
  let tamanho = params.get('tam') || '';

  if (!tamanho || !camisa || !camisa.ofertas.some((oferta) => oferta.tamanhos.includes(tamanho))) {
    tamanho = '';
  }

  const estrela = ICON.star;
  const hrefCatalogo = (parametro) => `index.html?${parametro}`;
  let restaurarFocoTamanho = false;

  const config = window.MANTO_CONFIG || {};
  const dadosReais = Boolean(
    camisa
    && camisa.ofertasImportadas
    && window.OFERTAS_REAIS
    && window.OFERTAS_REAIS.atualizadoEm
  );
  const formatarData = (iso) => {
    const partes = String(iso || '').slice(0, 10).split('-').map(Number);
    if (partes.length !== 3 || partes.some((n) => !Number.isFinite(n))) return '';
    const data = new Date(partes[0], partes[1] - 1, partes[2]);
    return Number.isNaN(data.getTime()) ? '' : data.toLocaleDateString('pt-BR');
  };
  const avisoAtualizacao = dadosReais
    ? `Atualizado em ${formatarData(window.OFERTAS_REAIS.atualizadoEm)}`
    : 'Simulação · preços ilustrativos';
  const avisoAfiliados = config.divulgacaoAfiliados
    ? ' Alguns links são de afiliado: podemos receber comissão, sem custo para você.'
    : '';

  function atualizarURL() {
    if (!/^https?:$/.test(window.location.protocol)) return;
    const novos = new URLSearchParams(window.location.search);
    if (tamanho) {
      novos.set('tam', tamanho);
    } else {
      novos.delete('tam');
    }
    const query = novos.toString();
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    } catch (erro) { /* sem histórico */ }
  }

  function paginaNaoEncontrada() {
    document.title = 'Camisa não encontrada — Manto';
    container.innerHTML = `
      <div class="not-found">
        <div class="empty-jersey">${jerseySVG(porId('flamengo-2025-casa') || window.CAMISAS[0], 'jersey-ghost')}</div>
        <p class="eyebrow eyebrow-dark">Ops</p>
        <h1>Não encontramos essa camisa</h1>
        <p>O link pode estar incorreto ou o modelo saiu do catálogo. Veja outras opções abaixo.</p>
        <a class="btn btn-primary" href="index.html">Voltar ao catálogo</a>
      </div>`;
  }

  function ofertaHTML(oferta, indice, total) {
    const lojaInfo = (window.LOJAS || {})[oferta.loja] || { nota: 0, cor: '#0c3b32' };
    const melhor = indice === 0;
    const desconto = oferta.precoDe ? Math.round((1 - oferta.preco / oferta.precoDe) * 100) : 0;
    const totalComFrete = oferta.preco + oferta.frete;
    const link = typeof oferta.url === 'string' && /^https?:\/\//i.test(oferta.url.trim())
      ? oferta.url.trim()
      : '';

    const acao = link
      ? `<a class="btn ${melhor ? 'btn-primary' : 'btn-outline'}" href="${esc(link)}"
          target="_blank" rel="sponsored noopener noreferrer"
          data-oferta data-loja="${esc(oferta.loja)}" data-preco="${oferta.preco}">
          Ir à loja ${ICON.arrow}
        </a>`
      : `<button class="btn ${melhor ? 'btn-primary' : 'btn-outline'}" type="button"
          data-oferta data-loja="${esc(oferta.loja)}" data-preco="${oferta.preco}">
          Ir à loja ${ICON.arrow}
        </button>`;

    return `<div class="offer${melhor ? ' is-best' : ''}">
      <div class="offer-store">
        <span class="store-dot" style="background:${lojaInfo.cor}"></span>
        <div>
          <strong>${esc(oferta.loja)}</strong>
          <span class="offer-rating">${estrela} ${Number(lojaInfo.nota).toFixed(1).replace('.', ',')}</span>
        </div>
      </div>
      <div class="offer-price">
        <strong>${fmt(oferta.preco)}</strong>
        ${oferta.precoDe ? `<s>${fmt(oferta.precoDe)}</s>` : ''}
        <small>${oferta.parcelas}× de ${fmt(oferta.preco / oferta.parcelas)}</small>
      </div>
      <div class="offer-ship">
        ${oferta.frete === 0
          ? `<span class="ship-free">Frete grátis</span>`
          : `<span>Frete ${fmt(oferta.frete)}</span>`}
        <small>Total: ${fmt(totalComFrete)}</small>
      </div>
      <div class="offer-sizes" aria-label="Tamanhos disponíveis na ${esc(oferta.loja)}">
        ${oferta.tamanhos.map((tam) => `<span class="offer-size${tam === tamanho ? ' is-picked' : ''}">${tam}</span>`).join('')}
      </div>
      <div class="offer-action">
        ${melhor ? '<span class="best-badge">Melhor preço</span>' : ''}
        ${acao}
        ${desconto > 0 ? `<span class="offer-off">-${desconto}%</span>` : ''}
      </div>
    </div>`;
  }

  function spreadHTML(ofertas) {
    if (!ofertas.length) return '';
    const precos = ofertas.map((oferta) => oferta.preco);
    const menor = Math.min(...precos);
    const maior = Math.max(...precos);
    const intervalo = maior - menor || 1;

    const pontos = ofertas.map((oferta) => {
      const info = (window.LOJAS || {})[oferta.loja] || { cor: '#0c3b32' };
      const posicao = 4 + ((oferta.preco - menor) / intervalo) * 92;
      return `<span class="spread-dot" style="left:${posicao}%;--dot:${info.cor}"
        title="${esc(oferta.loja)}: ${fmt(oferta.preco)}"></span>`;
    }).join('');

    return `<div class="price-spread">
      <div class="spread-head">
        <h2>Faixa de preço nas lojas</h2>
        <span>${ofertas.length} ${ofertas.length === 1 ? 'oferta' : 'ofertas'}${tamanho ? ` no tamanho ${tamanho}` : ''}</span>
      </div>
      <div class="spread-track" aria-hidden="true">
        <span class="spread-line"></span>
        ${pontos}
      </div>
      <div class="spread-labels">
        <span>Menor: <strong>${fmt(menor)}</strong></span>
        <span>Maior: <strong>${fmt(maior)}</strong></span>
      </div>
    </div>`;
  }

  function similares() {
    const mesmaLiga = (item) => item.liga === camisa.liga;
    const mesmaVersao = (item) => item.versao === camisa.versao;
    const ordem = [
      ...window.CAMISAS.filter((item) => item.time === camisa.time && item.id !== camisa.id),
      ...window.CAMISAS.filter((item) => item.id !== camisa.id && item.time !== camisa.time && mesmaLiga(item) && mesmaVersao(item)),
      ...window.CAMISAS.filter((item) => item.id !== camisa.id && item.time !== camisa.time && mesmaLiga(item)),
      ...window.CAMISAS.filter((item) => item.id !== camisa.id && item.time !== camisa.time && !mesmaLiga(item))
    ];

    const vistos = new Set();
    const escolhidos = [];

    for (const item of ordem) {
      if (vistos.has(item.id)) continue;
      vistos.add(item.id);
      if (!ofertasValidas(item, tamanho).length) continue;
      escolhidos.push(item);
      if (escolhidos.length === 4) break;
    }

    return escolhidos;
  }

  function render() {
    if (!camisa) {
      paginaNaoEncontrada();
      return;
    }

    const resumo = resumoOfertas(camisa, tamanho);
    if (!resumo) {
      tamanho = '';
    }
    const resumoFinal = resumo || resumoOfertas(camisa);

    if (!resumoFinal) {
      document.title = `${camisa.titulo} — sem ofertas — Manto`;
      container.innerHTML = `
        <div class="not-found">
          <div class="empty-jersey">${jerseySVG(camisa, 'jersey-ghost')}</div>
          <p class="eyebrow eyebrow-dark">Sem ofertas</p>
          <h1>Nenhuma loja com este modelo agora</h1>
          <p>Estamos sem ofertas válidas para esta camisa no momento. Veja outros modelos enquanto isso.</p>
          <a class="btn btn-primary" href="index.html">Voltar ao catálogo</a>
        </div>`;
      return;
    }

    const { ofertas, menor } = resumoFinal;

    const economia = ofertas.length > 1
      ? ofertas[ofertas.length - 1].preco - ofertas[0].preco
      : 0;
    const desconto = menor.precoDe ? Math.round((1 - menor.preco / menor.precoDe) * 100) : 0;
    const tamanhos = window.Manto.tamanhosDaCamisa(camisa);
    const capaCor = camisa.cores[0];
    const capaTint = window.Manto.hexToRgba(capaCor, 0.22);
    const capaTint2 = window.Manto.hexToRgba(camisa.cores[1], 0.12);

    const ofertasOrdenadas = ofertas.slice().sort((a, b) => a.preco - b.preco || a.frete - b.frete);
    const ofertaDe = menor.precoDe ? `<s>${fmt(menor.precoDe)}</s>` : '';
    const parcelas = menor.preco / menor.parcelas;
    const nota = camisa.avaliacao.toFixed(1).replace('.', ',');

    const tamanhoBotoes = tamanhos.map((tam) => {
      const quantidade = ofertasValidas(camisa, tam).length;
      const ativo = tam === tamanho;
      return `<button type="button" class="size-chip${ativo ? ' is-active' : ''}" data-tamanho="${tam}"
        aria-pressed="${ativo}" title="${quantidade} ${quantidade === 1 ? 'oferta' : 'ofertas'} neste tamanho">
        ${tam}<span class="size-quantity">${quantidade}</span>
      </button>`;
    }).join('');

    const especificacoes = [
      ['Time', camisa.time],
      ['Liga', camisa.liga],
      ['Temporada', camisa.temporada],
      ['Versão', camisa.versao],
      ['Material', 'Poliéster reciclado com painéis de ventilação'],
      ['Caimento', camisa.versao === 'Jogador' ? 'Ajustado ao corpo' : camisa.versao === 'Retrô' ? 'Amplo, estilo vintage' : 'Regular'],
      ['Escudo', camisa.versao === 'Jogador' ? 'Termoaplicado' : 'Bordado'],
      ['Garantia', '7 dias para troca de tamanho']
    ];

    const fichas = especificacoes.map(([rotulo, valor]) => `
      <div class="spec-row"><dt>${rotulo}</dt><dd>${esc(valor)}</dd></div>`).join('');

    const listaOfertas = ofertasOrdenadas.map((oferta, indice) =>
      ofertaHTML(oferta, indice, ofertasOrdenadas.length)).join('');

    const semTamanho = tamanho
      ? camisa.ofertas.filter((oferta) => !oferta.tamanhos.includes(tamanho)).length
      : 0;

    const favorito = window.Manto.ehFavorito(camisa.id);

    container.innerHTML = `
      <nav class="breadcrumb" aria-label="Trilha de navegação">
        <a href="index.html">Início</a>
        <span aria-hidden="true">/</span>
        <a href="${hrefCatalogo(`liga=${encodeURIComponent(camisa.liga)}`)}">${esc(camisa.liga)}</a>
        <span aria-hidden="true">/</span>
        <a href="${hrefCatalogo(`time=${encodeURIComponent(camisa.time)}`)}">${esc(camisa.time)}</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">${esc(camisa.titulo)}</span>
      </nav>

      <section class="detail-top">
        <div class="detail-media">
          <div class="media-frame" style="--tint:${capaTint};--tint2:${capaTint2}">
            <span class="media-version">${esc(camisa.versao)}</span>
            <button class="fav-btn fav-btn-lg${favorito ? ' is-fav' : ''}" type="button" data-fav="${esc(camisa.id)}"
              aria-pressed="${favorito}" aria-label="${favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
              ${ICON.heart}
            </button>
            ${jerseySVG(camisa)}
            <span class="media-caption">Ilustração artística inspirada nas cores do clube. Sem escudo oficial.</span>
          </div>
          <dl class="media-facts">
            <div><dt>Time</dt><dd>${esc(camisa.time)}</dd></div>
            <div><dt>Liga</dt><dd>${esc(camisa.liga)}</dd></div>
            <div><dt>Temporada</dt><dd>${esc(camisa.temporada)}</dd></div>
            <div><dt>Versão</dt><dd>${esc(camisa.versao)}</dd></div>
          </dl>
        </div>

        <div class="detail-info">
          <p class="detail-kicker">${esc(camisa.liga)} · ${esc(camisa.temporada)}</p>
          <h1>${esc(camisa.titulo)}</h1>
          <p class="detail-rating">
            <span class="rating-star">${estrela}</span>
            <strong>${nota}</strong>
            <span>(${camisa.avaliacoes} avaliações)</span>
            <span class="dot" aria-hidden="true"></span>
            <span>${camisa.ofertas.length} lojas comparadas</span>
          </p>
          <p class="detail-desc">${esc(camisa.descricao)}</p>

          <div class="best-box">
            <div class="best-main">
              <span class="best-label">Melhor preço${tamanho ? ` no tamanho ${tamanho}` : ''}</span>
              <div class="best-value">
                <strong>${fmt(menor.preco)}</strong>
                ${ofertaDe}
                ${desconto > 0 ? `<span class="best-discount">-${desconto}%</span>` : ''}
              </div>
              <p class="best-meta">
                na <strong>${esc(menor.loja)}</strong> · ${menor.frete === 0 ? 'frete grátis' : `frete ${fmt(menor.frete)}`}
                · ${menor.parcelas}× de ${fmt(parcelas)}
              </p>
            </div>
            ${economia > 0 ? `<div class="best-save">
              <span>Você economiza até</span>
              <strong>${fmt(economia)}</strong>
              <small>comparando com a oferta mais cara</small>
            </div>` : ''}
            <a class="btn btn-volt best-cta" href="#ofertas">Ver ${ofertas.length} ${ofertas.length === 1 ? 'oferta' : 'ofertas'} ${ICON.arrow}</a>
          </div>

          <div class="detail-sizes">
            <div class="sizes-head">
              <h2>Tamanhos</h2>
              ${tamanho
                ? `<button class="link-btn" type="button" data-limpar-tamanho>Mostrando ${tamanho} · limpar</button>`
                : '<span class="sizes-hint">Escolha um tamanho para recalcular os preços</span>'}
            </div>
            <div class="size-row" role="group" aria-label="Escolher tamanho">
              ${tamanhoBotoes}
            </div>
            ${tamanho ? `<p class="size-note">${ofertas.length} ${ofertas.length === 1 ? 'loja tem' : 'lojas têm'} o tamanho ${tamanho}.${semTamanho ? ` ${semTamanho} ${semTamanho === 1 ? 'oferta foi omitida' : 'ofertas foram omitidas'}.` : ''}</p>` : ''}
            <details class="size-guide">
              <summary>Guia de tamanhos</summary>
              <table>
                <thead><tr><th>Tamanho</th><th>Peito (cm)</th><th>Altura (cm)</th></tr></thead>
                <tbody>
                  <tr><td>P</td><td>88–94</td><td>até 170</td></tr>
                  <tr><td>M</td><td>94–100</td><td>170–178</td></tr>
                  <tr><td>G</td><td>100–106</td><td>178–184</td></tr>
                  <tr><td>GG</td><td>106–112</td><td>184–190</td></tr>
                  <tr><td>XG</td><td>112–118</td><td>190+</td></tr>
                </tbody>
              </table>
              <p>Medidas aproximadas para a versão torcedor. Modelos jogador têm caimento mais justo.</p>
            </details>
          </div>

          ${spreadHTML(ofertasOrdenadas)}

          <div class="trust-row">
            <span>${ICON.shield} Comparação independente</span>
            <span>${ICON.shield} Lojas selecionadas · produtos novos</span>
            <span>${ICON.tag} ${dadosReais ? 'Preços importados' : 'Preços ilustrativos'}</span>
          </div>
        </div>
      </section>

      <section class="offers" id="ofertas">
        <div class="section-row offers-head">
          <div>
            <h2>Compare as ofertas</h2>
            <p>${ofertas.length} ${ofertas.length === 1 ? 'loja' : 'lojas'} com esta camisa${tamanho ? ` no tamanho ${tamanho}` : ''}, da mais barata à mais cara.</p>
          </div>
          <span class="offers-note">${avisoAtualizacao}</span>
        </div>
        <div class="offer-list">${listaOfertas}</div>
        <p class="offers-footnote">O valor total inclui o frete informado pela loja. Parcelamento simulado sem juros.${avisoAfiliados} ${dadosReais ? 'Você conclui a compra na loja.' : 'Nenhuma compra é realizada neste site demonstrativo.'}</p>
      </section>

      <section class="detail-extra">
        <div class="specs">
          <h2>Ficha do manto</h2>
          <dl>${fichas}</dl>
        </div>
        <div class="detail-text">
          <h2>Sobre esta camisa</h2>
          <p>${esc(camisa.descricao)}</p>
          <p>As ofertas abaixo são comparadas por preço do produto, com o frete exibido separadamente em cada loja. Ao escolher um tamanho, o comparador passa a considerar apenas lojas que têm aquele tamanho em estoque — o que pode mudar a melhor oferta.</p>
          <ul class="check-list-simple">
            <li>Preços conferidos em ${camisa.ofertas.length} lojas diferentes</li>
            <li>Opção de ${tamanhos.join(', ')}</li>
            <li>Versão ${esc(camisa.versao.toLowerCase())} · ${esc(camisa.temporada)}</li>
          </ul>
        </div>
      </section>

      <section class="similar">
        <div class="section-row">
          <h2>Você também pode gostar</h2>
          <a class="text-link" href="index.html">Ver catálogo completo ${ICON.arrow}</a>
        </div>
        <div class="cards cards-4">
          ${similares().map((item) => cardHTML(item, tamanho)).join('')}
        </div>
      </section>`;

    document.title = `${camisa.titulo} — Manto`;

    // Reaplica o estado dos botões de favorito recém-renderizados
    $$('[data-fav]').forEach((botao) => {
      const ativo = window.Manto.ehFavorito(botao.dataset.fav);
      botao.classList.toggle('is-fav', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    });

    const anuncio = $('#anuncio-detalhe');
    if (anuncio && tamanho) {
      anuncio.textContent = `Melhor preço no tamanho ${tamanho}: ${fmt(menor.preco)} na ${menor.loja}. ${ofertas.length} ${ofertas.length === 1 ? 'oferta disponível' : 'ofertas disponíveis'}.`;
    }

    if (restaurarFocoTamanho) {
      const anterior = typeof restaurarFocoTamanho === 'string' ? restaurarFocoTamanho : null;
      restaurarFocoTamanho = false;
      const alvo = (anterior && container.querySelector(`.detail-sizes .size-chip[data-tamanho="${anterior}"]`))
        || container.querySelector('.detail-sizes .size-chip.is-active')
        || container.querySelector('.detail-sizes .size-chip');
      if (alvo) alvo.focus({ preventScroll: true });
    }
  }

  container.addEventListener('click', (evento) => {
    const botaoTamanho = evento.target.closest('[data-tamanho]');
    if (botaoTamanho) {
      const novo = botaoTamanho.dataset.tamanho;
      tamanho = tamanho === novo ? '' : novo;
      restaurarFocoTamanho = true;
      atualizarURL();
      render();
      return;
    }

    if (evento.target.closest('[data-limpar-tamanho]')) {
      restaurarFocoTamanho = tamanho;
      tamanho = '';
      atualizarURL();
      render();
      return;
    }

    const botaoOferta = evento.target.closest('[data-oferta]');
    if (botaoOferta) {
      if (botaoOferta.tagName === 'A' && botaoOferta.href) return;
      toast(`Demonstração: em um site real, você abriria a ${botaoOferta.dataset.loja} por ${fmt(Number(botaoOferta.dataset.preco))}.`);
    }
  });

  atualizarURL();
  render();
})();
