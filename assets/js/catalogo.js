/* ============================================================
   Página do catálogo: filtros, busca, ordenação e URL
   ============================================================ */

(function () {
  'use strict';

  const { $, $$, esc, norm, slugTime, urlTime, fmt, resumoOfertas, cardHTML, toast } = window.Manto;
  const MAX_PRECO = 600;
  const paginaTime = document.body.dataset.page === 'time';
  const timeSlug = new URLSearchParams(window.location.search).get('time');
  const time = paginaTime
    ? window.CAMISAS.find((camisa) => slugTime(camisa.time) === timeSlug)?.time
    : null;
  const catalogo = paginaTime ? window.CAMISAS.filter((camisa) => camisa.time === time) : window.CAMISAS;

  if (paginaTime) {
    if (!time) {
      $('#titulo-time').textContent = 'Time não encontrado';
      $('#time-nao-encontrado').hidden = false;
      return;
    }
    const titulo = `Camisas de ${time}`;
    document.title = `${titulo} — Manto`;
    $('meta[name="description"]').content =
      `Compare preços de camisas de ${time} em várias lojas e filtre por temporada, versão e tamanho.`;
    $('link[rel="canonical"]').href = new URL(urlTime(time), 'https://cauaubertil.github.io/manto/');
    $('#titulo-time').textContent = titulo;
    $('#catalogo').hidden = false;
  }

  const estado = {
    q: '',
    times: [],
    ligas: [],
    temporadas: [],
    versoes: [],
    tamanho: '',
    max: MAX_PRECO,
    frete: false,
    promo: false,
    ordem: 'relevancia'
  };

  const MAPA_PLURAIS = {
    time: 'times',
    liga: 'ligas',
    temporada: 'temporadas',
    versao: 'versoes'
  };

  /* ------------------------- URL compartilhável ------------------------- */

  function lerURL() {
    const params = new URLSearchParams(window.location.search);
    estado.q = (params.get('q') || '').trim();
    estado.times = paginaTime ? [] : (params.get('time') || '').split(',').filter(Boolean);
    estado.ligas = (params.get('liga') || '').split(',').filter(Boolean);
    estado.temporadas = (params.get('temporada') || '').split(',').filter(Boolean);
    estado.versoes = (params.get('versao') || '').split(',').filter(Boolean);
    estado.tamanho = params.get('tam') || '';
    estado.frete = params.get('frete') === '1';
    estado.promo = params.get('promo') === '1';

    const max = Number(params.get('max'));
    estado.max = Number.isFinite(max) && max >= 100 && max < MAX_PRECO ? max : MAX_PRECO;

    const ordem = params.get('ordem');
    estado.ordem = ['relevancia', 'preco', 'desconto', 'avaliacao', 'nome'].includes(ordem)
      ? ordem
      : 'relevancia';
  }

  function escreverURL() {
    if (!/^https?:$/.test(window.location.protocol)) return;

    const params = new URLSearchParams();
    if (estado.q) params.set('q', estado.q);
    if (paginaTime) params.set('time', timeSlug);
    else if (estado.times.length) params.set('time', estado.times.join(','));
    if (estado.ligas.length) params.set('liga', estado.ligas.join(','));
    if (estado.temporadas.length) params.set('temporada', estado.temporadas.join(','));
    if (estado.versoes.length) params.set('versao', estado.versoes.join(','));
    if (estado.tamanho) params.set('tam', estado.tamanho);
    if (estado.max < MAX_PRECO) params.set('max', String(estado.max));
    if (estado.frete) params.set('frete', '1');
    if (estado.promo) params.set('promo', '1');
    if (estado.ordem !== 'relevancia') params.set('ordem', estado.ordem);

    const query = params.toString();
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${query ? `?${query}` : ''}`);
    } catch (erro) { /* opa, sem histórico: segue funcionando */ }
  }

  /* ------------------------------ Filtros ------------------------------ */

  function agrupar(campo) {
    const mapa = new Map();
    catalogo.forEach((camisa) => {
      mapa.set(camisa[campo], (mapa.get(camisa[campo]) || 0) + 1);
    });
    return Array.from(mapa.entries());
  }

  function linhaCheck(tipo, valor, quantidade) {
    const marcado = estado[MAPA_PLURAIS[tipo]].includes(valor);
    return `<label class="check-row" data-nome="${esc(norm(valor))}">
      <input type="checkbox" data-filtro="${tipo}" value="${esc(valor)}"${marcado ? ' checked' : ''}>
      <span class="check-box" aria-hidden="true"></span>
      <span class="check-label">${esc(valor)}</span>
      <span class="check-count">${quantidade}</span>
    </label>`;
  }

  function grupo(titulo, tipo, linhas, aberto = false, extra = '') {
    return `<details class="filter-group"${aberto ? ' open' : ''}>
      <summary>
        <span>${titulo}</span>
        <span class="filter-badge" data-badge="${tipo}" hidden>0</span>
        <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
      </summary>
      <div class="filter-body">${extra}${linhas}</div>
    </details>`;
  }

  function montarFiltros() {
    const times = agrupar('time');
    const ligas = agrupar('liga');
    const temporadas = agrupar('temporada').sort((a, b) => Number(b[0]) - Number(a[0]));
    const versoes = ['Torcedor', 'Jogador', 'Retrô']
      .map((versao) => [versao, catalogo.filter((c) => c.versao === versao).length])
      .filter(([, qtd]) => qtd > 0);

    const listaTimes = times.map(([time, qtd]) => linhaCheck('time', time, qtd)).join('');
    const listaLigas = ligas.map(([liga, qtd]) => linhaCheck('liga', liga, qtd)).join('');
    const listaTemporadas = temporadas.map(([temporada, qtd]) => linhaCheck('temporada', temporada, qtd)).join('');
    const listaVersoes = versoes.map(([versao, qtd]) => linhaCheck('versao', versao, qtd)).join('');

    const tamanhos = ['P', 'M', 'G', 'GG', 'XG']
      .map((tam) => `<button type="button" class="size-chip${estado.tamanho === tam ? ' is-active' : ''}" data-tamanho="${tam}" aria-pressed="${estado.tamanho === tam}">${tam}</button>`)
      .join('');

    $('#filtros-conteudo').innerHTML = `
      ${paginaTime ? '' : grupo('Time', 'time', `<div class="check-list" id="lista-times">${listaTimes}</div>`, true, `
        <label class="mini-search">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>
          <input type="search" id="busca-time" placeholder="Buscar time" aria-label="Buscar time na lista">
        </label>`)}
      ${grupo('Liga', 'liga', listaLigas, true)}
      ${grupo('Temporada', 'temporada', listaTemporadas)}
      ${grupo('Versão', 'versao', listaVersoes, true)}
      <div class="filter-group">
        <div class="filter-static-head">Tamanho</div>
        <div class="filter-body">
          <div class="size-row" role="group" aria-label="Filtrar por tamanho">
            <button type="button" class="size-chip${estado.tamanho === '' ? ' is-active' : ''}" data-tamanho="" aria-pressed="${estado.tamanho === ''}">Todos</button>
            ${tamanhos}
          </div>
          <p class="filter-hint">O preço exibido considera só lojas com o tamanho escolhido.</p>
        </div>
      </div>
      <details class="filter-group" open>
        <summary>
          <span>Preço máximo</span>
          <svg class="chevron" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </summary>
        <div class="filter-body">
          <label class="sr-only" for="filtro-max">Preço máximo</label>
          <div class="price-filter-head">
            <span>Até</span>
            <output id="max-label" for="filtro-max">${estado.max >= MAX_PRECO ? 'R$ 600+' : fmt(estado.max)}</output>
          </div>
          <input type="range" id="filtro-max" min="100" max="${MAX_PRECO}" step="10" value="${estado.max}">
          <div class="range-scale"><span>R$ 100</span><span>R$ 600+</span></div>
        </div>
      </details>
      <div class="filter-group">
        <div class="filter-static-head">Condições</div>
        <div class="filter-body">
          <label class="switch-row">
            <input type="checkbox" data-extra="frete"${estado.frete ? ' checked' : ''}>
            <span class="switch" aria-hidden="true"></span>
            <span class="switch-label">Somente frete grátis</span>
          </label>
          <label class="switch-row">
            <input type="checkbox" data-extra="promo"${estado.promo ? ' checked' : ''}>
            <span class="switch" aria-hidden="true"></span>
            <span class="switch-label">Somente em promoção</span>
          </label>
        </div>
      </div>`;
  }

  /* --------------------------- Filtragem --------------------------- */

  const precoAtual = (camisa) => {
    const resumo = resumoOfertas(camisa, estado.tamanho);
    return resumo ? resumo.menor.preco : Infinity;
  };

  function filtrar() {
    const termo = norm(estado.q);

    const lista = catalogo.filter((camisa) => {
      const resumo = resumoOfertas(camisa, estado.tamanho);
      if (!resumo) return false;

      if (termo) {
        const alvo = norm([
          camisa.time, camisa.liga, camisa.temporada, camisa.titulo,
          camisa.versao, camisa.descricao
        ].join(' '));
        if (!alvo.includes(termo)) return false;
      }

      if (estado.times.length && !estado.times.includes(camisa.time)) return false;
      if (estado.ligas.length && !estado.ligas.includes(camisa.liga)) return false;
      if (estado.temporadas.length && !estado.temporadas.includes(camisa.temporada)) return false;
      if (estado.versoes.length && !estado.versoes.includes(camisa.versao)) return false;
      if (resumo.menor.preco > estado.max) return false;
      if (estado.frete && !resumo.ofertas.some((oferta) => oferta.frete === 0)) return false;
      if (estado.promo && !resumo.ofertas.some((oferta) => oferta.precoDe)) return false;

      return true;
    });

    const ordenar = {
      relevancia: (a, b) =>
        (Number(b.destaque) - Number(a.destaque)) ||
        (b.avaliacao - a.avaliacao) ||
        (b.avaliacoes - a.avaliacoes),
      preco: (a, b) => precoAtual(a) - precoAtual(b),
      desconto: (a, b) => {
        const ra = resumoOfertas(a, estado.tamanho);
        const rb = resumoOfertas(b, estado.tamanho);
        return (rb ? rb.desconto : 0) - (ra ? ra.desconto : 0);
      },
      avaliacao: (a, b) => b.avaliacao - a.avaliacao || b.avaliacoes - a.avaliacoes,
      nome: (a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR')
    };

    return lista.sort(ordenar[estado.ordem] || ordenar.relevancia);
  }

  /* ----------------------------- Render ----------------------------- */

  function renderChips() {
    const chips = [];

    estado.times.forEach((valor) => chips.push({ tipo: 'time', valor, rotulo: valor }));
    estado.ligas.forEach((valor) => chips.push({ tipo: 'liga', valor, rotulo: valor }));
    estado.temporadas.forEach((valor) => chips.push({ tipo: 'temporada', valor, rotulo: valor }));
    estado.versoes.forEach((valor) => chips.push({ tipo: 'versao', valor, rotulo: valor }));
    if (estado.tamanho) chips.push({ tipo: 'tamanho', valor: estado.tamanho, rotulo: `Tam. ${estado.tamanho}` });
    if (estado.max < MAX_PRECO) chips.push({ tipo: 'max', valor: estado.max, rotulo: `Até ${fmt(estado.max)}` });
    if (estado.frete) chips.push({ tipo: 'frete', valor: '1', rotulo: 'Frete grátis' });
    if (estado.promo) chips.push({ tipo: 'promo', valor: '1', rotulo: 'Em promoção' });
    if (estado.q) chips.push({ tipo: 'q', valor: estado.q, rotulo: `“${estado.q}”` });

    const container = $('#chips-ativos');
    if (!chips.length) {
      container.innerHTML = '';
      container.hidden = true;
      return;
    }

    container.hidden = false;
    container.innerHTML = chips.map((chip) => `
      <span class="chip">
        ${esc(chip.rotulo)}
        <button type="button" data-remover="${chip.tipo}" data-valor="${esc(chip.valor)}" aria-label="Remover filtro ${esc(chip.rotulo)}">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
      </span>`).join('') + '<button type="button" class="chip-clear" data-remover="tudo">Limpar tudo</button>';
  }

  function atualizarControles() {
    $$('#filtros input[type="checkbox"][data-filtro]').forEach((input) => {
      input.checked = estado[MAPA_PLURAIS[input.dataset.filtro]].includes(input.value);
    });

    $$('#filtros input[data-extra]').forEach((input) => {
      input.checked = Boolean(estado[input.dataset.extra]);
    });

    $$('#filtros [data-tamanho]').forEach((botao) => {
      const ativo = botao.dataset.tamanho === estado.tamanho;
      botao.classList.toggle('is-active', ativo);
      botao.setAttribute('aria-pressed', String(ativo));
    });

    const range = $('#filtro-max');
    if (range) {
      range.value = String(estado.max);
      const label = $('#max-label');
      if (label) label.textContent = estado.max >= MAX_PRECO ? 'R$ 600+' : fmt(estado.max);
    }

    Object.entries(MAPA_PLURAIS).forEach(([tipo, chave]) => {
      $$(`[data-badge="${tipo}"]`).forEach((badge) => {
        const total = estado[chave].length;
        badge.textContent = String(total);
        badge.hidden = total === 0;
      });
    });

    const buscaLista = $('#busca-lista');
    if (buscaLista && buscaLista.value !== estado.q) buscaLista.value = estado.q;
    if ($('#limpar-busca')) $('#limpar-busca').hidden = !estado.q;

    if ($('#ordem')) $('#ordem').value = estado.ordem;
  }

  function render() {
    const lista = filtrar();
    const grid = $('#grid');
    const vazio = $('#vazio');

    grid.innerHTML = lista.map((camisa) => cardHTML(camisa, estado.tamanho)).join('');
    grid.hidden = lista.length === 0;
    vazio.hidden = lista.length > 0;

    $('#contagem').textContent = String(lista.length);
    $('#aplicar-filtros').textContent = `Ver ${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'}`;

    const anuncio = $('#anuncio-resultados');
    if (anuncio) {
      anuncio.textContent = lista.length
        ? `${lista.length} ${lista.length === 1 ? 'camisa encontrada' : 'camisas encontradas'}.`
        : 'Nenhuma camisa encontrada com esses filtros.';
    }

    renderChips();
    atualizarControles();
    preencherHeroComEstado();
    escreverURL();
  }

  function resetar() {
    estado.q = '';
    estado.times = [];
    estado.ligas = [];
    estado.temporadas = [];
    estado.versoes = [];
    estado.tamanho = '';
    estado.max = MAX_PRECO;
    estado.frete = false;
    estado.promo = false;
    estado.ordem = 'relevancia';

    $$('#filtros input, #filtros button').forEach((el) => {
      if (el.type === 'search') el.value = '';
    });
    if ($('#busca-time')) $('#busca-time').value = '';
    $$('#lista-times .check-row').forEach((linha) => { linha.hidden = false; });
  }

  /* --------------------------- Interações --------------------------- */

  function irParaCatalogo() {
    const alvo = document.getElementById('catalogo');
    if (alvo) alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function configurarEventos() {
    const conteudo = $('#filtros-conteudo');

    conteudo.addEventListener('change', (evento) => {
      const input = evento.target;

      if (input.matches('[data-filtro]')) {
        const chave = MAPA_PLURAIS[input.dataset.filtro];
        const valor = input.value;
        if (input.checked) {
          if (!estado[chave].includes(valor)) estado[chave].push(valor);
        } else {
          estado[chave] = estado[chave].filter((item) => item !== valor);
        }
        render();
      }

      if (input.matches('[data-extra]')) {
        estado[input.dataset.extra] = input.checked;
        render();
      }
    });

    conteudo.addEventListener('click', (evento) => {
      const botaoTamanho = evento.target.closest('[data-tamanho]');
      if (botaoTamanho) {
        const tamanho = botaoTamanho.dataset.tamanho;
        estado.tamanho = estado.tamanho === tamanho ? '' : tamanho;
        render();
      }
    });

    conteudo.addEventListener('input', (evento) => {
      if (evento.target.id === 'filtro-max') {
        estado.max = Number(evento.target.value);
        const label = $('#max-label');
        if (label) label.textContent = estado.max >= MAX_PRECO ? 'R$ 600+' : fmt(estado.max);
        render();
      }

      if (evento.target.id === 'busca-time') {
        const termo = norm(evento.target.value);
        $$('#lista-times .check-row').forEach((linha) => {
          linha.hidden = Boolean(termo) && !linha.dataset.nome.includes(termo);
        });
      }
    });

    $('#ordem').addEventListener('change', (evento) => {
      estado.ordem = evento.target.value;
      render();
    });

    const buscaLista = $('#busca-lista');
    let timerBusca = null;
    buscaLista.addEventListener('input', () => {
      clearTimeout(timerBusca);
      timerBusca = setTimeout(() => {
        estado.q = buscaLista.value.trim();
        render();
      }, 180);
    });

    $('#limpar-busca').addEventListener('click', () => {
      estado.q = '';
      buscaLista.value = '';
      render();
      buscaLista.focus();
    });

    $('#chips-ativos').addEventListener('click', (evento) => {
      const botao = evento.target.closest('[data-remover]');
      if (!botao) return;

      const tipo = botao.dataset.remover;
      const valor = botao.dataset.valor;

      if (tipo === 'tudo') {
        resetar();
      } else if (tipo === 'tamanho') {
        estado.tamanho = '';
      } else if (tipo === 'max') {
        estado.max = MAX_PRECO;
      } else if (tipo === 'frete' || tipo === 'promo') {
        estado[tipo] = false;
      } else if (tipo === 'q') {
        estado.q = '';
      } else {
        const chave = MAPA_PLURAIS[tipo];
        estado[chave] = estado[chave].filter((item) => item !== valor);
      }

      render();
    });

    $('#limpar-filtros').addEventListener('click', () => {
      resetar();
      render();
    });

    $('#limpar-vazio').addEventListener('click', () => {
      resetar();
      render();
    });

    /* Busca do hero */
    const formHero = $('#busca-hero');
    formHero?.addEventListener('submit', (evento) => {
      evento.preventDefault();

      const q = $('#busca-hero-q').value.trim();
      const temporada = $('#busca-hero-temporada').value;
      const versao = $('#busca-hero-versao').value;

      resetar();
      estado.q = q;
      if (temporada && temporada !== 'Retrô') estado.temporadas = [temporada];
      if (versao) estado.versoes = [versao];
      if (temporada === 'Retrô') estado.versoes = ['Retrô'];

      render();
      irParaCatalogo();
    });

    $$('[data-q]').forEach((botao) => {
      botao.addEventListener('click', () => {
        $('#busca-hero-q').value = botao.dataset.q;
        $('#busca-hero-temporada').value = '';
        $('#busca-hero-versao').value = '';
        $('#busca-hero').requestSubmit();
      });
    });

    $$('[data-tempo]').forEach((botao) => {
      botao.addEventListener('click', () => {
        $('#busca-hero-q').value = '';
        $('#busca-hero-versao').value = '';
        $('#busca-hero-temporada').value = botao.dataset.tempo;
        $('#busca-hero').requestSubmit();
      });
    });

    /* Painel de filtros no mobile */
    const aside = $('#filtros');
    const backdrop = $('#filtros-backdrop');
    const abrirBtn = $('#abrir-filtros');

    const abrirFiltros = () => {
      aside.classList.add('is-open');
      backdrop.hidden = false;
      document.body.classList.add('filters-open');
      abrirBtn.setAttribute('aria-expanded', 'true');
      $('#fechar-filtros').focus({ preventScroll: true });
    };

    const fecharFiltros = ({ devolverFoco = true } = {}) => {
      if (!aside.classList.contains('is-open')) return;
      aside.classList.remove('is-open');
      backdrop.hidden = true;
      document.body.classList.remove('filters-open');
      abrirBtn.setAttribute('aria-expanded', 'false');
      if (devolverFoco) abrirBtn.focus({ preventScroll: true });
    };

    abrirBtn.addEventListener('click', abrirFiltros);
    $('#fechar-filtros').addEventListener('click', fecharFiltros);
    backdrop.addEventListener('click', () => fecharFiltros());
    $('#aplicar-filtros').addEventListener('click', () => {
      fecharFiltros();
      document.querySelector('.results-bar').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    document.addEventListener('keydown', (evento) => {
      if (!document.body.classList.contains('filters-open')) return;

      if (evento.key === 'Escape') {
        fecharFiltros();
        return;
      }

      if (evento.key !== 'Tab') return;

      const focaveis = $$('button, [href], input, select, summary, [tabindex]:not([tabindex="-1"])', aside)
        .filter((el) => !el.hidden && !el.disabled && el.getClientRects().length > 0);
      if (!focaveis.length) return;

      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];

      if (evento.shiftKey && document.activeElement === primeiro) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    });

    const telaGrande = window.matchMedia('(min-width: 981px)');
    const aoMudarTela = (evento) => {
      if (evento.matches) fecharFiltros({ devolverFoco: false });
    };
    if (telaGrande.addEventListener) telaGrande.addEventListener('change', aoMudarTela);
    else if (telaGrande.addListener) telaGrande.addListener(aoMudarTela);

    window.addEventListener('popstate', () => {
      lerURL();
      render();
    });

    /* Alerta de preço (demonstração) */
    $('#form-alerta')?.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const email = $('#email-alerta');
      if (!email.value.includes('@')) {
        toast('Digite um e-mail válido para criar o alerta.');
        email.focus();
        return;
      }
      toast('Alerta criado! Aviso: este recurso é apenas uma demonstração.');
      email.value = '';
    });
  }

  /* ----------------------------- Início ----------------------------- */

  function preencherHero() {
    const flamengo = window.Manto.porId('flamengo-2025-casa');
    if (!flamengo) return;

    const resumo = resumoOfertas(flamengo);
    if (!resumo) return;

    $('#hero-jersey').innerHTML = window.Manto.jerseySVG(flamengo);
    $('#hero-price').textContent = fmt(resumo.menor.preco);
    $('#hero-store').textContent = `${resumo.ofertas.length} lojas`;
    $('#hero-off').textContent = `-${resumo.desconto}%`;
  }

  function formatarData(iso) {
    const partes = String(iso || '').slice(0, 10).split('-').map(Number);
    if (partes.length !== 3 || partes.some((n) => !Number.isFinite(n))) return '';
    const data = new Date(partes[0], partes[1] - 1, partes[2]);
    return Number.isNaN(data.getTime()) ? '' : data.toLocaleDateString('pt-BR');
  }

  function preencherLojas() {
    const lojas = window.LOJAS || {};
    const titulo = $('#lojas-titulo');
    if (titulo) titulo.textContent = `Preços de ${Object.keys(lojas).length} lojas, em um só lugar`;

    $('#stores-list').innerHTML = Object.entries(lojas).map(([nome, info]) => `
      <span class="store-logo" title="${esc(info.tipo || 'Loja')} · somente produtos novos">
        <span class="store-dot" style="background:${info.cor}"></span>
        ${esc(nome)}
        <span class="store-score">${window.Manto.estrela} ${info.nota.toFixed(1).replace('.', ',')}</span>
      </span>`).join('');

    const aviso = $('#aviso-ofertas');
    if (!aviso) return;

    const total = catalogo.length;
    const importadas = catalogo.filter((camisa) => camisa.ofertasImportadas).length;
    const data = formatarData(window.OFERTAS_REAIS && window.OFERTAS_REAIS.atualizadoEm);
    const producao = (window.MANTO_CONFIG || {}).demonstracao === false;

    if (!importadas) {
      aviso.textContent = 'Preços ilustrativos nesta demonstração.';
    } else if (producao) {
      aviso.textContent = data
        ? `Ofertas importadas em ${data}. Confirme preço e estoque na loja.`
        : 'Ofertas importadas. Confirme preço e estoque na loja.';
    } else {
      aviso.textContent = `Ofertas importadas em ${data || 'data recente'} para ${importadas} de ${total} camisas; as demais são ilustrativas.`;
    }
  }

  function preencherHeroComEstado() {
    const buscaHero = $('#busca-hero-q');
    if (!buscaHero) return;
    buscaHero.value = estado.q;

    const temporada = estado.temporadas.length === 1 ? estado.temporadas[0] : '';
    const opcaoTemporada = $('#busca-hero-temporada').querySelector(`option[value="${temporada}"]`);
    $('#busca-hero-temporada').value = opcaoTemporada ? temporada : '';

    const versao = estado.versoes.length === 1 ? estado.versoes[0] : '';
    const opcaoVersao = $('#busca-hero-versao').querySelector(`option[value="${versao}"]`);
    $('#busca-hero-versao').value = opcaoVersao ? versao : '';
  }

  lerURL();
  montarFiltros();
  configurarEventos();
  if (!paginaTime) {
    preencherHero();
    preencherLojas();
  }
  $('#empty-jersey').innerHTML = window.Manto.jerseySVG(
    paginaTime ? catalogo[0] : window.Manto.porId('flamengo-1981-retro') || window.CAMISAS[0],
    'jersey-ghost'
  );
  atualizarControles();
  render();
})();
