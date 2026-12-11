/* ============================================================
   Coletor de ofertas
   ------------------------------------------------------------
   Lê as fontes configuradas em dados/fontes.json (CSV ou JSON,
   local ou URL), casa os produtos com o catálogo e gera
   dados/ofertas.csv. Em seguida roda o importador para atualizar
   assets/js/ofertas-reais.js.

   Uso:
     node scripts/coletar-ofertas.js
     node scripts/coletar-ofertas.js --seco
     node scripts/coletar-ofertas.js --fonte feed-exemplo
     node scripts/coletar-ofertas.js --saida dados/ofertas.csv --sem-importar

   Opções:
     --fontes <arquivo>   Configuração das fontes (padrão: dados/fontes.json)
     --saida <arquivo>    CSV gerado (padrão: dados/ofertas.csv)
     --fonte <nome>       Processa apenas uma fonte
     --limite <n>         Limita linhas por fonte (útil para testar)
     --seco               Não grava nada, apenas mostra o relatório
     --sem-importar       Gera o CSV, mas não roda o importador
     --ajuda              Mostra esta ajuda

   O mapeamento de cada fonte liga os campos do feed aos campos
   canônicos: camisa_id, loja, preco, preco_de, frete, parcelas,
   tamanhos, url e atualizado_em. Se o feed não trouxer camisa_id,
   o produto é casado pelo título com o catálogo.
   ============================================================ */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const { lerCSV, numero, linkValido, escaparCSV } = require('./lib/csv');
const { RAIZ, TAMANHOS, carregarCatalogo } = require('./lib/catalogo');
const { normalizar, tokens } = require('./lib/texto');

const FONTES_PADRAO = path.join(RAIZ, 'dados/fontes.json');
const SAIDA_PADRAO = path.join(RAIZ, 'dados/ofertas.csv');
const DE_PARA_PADRAO = path.join(RAIZ, 'dados/de-para.csv');
const CABECALHO = [
  'camisa_id', 'loja', 'preco', 'preco_de', 'frete',
  'parcelas', 'tamanhos', 'url', 'atualizado_em'
];

/* Apelidos usados para reconhecer o time no título do produto. */
const ALIASES_TIME = {
  'Flamengo': ['flamengo', 'mengao'],
  'Corinthians': ['corinthians', 'timao'],
  'Palmeiras': ['palmeiras', 'verdao'],
  'São Paulo': ['sao paulo', 'spfc'],
  'Vasco da Gama': ['vasco da gama', 'vasco'],
  'Fluminense': ['fluminense', 'flu'],
  'Botafogo': ['botafogo', 'fogao'],
  'Grêmio': ['gremio', 'imortal'],
  'Internacional': ['internacional', 'inter'],
  'Cruzeiro': ['cruzeiro', 'raposa'],
  'Atlético-MG': ['atletico mg', 'atletico mineiro', 'galo'],
  'Bahia': ['bahia', 'tricolor de aco'],
  'Santos': ['santos', 'peixe'],
  'Fortaleza': ['fortaleza', 'leao'],
  'Real Madrid': ['real madrid'],
  'Barcelona': ['barcelona', 'barca'],
  'Manchester United': ['manchester united', 'man united', 'man utd'],
  'Liverpool': ['liverpool'],
  'Milan': ['milan', 'ac milan'],
  'PSG': ['psg', 'paris saint germain', 'paris sg'],
  'Boca Juniors': ['boca juniors', 'boca'],
  'River Plate': ['river plate', 'river'],
  'Brasil': ['brasil', 'selecao brasileira', 'selecao do brasil'],
  'Argentina': ['argentina']
};

function ajuda() {
  console.log(`
  Coletor de ofertas do Manto

  node scripts/coletar-ofertas.js [opções]

  --fontes <arquivo>   Configuração das fontes (padrão: dados/fontes.json)
  --saida <arquivo>    CSV gerado (padrão: dados/ofertas.csv)
  --fonte <nome>       Processa apenas uma fonte
  --limite <n>         Limita linhas por fonte (útil para testar)
  --seco               Não grava nada, apenas mostra o relatório
  --sem-importar       Gera o CSV, mas não roda o importador
  --ajuda              Mostra esta ajuda
`);
}

