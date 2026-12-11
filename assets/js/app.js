/* ============================================================
   Manto — utilitários compartilhados, ilustrações e chrome
   ============================================================ */

(function () {
  'use strict';

  const BRL = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const esc = (valor) => String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const norm = (texto) => String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  const slugTime = (time) => norm(time).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const urlTime = (time) => `time.html?time=${slugTime(time)}`;

  const fmt = (valor) => BRL.format(Number(valor) || 0);
  const fmtCompact = (valor) => Number.isInteger(valor)
    ? `R$ ${valor}`
    : BRL.format(valor);

  const hexToRgba = (hex, alpha = 1) => {
    const limpo = String(hex).replace('#', '');
    const cheio = limpo.length === 3
      ? limpo.split('').map((c) => c + c).join('')
      : limpo.padEnd(6, '0');
    const num = parseInt(cheio, 16);
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  /* ---------------------------- Ícones ---------------------------- */

  const ICON = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.6 9.4l6.5-.9Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M7 12h10M10 17h4"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    tag: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 12 22l-9-9V3h10l7.6 7.6a2.8 2.8 0 0 1 0 2.8Z"/><circle cx="7.5" cy="7.5" r="1.6"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.4 7.5 9.5 4.4-1.1 7.5-5.1 7.5-9.5V6Z"/><path d="m8.7 12 2.3 2.3 4.4-4.6"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>'
  };

  const estrela = `<span class="star">${ICON.star}</span>`;

  /* ------------------------- Ilustração da camisa ------------------------- */

  const CORPO = 'M108 48 L88 54 C62 63 40 77 28 97 L58 168 L90 158 L87 306 C105 315 195 315 213 306 L210 158 L242 168 L272 97 C260 77 238 63 212 54 L192 48 C183 71 117 71 108 48 Z';
  const GOLA = 'M108 48 C117 72 183 72 192 48';
  const PUNHO_ESQ = 'M57 169 L91 158';
  const PUNHO_DIR = 'M243 169 L209 158';

  function padraoDaCamisa(camisa) {
    const [c1, c2, c3] = camisa.cores;
    let camada = `<rect width="300" height="360" fill="${c1}"/>`;

    if (camisa.padrao === 'listras') {
      let faixas = '';
      for (let x = 2; x < 300; x += 44) {
        faixas += `<rect x="${x}" y="30" width="22" height="330" fill="${c2}"/>`;
      }
      camada = `<rect width="300" height="360" fill="${c1}"/>${faixas}`;
    } else if (camisa.padrao === 'listras3') {
      const cores = [c1, c2, c3];
      let faixas = '';
      let indice = 0;
      for (let x = 2; x < 300; x += 24) {
        faixas += `<rect x="${x}" y="30" width="24" height="330" fill="${cores[indice % 3]}"/>`;
        indice++;
      }
      camada = `<rect width="300" height="360" fill="${c1}"/>${faixas}`;
    } else if (camisa.padrao === 'faixas') {
      let faixas = '';
      let indice = 0;
      for (let y = 30; y < 360; y += 32) {
        faixas += `<rect x="0" y="${y}" width="300" height="16" fill="${c2}"/>`;
        indice++;
      }
      camada = `<rect width="300" height="360" fill="${c1}"/>${faixas}`;
    } else if (camisa.padrao === 'faixa') {
      camada = `<rect width="300" height="360" fill="${c1}"/>
        <rect x="116" y="30" width="68" height="330" fill="${c2}"/>
        <rect x="112" y="30" width="4" height="330" fill="${c3}" opacity=".85"/>
        <rect x="184" y="30" width="4" height="330" fill="${c3}" opacity=".85"/>`;
    } else if (camisa.padrao === 'faixa-h') {
      camada = `<rect width="300" height="360" fill="${c1}"/>
        <rect x="0" y="140" width="300" height="66" fill="${c2}"/>
        <rect x="0" y="136" width="300" height="4" fill="${c3}" opacity=".7"/>
        <rect x="0" y="206" width="300" height="4" fill="${c3}" opacity=".7"/>`;
    } else if (camisa.padrao === 'faixa-diagonal') {
      camada = `<rect width="300" height="360" fill="${c1}"/>
        <path d="M46 30 L108 30 L270 330 L208 330 Z" fill="${c2}"/>`;
    }

    return camada;
  }

  let sequenciaJersey = 0;

  function jerseySVG(camisa, extraClass = '') {
    if (!camisa || !Array.isArray(camisa.cores)) return '';
    const [, , c3] = camisa.cores;
    const uid = `manto-${String(camisa.id).replace(/[^a-zA-Z0-9_-]/g, '')}-${++sequenciaJersey}`;
    const camada = padraoDaCamisa(camisa);

    return `<svg class="jersey ${extraClass}" viewBox="0 0 300 360" role="img" aria-label="Ilustração da ${esc(camisa.titulo)}">
      <defs>
        <clipPath id="${uid}-clip"><path d="${CORPO}"/></clipPath>
        <linearGradient id="${uid}-luz" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".18"/>
          <stop offset=".42" stop-color="#fff" stop-opacity="0"/>
          <stop offset=".78" stop-color="#000" stop-opacity=".04"/>
          <stop offset="1" stop-color="#000" stop-opacity=".20"/>
        </linearGradient>
        <pattern id="${uid}-trama" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
          <line x1="0" y1="0" x2="0" y2="7" stroke="#000" stroke-opacity=".045" stroke-width="1"/>
        </pattern>
      </defs>
      <g clip-path="url(#${uid}-clip)">
        ${camada}
        <rect width="300" height="360" fill="url(#${uid}-trama)"/>
        <rect width="300" height="360" fill="url(#${uid}-luz)"/>
        <path d="M90 158 C96 210 92 258 96 300" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="4"/>
        <path d="M210 158 C204 210 208 258 204 300" fill="none" stroke="#000" stroke-opacity=".06" stroke-width="4"/>
      </g>
      <path d="${CORPO}" fill="none" stroke="rgba(13,33,28,.24)" stroke-width="2"/>
      <path d="${GOLA}" fill="none" stroke="${c3}" stroke-width="7" stroke-linecap="round"/>
      <path d="M109 49 C119 68 181 68 191 49" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="1.6"/>
      <path d="${PUNHO_ESQ}" stroke="${c3}" stroke-width="8" stroke-linecap="round"/>
      <path d="${PUNHO_DIR}" stroke="${c3}" stroke-width="8" stroke-linecap="round"/>
      <path d="M112 300 C132 308 168 308 188 300" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="2"/>
    </svg>`;
  }

  /* ------------------------------ Dados ------------------------------ */

  const todas = () => (Array.isArray(window.CAMISAS) ? window.CAMISAS : []);

  const porId = (id) => todas().find((camisa) => camisa.id === id) || null;

  const ofertasValidas = (camisa, tamanho) => camisa.ofertas.filter((oferta) =>
    !tamanho || oferta.tamanhos.includes(tamanho)
  );

  const resumoOfertas = (camisa, tamanho) => {
    const ofertas = ofertasValidas(camisa, tamanho).slice().sort((a, b) =>
      a.preco - b.preco || a.frete - b.frete
    );
    if (!ofertas.length) return null;

    const descontos = ofertas
      .filter((oferta) => oferta.precoDe)
      .map((oferta) => 1 - oferta.preco / oferta.precoDe);

    return {
      ofertas,
      menor: ofertas[0],
      desconto: descontos.length ? Math.round(Math.max(...descontos) * 100) : 0
    };
  };

  const tamanhosDaCamisa = (camisa) => {
    const ordem = ['P', 'M', 'G', 'GG', 'XG'];
    const unicos = new Set();
    camisa.ofertas.forEach((oferta) => oferta.tamanhos.forEach((t) => unicos.add(t)));
    return ordem.filter((t) => unicos.has(t));
  };

  const descontoDaOferta = (oferta) => oferta.precoDe
    ? Math.round((1 - oferta.preco / oferta.precoDe) * 100)
    : 0;

  /* ------------------------------ Favoritos ------------------------------ */

  const CHAVE_FAVORITOS = 'manto:favoritos:v1';
  let memoriaFavoritos = [];

  function lerFavoritos() {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_FAVORITOS));
      if (Array.isArray(salvo)) return salvo;
    } catch (erro) { /* file:// ou navegador restrito */ }
    return memoriaFavoritos.slice();
  }

  function salvarFavoritos(lista) {
    memoriaFavoritos = lista.slice();
    try {
      localStorage.setItem(CHAVE_FAVORITOS, JSON.stringify(lista));
    } catch (erro) { /* mantém em memória */ }
  }

  let favoritos = new Set(lerFavoritos().filter((id) => porId(id)));

  function ehFavorito(id) {
    return favoritos.has(id);
  }

  function atualizarBotoesFavorito() {
    $$('[data-fav]').forEach((botao) => {
      const ativo = favoritos.has(botao.dataset.fav);
      botao.classList.toggle('is-fav', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
      botao.setAttribute('aria-label', ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
      botao.title = ativo ? 'Remover dos favoritos' : 'Adicionar aos favoritos';
    });

    $$('[data-fav-count]').forEach((el) => {
      el.textContent = String(favoritos.size);
      el.hidden = favoritos.size === 0;
    });
  }

  function alternarFavorito(id, silencioso = false) {
    const camisa = porId(id);
    if (!camisa) return;

    const ativo = favoritos.has(id);
    if (ativo) {
      favoritos.delete(id);
    } else {
      favoritos.add(id);
    }

    salvarFavoritos(Array.from(favoritos));
    atualizarBotoesFavorito();
    document.dispatchEvent(new CustomEvent('manto:favoritos', {
      detail: { id, ativo: !ativo, total: favoritos.size }
    }));

    if (!silencioso) {
      toast(ativo
        ? 'Removido dos favoritos.'
        : `“${camisa.titulo}” salva nos favoritos.`);
    }
  }

  function limparFavoritos() {
    favoritos = new Set();
    salvarFavoritos([]);
    atualizarBotoesFavorito();
    document.dispatchEvent(new CustomEvent('manto:favoritos', {
      detail: { id: null, ativo: false, total: 0 }
    }));
  }

  /* ------------------------------- Toast ------------------------------- */

  let timerToast = null;
  function toast(mensagem) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = mensagem;
    el.classList.add('is-visible');
    clearTimeout(timerToast);
    timerToast = setTimeout(() => el.classList.remove('is-visible'), 3200);
  }

  /* ------------------------------- Cards ------------------------------- */

  function cardHTML(camisa, tamanho) {
    const resumo = resumoOfertas(camisa, tamanho);
    if (!resumo) return '';

    const { menor, desconto, ofertas } = resumo;
    const favorito = ehFavorito(camisa.id);
    const tint = hexToRgba(camisa.cores[0], 0.18);
    const tint2 = hexToRgba(camisa.cores[1], 0.10);
    const url = `camisa.html?id=${encodeURIComponent(camisa.id)}${tamanho ? `&tam=${encodeURIComponent(tamanho)}` : ''}`;
    const precoDe = menor.precoDe ? `<s class="price-old">${fmt(menor.precoDe)}</s>` : '';
    const descontoTag = desconto > 0
      ? `<span class="badge badge-discount">-${desconto}%</span>`
      : '<span class="badge badge-new">Novo</span>';
    const linkTime = document.body.dataset.page === 'time' ? ''
      : `<a href="${urlTime(camisa.time)}">${esc(camisa.time)}</a> · `;

    return `<article class="card" style="--tint:${tint};--tint2:${tint2}">
      <div class="card-thumb">
        <a class="card-thumb-link" href="${url}" aria-label="Ver ofertas da ${esc(camisa.titulo)}" tabindex="-1">
          ${jerseySVG(camisa)}
        </a>
        ${descontoTag}
        <button class="fav-btn${favorito ? ' is-fav' : ''}" data-fav="${esc(camisa.id)}" type="button"
          aria-pressed="${favorito}" aria-label="${favorito ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}">
          ${ICON.heart}
        </button>
        <span class="chip-version">${esc(camisa.versao)}</span>
      </div>
      <div class="card-body">
        <p class="card-kicker">${linkTime}${esc(camisa.liga)} · ${esc(camisa.temporada)}</p>
        <h3 class="card-title"><a href="${url}">${esc(camisa.titulo)}</a></h3>
        <p class="card-rating">${estrela} <strong>${camisa.avaliacao.toFixed(1).replace('.', ',')}</strong>
          <span>(${camisa.avaliacoes})</span>
        </p>
        <div class="card-pricing">
          <div class="price-block">
            <span class="price-from">a partir de</span>
            <span class="price-now">${fmt(menor.preco)}</span>
            ${precoDe}
          </div>
          <span class="store-count" title="${ofertas.length} ofertas comparadas">
            ${ofertas.length} ${ofertas.length === 1 ? 'loja' : 'lojas'}
          </span>
        </div>
        <p class="card-best">Menor preço na <strong>${esc(menor.loja)}</strong>
          ${menor.frete === 0 ? '<span class="free-tag">frete grátis</span>' : ''}
        </p>
        <a class="card-cta" href="${url}">Ver ofertas ${ICON.arrow}</a>
      </div>
    </article>`;
  }

  /* ----------------------------- Chrome ----------------------------- */

  const LOGO = `<svg class="logo-jersey" viewBox="0 0 300 360" aria-hidden="true">
    <path d="M108 48 L88 54 C62 63 40 77 28 97 L58 168 L90 158 L87 306 C105 315 195 315 213 306 L210 158 L242 168 L272 97 C260 77 238 63 212 54 L192 48 C183 71 117 71 108 48 Z" fill="currentColor"/>
    <path d="M108 48 C117 72 183 72 192 48" fill="none" stroke="var(--volt)" stroke-width="8" stroke-linecap="round"/>
  </svg>`;

  function headerHTML(pagina) {
    return `<header class="site-header">
      <div class="wrap header-inner">
        <a class="logo" href="index.html" aria-label="Manto — página inicial">
          <span class="logo-mark">${LOGO}</span>
          <span class="logo-word">manto<span class="logo-dot">.</span></span>
        </a>
        <nav class="main-nav" aria-label="Navegação principal">
          <a href="index.html"${pagina === 'catalogo' ? ' class="is-active" aria-current="page"' : ''}>Camisas</a>
          <a href="index.html#como-funciona">Como funciona</a>
          <a href="favoritos.html"${pagina === 'favoritos' ? ' class="is-active" aria-current="page"' : ''}>
            Favoritos <span class="fav-count" data-fav-count hidden>0</span>
          </a>
        </nav>
        <div class="header-actions">
          <a class="header-link" href="favoritos.html" aria-label="Favoritos">
            ${ICON.heart}<span data-fav-count hidden>0</span>
          </a>
          <a class="btn btn-primary btn-sm" href="index.html#catalogo">Comparar preços</a>
        </div>
      </div>
    </header>`;
  }

  function footerHTML() {
    const ano = new Date().getFullYear();
    const config = window.MANTO_CONFIG || {};
    const real = config.demonstracao === false;
    const nota = real
      ? `Preços e estoque podem mudar. Confirme as condições na loja antes de comprar.${config.divulgacaoAfiliados ? ' Podemos receber comissão por compras feitas pelos links, sem custo para você.' : ''}`
      : 'Projeto demonstrativo. Não vendemos produtos. Preços e ofertas são ilustrativos e não representam cotações das lojas citadas.';

    return `<footer class="site-footer">
      <div class="wrap footer-grid">
        <div class="footer-brand">
          <a class="logo logo-light" href="index.html" aria-label="Manto — página inicial">
            <span class="logo-mark">${LOGO}</span>
            <span class="logo-word">manto<span class="logo-dot">.</span></span>
          </a>
          <p>Um só lugar para comparar camisas de time e escolher a oferta que cabe no seu bolso.</p>
          <p class="footer-note">${nota}</p>
        </div>
        <div class="footer-col">
          <h2>Navegar</h2>
          <a href="index.html">Todas as camisas</a>
          <a href="index.html?versao=Retrô">Linha retrô</a>
          <a href="favoritos.html">Meus favoritos</a>
          <a href="index.html#como-funciona">Como funciona</a>
        </div>
        <div class="footer-col">
          <h2>Times em alta</h2>
          ${['Flamengo', 'Corinthians', 'Palmeiras', 'Real Madrid']
            .map((time) => `<a href="${urlTime(time)}">${time}</a>`).join('')}
        </div>
        <div class="footer-col">
          <h2>Sobre</h2>
          <a href="index.html#como-funciona">O comparador</a>
          <a href="index.html#lojas">Lojas comparadas</a>
          <span class="footer-muted">Ilustrações artísticas inspiradas nas cores dos clubes, sem escudos oficiais.</span>
        </div>
      </div>
      <div class="wrap footer-bottom">
        <span>© ${ano} Manto. ${real ? 'Comparador de camisas de time.' : 'Projeto demonstrativo.'}</span>
        <span>Feito para quem vive futebol.</span>
      </div>
    </footer>`;
  }

  function renderChrome() {
    const pagina = document.body.dataset.page || '';
    const header = $('#site-header');
    const footer = $('#site-footer');

    if (header) header.innerHTML = headerHTML(pagina);
    if (footer) footer.innerHTML = footerHTML();

    atualizarBotoesFavorito();
  }

  /* ------------------------------ Eventos ------------------------------ */

  document.addEventListener('click', (evento) => {
    const botaoFavorito = evento.target.closest('[data-fav]');
    if (botaoFavorito) {
      evento.preventDefault();
      alternarFavorito(botaoFavorito.dataset.fav);
    }
  });

  /* --------------------------- API pública --------------------------- */

  window.Manto = {
    $, $$, esc, norm, slugTime, urlTime, fmt, fmtCompact, hexToRgba, ICON, estrela,
    todas, porId, ofertasValidas, resumoOfertas, tamanhosDaCamisa, descontoDaOferta,
    jerseySVG, cardHTML, renderChrome, toast,
    ehFavorito, alternarFavorito, limparFavoritos,
    get favoritos() { return Array.from(favoritos); },
    setStats() {
      const totalOfertas = todas().reduce((soma, camisa) => soma + camisa.ofertas.length, 0);
      $$('[data-stat="modelos"]').forEach((el) => { el.textContent = String(todas().length); });
      $$('[data-stat="lojas"]').forEach((el) => { el.textContent = String(Object.keys(window.LOJAS || {}).length); });
      $$('[data-stat="ofertas"]').forEach((el) => { el.textContent = String(totalOfertas); });
    }
  };

  renderChrome();
  window.Manto.setStats();
})();