function lerArgumentos() {
  const opcoes = {
    fontes: FONTES_PADRAO,
    saida: SAIDA_PADRAO,
    fonte: '',
    limite: null,
    seco: false,
    importar: true
  };

  const argv = process.argv.slice(2);
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const valor = () => {
      const proximo = argv[++i];
      if (proximo === undefined) throw new Error(`Faltou valor para ${arg}`);
      return proximo;
    };

    if (arg === '--fontes') opcoes.fontes = path.resolve(valor());
    else if (arg === '--saida') opcoes.saida = path.resolve(valor());
    else if (arg === '--fonte') opcoes.fonte = valor();
    else if (arg === '--limite') opcoes.limite = Math.max(1, Number(valor()) || 0) || null;
    else if (arg === '--seco') opcoes.seco = true;
    else if (arg === '--sem-importar') opcoes.importar = false;
    else if (arg === '--ajuda' || arg === '-h') {
      ajuda();
      process.exit(0);
    } else {
      throw new Error(`Argumento desconhecido: ${arg}`);
    }
  }

  return opcoes;
}

function substituirEnv(valor, avisos) {
  return String(valor ?? '').replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (original, nome) => {
    const conteudo = process.env[nome];
    if (!conteudo) avisos.push(`Variável de ambiente ${nome} não definida.`);
    return conteudo || '';
  });
}

function pegar(objeto, caminho) {
  if (!caminho) return undefined;
  const partes = String(caminho).split('.');
  let atual = objeto;

  for (const parte of partes) {
    if (atual === null || atual === undefined) return undefined;
    if (Object.prototype.hasOwnProperty.call(atual, parte)) {
      atual = atual[parte];
      continue;
    }

    const alvo = normalizar(parte);
    const chave = Object.keys(atual).find((nome) => normalizar(nome) === alvo);
    if (!chave) return undefined;
    atual = atual[chave];
  }

  return atual;
}

function termoPresente(textoNormalizado, termo) {
  const alvo = normalizar(termo);
  return Boolean(alvo) && ` ${textoNormalizado} `.includes(` ${alvo} `);
}

function detectarTime(textoNormalizado) {
  let melhor = null;

  for (const [time, aliases] of Object.entries(ALIASES_TIME)) {
    for (const alias of aliases) {
      const alvo = normalizar(alias);
      if (termoPresente(textoNormalizado, alvo) && (!melhor || alvo.length > melhor.tamanho)) {
        melhor = { time, tamanho: alvo.length };
      }
    }
  }

  return melhor ? melhor.time : null;
}

function detectarVersao(textoNormalizado) {
  if (['retro', 'classico', 'vintage'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Retrô';
  }
  if (['jogador', 'player', 'match', 'authentic', 'autentica'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Jogador';
  }
  if (['torcedor', 'fan', 'torcida'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Torcedor';
  }
  return '';
}

function detectarManto(textoNormalizado) {
  if (['terceiro', 'terceira', 'third', 'alternativo'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Terceiro';
  }
  if (['fora', 'away', 'visitante'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Fora';
  }
  if (['casa', 'home', 'mandante'].some((termo) => termoPresente(textoNormalizado, termo))) {
    return 'Casa';
  }
  return '';
}

function anosDoTitulo(textoNormalizado) {
  const encontrados = textoNormalizado.match(/\b(?:19|20)\d{2}\b/g) || [];
  return [...new Set(encontrados.map(Number))];
}

function pontuar(camisa, contexto) {
  let pontos = 10; // o time já foi identificado
  const motivos = ['time'];

  const anoCamisa = Number(camisa.temporada);
  if (contexto.anos.length) {
    if (contexto.anos.includes(anoCamisa)) {
      pontos += 5;
      motivos.push('temporada');
    } else if (contexto.anos.some((ano) => Math.abs(ano - anoCamisa) <= 1)) {
      pontos += 2;
      motivos.push('temporada próxima');
    }
  }

  if (contexto.versao) {
    pontos += 5;
    motivos.push('versão');
  }

  const tituloCamisa = normalizar(camisa.titulo);
  if (contexto.manto && termoPresente(tituloCamisa, contexto.manto)) {
    pontos += 4;
    motivos.push('manto');
  }

  const tokensCamisa = new Set(tokens(camisa.titulo));
  let comuns = 0;
  for (const token of tokens(contexto.titulo)) {
    if (tokensCamisa.has(token)) comuns++;
  }
  pontos += Math.min(5, comuns);

  return { pontos, motivos };
}

function casarProduto(produto, catalogo, dePara, mapa) {
  const titulo = String(pegar(produto, mapa.titulo) || '').trim();
  const sku = String(pegar(produto, mapa.sku) || '').trim();
  const idDireto = mapa.camisa_id ? String(pegar(produto, mapa.camisa_id) || '').trim() : '';
  const chaveTitulo = normalizar(titulo);
  const idManual = [sku, chaveTitulo].map((chave) => dePara.get(chave)).find(Boolean);
  const idEscolhido = idManual || idDireto;

  if (idEscolhido) {
    const camisa = catalogo.camisas.find((item) => item.id === idEscolhido);
    if (!camisa) {
      return { erro: `camisa_id não encontrado no catálogo (${idEscolhido})` };
    }
    return {
      camisa,
      pontos: 999,
      motivo: idManual ? 'de-para' : 'camisa_id do feed'
    };
  }

  if (!titulo) {
    return { erro: 'produto sem título e sem camisa_id' };
  }

  const tituloNormalizado = normalizar(titulo);
  const time = detectarTime(tituloNormalizado);
  if (!time) {
    return { erro: 'time não identificado no título' };
  }

  const versao = detectarVersao(tituloNormalizado);
  const manto = detectarManto(tituloNormalizado);
  if (manto === 'Terceiro') {
    return { erro: 'terceiro uniforme não existe no catálogo' };
  }

  const anos = anosDoTitulo(tituloNormalizado);
  const candidatos = catalogo.camisas.filter((camisa) => {
    if (camisa.time !== time) return false;
    if (versao && camisa.versao !== versao) return false;
    if (manto) {
      const tituloCamisa = normalizar(camisa.titulo);
      const temManto = termoPresente(tituloCamisa, manto);
      const temOposto = manto === 'Casa'
        ? termoPresente(tituloCamisa, 'fora')
        : termoPresente(tituloCamisa, 'casa');
      if (temOposto && !temManto) return false;
    }
    if (anos.length) {
      const anoCamisa = Number(camisa.temporada);
      const compativel = anos.includes(anoCamisa) || anos.some((ano) => Math.abs(ano - anoCamisa) <= 1);
      if (!compativel) return false;
    }
    return true;
  });

  if (!candidatos.length) {
    return { erro: 'nenhum modelo compatível com time, temporada, versão e manto' };
  }

  const pontuados = candidatos
    .map((camisa) => ({ camisa, ...pontuar(camisa, { titulo, versao, manto, anos }) }))
    .sort((a, b) => b.pontos - a.pontos);

  const melhor = pontuados[0];
  const segundo = pontuados[1];

  if (melhor.pontos < 14) {
    return {
      erro: 'correspondência fraca',
      detalhe: pontuados.slice(0, 3).map((item) => `${item.camisa.id} (${item.pontos})`)
    };
  }

  if (segundo && melhor.pontos - segundo.pontos <= 1) {
    const concorrentes = pontuados.filter((item) => melhor.pontos - item.pontos <= 1).slice(0, 3);
    const chave = escaparCSV(sku || chaveTitulo);
    return {
      erro: 'correspondência ambígua',
      detalhe: pontuados.slice(0, 3).map((item) => `${item.camisa.id} (${item.pontos})`),
      sugestoesDePara: concorrentes.map((item) => `${chave};${escaparCSV(item.camisa.id)}`)
    };
  }

  return {
    camisa: melhor.camisa,
    pontos: melhor.pontos,
    motivo: melhor.motivos.join(' + ')
  };
}

function normalizarTamanhos(valor, padrao) {
  const separar = (entrada) => {
    if (Array.isArray(entrada)) return entrada;
    return String(entrada ?? '').split(/[|,;/\s]+/);
  };

  const converter = (entrada) => separar(entrada)
    .map((tam) => String(tam).trim().toUpperCase())
    .filter((tam) => TAMANHOS.includes(tam));

  let tamanhos = converter(valor);
  if (!tamanhos.length && padrao) tamanhos = converter(padrao);
  return [...new Set(tamanhos)];
}

function passaFiltro(produto, filtro) {
  if (!filtro) return true;
  const valor = normalizar(pegar(produto, filtro.campo));

  if (filtro.contem !== undefined) return valor.includes(normalizar(filtro.contem));
  if (filtro.igual !== undefined) return valor === normalizar(filtro.igual);
  if (filtro.existe !== undefined) return Boolean(pegar(produto, filtro.campo)) === Boolean(filtro.existe);
  return true;
}

function hojeISO() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

async function baixarTexto(url, cabecalhos, avisos) {
  if (typeof fetch !== 'function') {
    throw new Error('Node.js sem fetch global. Use Node 18 ou superior.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);

  try {
    const resposta = await fetch(url, {
      headers: {
        'user-agent': 'MantoBot/1.0 (+comparador de camisas)',
        accept: 'text/csv,application/json,text/plain,*/*',
        ...cabecalhos
      },
      signal: controller.signal
    });

    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status} ${resposta.statusText}`.trim());
    }

    const tamanho = Number(resposta.headers.get('content-length') || 0);
    if (tamanho > 30 * 1024 * 1024) {
      throw new Error('Feed maior que 30 MB; aumente o limite conscientemente.');
    }

    return await resposta.text();
  } catch (erro) {
    if (erro.name === 'AbortError') throw new Error('Tempo esgotado ao baixar o feed (30s).');
    throw erro;
  } finally {
    clearTimeout(timer);
  }
}

async function lerFonte(fonte, avisos) {
  const url = fonte.url ? substituirEnv(fonte.url, avisos) : '';
  const caminho = fonte.caminho ? substituirEnv(fonte.caminho, avisos) : '';
  const remoto = /^https?:\/\//i.test(url);

  let conteudo;
  if (remoto) {
    const cabecalhos = {};
    for (const [nome, valor] of Object.entries(fonte.headers || {})) {
      cabecalhos[nome] = substituirEnv(valor, avisos);
    }
    conteudo = await baixarTexto(url, cabecalhos, avisos);
  } else {
    const relativo = caminho || url;
    if (!relativo) throw new Error('Fonte sem "url" ou "caminho".');
    const absoluto = path.resolve(RAIZ, relativo);
    if (!fs.existsSync(absoluto)) throw new Error(`Arquivo não encontrado: ${relativo}`);
    conteudo = fs.readFileSync(absoluto, 'utf8');
  }

  const tipo = (fonte.tipo || (remoto
    ? (/\.json($|\?)/i.test(url) ? 'json' : 'csv')
    : (path.extname(caminho || url).toLowerCase() === '.json' ? 'json' : 'csv'))).toLowerCase();

  if (tipo === 'json') {
    let json;
    try {
      json = JSON.parse(String(conteudo).replace(/^\uFEFF/, ''));
    } catch (erro) {
      throw new Error(`JSON inválido: ${erro.message}`);
    }

    let alvo = fonte.jsonCaminho ? pegar(json, fonte.jsonCaminho) : json;
    if (!Array.isArray(alvo) && json && typeof json === 'object') {
      alvo = Object.values(json).find(Array.isArray);
    }
    if (!Array.isArray(alvo)) {
      throw new Error('JSON sem array de produtos. Use "jsonCaminho" para indicar onde ele está.');
    }
    return alvo;
  }

  const { cabecalho, registros } = lerCSV(conteudo);
  return registros.map((celulas) => {
    const linha = {};
    cabecalho.forEach((coluna, posicao) => {
      linha[coluna] = String(celulas[posicao] ?? '').trim();
    });
    return linha;
  });
}

function carregarDePara(arquivo, avisos) {
  const mapa = new Map();
  if (!arquivo || !fs.existsSync(arquivo)) return mapa;

  const { cabecalho, registros } = lerCSV(fs.readFileSync(arquivo, 'utf8'));
  const colunaChave = cabecalho.indexOf('chave');
  const colunaCamisa = cabecalho.indexOf('camisa_id');

  if (colunaChave === -1 || colunaCamisa === -1) {
    avisos.push(`de-para ignorado: ${path.relative(RAIZ, arquivo)} precisa das colunas chave e camisa_id.`);
    return mapa;
  }

  for (const celulas of registros) {
    const chave = String(celulas[colunaChave] ?? '').trim();
    const camisaId = String(celulas[colunaCamisa] ?? '').trim();
    if (!chave || !camisaId) continue;
    mapa.set(chave, camisaId);
    mapa.set(normalizar(chave), camisaId);
  }

  return mapa;
}

function montarOferta(produto, fonte, camisa, catalogo, mapa, avisos) {
  const loja = String(pegar(produto, mapa.loja) || fonte.loja || '').trim();
  if (!loja) return { erro: 'loja não informada' };
  if (!catalogo.lojas[loja]) return { erro: `loja fora de window.LOJAS (${loja})` };

  const preco = numero(pegar(produto, mapa.preco));
  if (!(preco > 0)) return { erro: `preço inválido (${pegar(produto, mapa.preco)})` };

  const precoDe = numero(pegar(produto, mapa.preco_de));
  const frete = Math.max(0, numero(pegar(produto, mapa.frete)));
  const parcelasInformadas = Math.round(numero(pegar(produto, mapa.parcelas)));
  const parcelasPadrao = preco >= 350 ? 6 : preco >= 200 ? 4 : 3;
  const parcelas = Math.max(1, Math.min(12, parcelasInformadas || parcelasPadrao));

  const tamanhos = normalizarTamanhos(pegar(produto, mapa.tamanhos), fonte.tamanhosPadrao);
  if (!tamanhos.length) return { erro: 'nenhum tamanho válido' };

  const url = linkValido(pegar(produto, mapa.url));
  if (!url) {
    avisos.push(`${camisa.id} em ${loja}: URL ausente ou inválida; o botão ficará em modo demonstrativo.`);
    if (fonte.exigirUrl) return { erro: 'URL ausente ou inválida' };
  }

  const atualizado = String(pegar(produto, mapa.atualizado_em) || fonte.atualizadoEm || hojeISO()).trim();

  return {
    oferta: {
      camisa_id: camisa.id,
      loja,
      preco,
      preco_de: precoDe > preco ? precoDe : null,
      frete,
      parcelas,
      tamanhos,
      url: url || '',
      atualizado_em: atualizado
    }
  };
}

function formatarNumero(valor) {
  return Number(valor).toFixed(2).replace('.', ',');
}

function escreverCSV(ofertas, arquivo) {
  const linhas = [CABECALHO.join(';')];

  for (const oferta of ofertas) {
    linhas.push(CABECALHO.map((coluna) => {
      if (coluna === 'preco' || coluna === 'preco_de' || coluna === 'frete') {
        return oferta[coluna] === null || oferta[coluna] === undefined
          ? ''
          : formatarNumero(oferta[coluna]);
      }
      if (coluna === 'tamanhos') return oferta.tamanhos.join('|');
      return escaparCSV(oferta[coluna]);
    }).join(';'));
  }

  const temporario = `${arquivo}.tmp`;
  fs.writeFileSync(temporario, `${linhas.join('\n')}\n`, 'utf8');
  fs.renameSync(temporario, arquivo);
}

async function principal() {
  let opcoes;
  try {
    opcoes = lerArgumentos();
  } catch (erro) {
    console.error(`\n  ✗ ${erro.message}\n`);
    ajuda();
    process.exit(1);
  }

  if (!fs.existsSync(opcoes.fontes)) {
    console.error(`\n  ✗ Configuração não encontrada: ${opcoes.fontes}`);
    console.error('    Crie dados/fontes.json a partir do exemplo do README.\n');
    process.exit(1);
  }

  const configuracao = JSON.parse(fs.readFileSync(opcoes.fontes, 'utf8').replace(/^\uFEFF/, ''));
  const fontes = (configuracao.fontes || []).filter((fonte) => {
    if (fonte.ativo === false) return false;
    if (opcoes.fonte && normalizar(fonte.nome) !== normalizar(opcoes.fonte)) return false;
    return true;
  });

  if (!fontes.length) {
    console.error('\n  ✗ Nenhuma fonte ativa encontrada.\n');
    process.exit(1);
  }

  const catalogo = carregarCatalogo();
  const avisos = [];
  const dePara = carregarDePara(
    configuracao.dePara ? path.resolve(RAIZ, configuracao.dePara) : DE_PARA_PADRAO,
    avisos
  );

  const porChave = new Map();
  const falhas = [];
  const resumos = [];

  for (const fonte of fontes) {
    const nome = fonte.nome || '(sem nome)';
    const resumo = { nome, linhas: 0, filtradas: 0, casadas: 0, ignoradas: [] };
    resumos.push(resumo);

    if (!fonte.mapeamento || typeof fonte.mapeamento !== 'object') {
      falhas.push(`${nome}: falta o objeto "mapeamento".`);
      continue;
    }

    let produtos;
    try {
      produtos = await lerFonte(fonte, avisos);
    } catch (erro) {
      falhas.push(`${nome}: ${erro.message}`);
      continue;
    }

    resumo.linhas = produtos.length;
    const limite = fonte.limite || opcoes.limite;
    if (limite) produtos = produtos.slice(0, limite);

    for (let indice = 0; indice < produtos.length; indice++) {
      const produto = produtos[indice];
      const identificacao = pegar(produto, fonte.mapeamento.sku)
        || pegar(produto, fonte.mapeamento.titulo)
        || `linha ${indice + 1}`;

      if (!passaFiltro(produto, fonte.filtro)) {
        resumo.filtradas++;
        continue;
      }

      const casamento = casarProduto(produto, catalogo, dePara, fonte.mapeamento);
      if (casamento.erro) {
        let mensagem = `${identificacao}: ${casamento.erro}${casamento.detalhe ? ` — ${casamento.detalhe.join(', ')}` : ''}`;
        if (casamento.sugestoesDePara) {
          mensagem += '\n      Confirme o modelo e copie uma linha para o CSV de de-para.\n';
          mensagem += casamento.sugestoesDePara.map((linha) => `      ${linha}`).join('\n');
        }
        resumo.ignoradas.push(mensagem);
        continue;
      }

      const montagem = montarOferta(produto, fonte, casamento.camisa, catalogo, fonte.mapeamento, avisos);
      if (montagem.erro) {
        resumo.ignoradas.push(`${identificacao}: ${montagem.erro}`);
        continue;
      }

      const oferta = montagem.oferta;
      const chave = `${oferta.camisa_id}|${oferta.loja}`;
      const existente = porChave.get(chave);

      if (!existente) {
        porChave.set(chave, oferta);
        resumo.casadas++;
      } else {
        const totalNovo = oferta.preco + oferta.frete;
        const totalAtual = existente.preco + existente.frete;
        if (totalNovo < totalAtual) {
          porChave.set(chave, oferta);
          resumo.ignoradas.push(`${identificacao}: oferta duplicada; mantida a mais barata (${oferta.loja})`);
        } else {
          resumo.ignoradas.push(`${identificacao}: oferta duplicada de ${oferta.loja}; mantida a existente`);
        }
      }
    }
  }

  const ofertas = [...porChave.values()].sort((a, b) =>
    a.camisa_id.localeCompare(b.camisa_id) || a.preco - b.preco
  );

  console.log('');
  for (const resumo of resumos) {
    console.log(`  ${resumo.nome}: ${resumo.linhas} linha(s), ${resumo.filtradas} filtrada(s), ${resumo.casadas} oferta(s)`);
    for (const ignorada of resumo.ignoradas.slice(0, 6)) {
      console.log(`    ! ${ignorada}`);
    }
    if (resumo.ignoradas.length > 6) {
      console.log(`    ! ... e mais ${resumo.ignoradas.length - 6} linha(s) ignorada(s)`);
    }
  }

  if (avisos.length) {
    console.log(`\n  Avisos (${avisos.length}):`);
    for (const aviso of avisos.slice(0, 10)) console.log(`  ! ${aviso}`);
    if (avisos.length > 10) console.log(`  ! ... e mais ${avisos.length - 10} aviso(s)`);
  }

  if (falhas.length) {
    console.error(`\n  ✗ Falha em ${falhas.length} fonte(s):`);
    falhas.forEach((falha) => console.error(`    - ${falha}`));
    console.error('\n  Nada foi gravado para não substituir dados bons por uma coleta incompleta.\n');
    process.exit(1);
  }

  if (!ofertas.length) {
    console.error('\n  ✗ Nenhuma oferta válida encontrada. Nada foi gravado.\n');
    process.exit(1);
  }

  const camisas = new Set(ofertas.map((oferta) => oferta.camisa_id));
  const lojas = new Set(ofertas.map((oferta) => oferta.loja));
  console.log(`\n  ✓ ${ofertas.length} ofertas de ${camisas.size} camisa(s) em ${lojas.size} loja(s)`);

  if (opcoes.seco) {
    console.log(`  • Modo seco: ${path.relative(RAIZ, opcoes.saida)} não foi gravado.\n`);
    return;
  }

  escreverCSV(ofertas, opcoes.saida);
  console.log(`  ✓ CSV gravado em ${path.relative(RAIZ, opcoes.saida)}`);

  if (!opcoes.importar) {
    console.log('  • Importador não executado (--sem-importar).\n');
    return;
  }

  console.log('');
  const resultado = spawnSync(
    process.execPath,
    [path.join(RAIZ, 'scripts/importar-ofertas.js'), opcoes.saida],
    { cwd: RAIZ, stdio: 'inherit' }
  );

  if (resultado.status !== 0) process.exitCode = 1;
}

principal().catch((erro) => {
  console.error(`\n  ✗ ${erro.message}\n`);
  process.exit(1);
});
