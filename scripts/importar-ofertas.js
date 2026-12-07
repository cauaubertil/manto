/* ============================================================
   Importador de ofertas reais
   ------------------------------------------------------------
   Uso:
     node scripts/importar-ofertas.js dados/ofertas.csv
     node scripts/importar-ofertas.js dados/ofertas.csv saida.js

   Lê um CSV separado por ";" (ou ",") e gera
   assets/js/ofertas-reais.js, usado pelo comparador quando
   MANTO_CONFIG.demonstracao = false.

   Colunas obrigatórias:
     camisa_id, loja, preco, tamanhos, url
   Colunas opcionais:
     preco_de, frete, parcelas, atualizado_em

   Tamanhos separados por "|" (ex.: P|M|G|GG).
   Preços aceitam "199,90" ou "199.90".
   ============================================================ */

'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { lerCSV, numero, linkValido } = require('./lib/csv');
const { RAIZ, TAMANHOS, carregarCatalogo } = require('./lib/catalogo');

const OBRIGATORIAS = ['camisa_id', 'loja', 'preco', 'tamanhos', 'url'];

function dataLocalISO() {
  const agora = new Date();
  const local = new Date(agora.getTime() - agora.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function lerDados(entrada) {
  const { cabecalho, registros } = lerCSV(fs.readFileSync(entrada, 'utf8'));

  const faltando = OBRIGATORIAS.filter((coluna) => !cabecalho.includes(coluna));
  if (faltando.length) {
    throw new Error(`Colunas obrigatórias ausentes: ${faltando.join(', ')}`);
  }

  return registros.map((celulas, indice) => {
    const linha = {};
    cabecalho.forEach((coluna, posicao) => { linha[coluna] = (celulas[posicao] || '').trim(); });
    linha.__linha = indice + 2;
    return linha;
  });
}

function converter(linhas, catalogo) {
  const { camisas, lojas } = catalogo;
  const ids = new Set(camisas.map((camisa) => camisa.id));
  const porCamisa = {};
  const erros = [];
  const avisos = [];
  let atualizadoEm = '';

  for (const linha of linhas) {
    const onde = `linha ${linha.__linha}`;
    const camisaId = linha.camisa_id;
    const loja = linha.loja;

    if (!ids.has(camisaId)) {
      erros.push(`${onde}: camisa_id desconhecido ("${camisaId}")`);
      continue;
    }
    if (!lojas[loja]) {
      erros.push(`${onde}: loja desconhecida ("${loja}")`);
      continue;
    }

    const preco = numero(linha.preco);
    if (!(preco > 0)) {
      erros.push(`${onde}: preço inválido ("${linha.preco}")`);
      continue;
    }

    const precoDe = numero(linha.preco_de);
    const frete = Math.max(0, numero(linha.frete));
    const parcelas = Math.max(1, Math.min(12, Math.round(numero(linha.parcelas) || (preco >= 350 ? 6 : preco >= 200 ? 4 : 3))));

    const tamanhos = String(linha.tamanhos || '')
      .split(/[|,;\s]+/)
      .map((tam) => tam.trim().toUpperCase())
      .filter(Boolean);

    if (!tamanhos.length) {
      erros.push(`${onde}: nenhum tamanho informado`);
      continue;
    }
    const tamanhoInvalido = tamanhos.find((tam) => !TAMANHOS.includes(tam));
    if (tamanhoInvalido) {
      erros.push(`${onde}: tamanho inválido ("${tamanhoInvalido}")`);
      continue;
    }

    const url = linkValido(linha.url);
    if (!url) {
      avisos.push(`${onde}: sem link válido — o botão continuará em modo demonstração`);
    }

    if (linha.atualizado_em && !atualizadoEm) {
      const texto = String(linha.atualizado_em).trim();
      const somenteData = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (somenteData) {
        atualizadoEm = `${somenteData[1]}-${somenteData[2]}-${somenteData[3]}`;
      } else {
        const data = new Date(texto);
        if (!Number.isNaN(data.getTime())) atualizadoEm = data.toISOString().slice(0, 10);
      }
    }

    const oferta = {
      loja,
      preco,
      precoDe: precoDe > preco ? precoDe : null,
      frete,
      parcelas,
      tamanhos: [...new Set(tamanhos)],
      url: url || ''
    };

    if (!porCamisa[camisaId]) porCamisa[camisaId] = [];
    if (porCamisa[camisaId].some((item) => item.loja === loja)) {
      erros.push(`${onde}: oferta duplicada de ${loja} para ${camisaId}`);
      continue;
    }

    porCamisa[camisaId].push(oferta);
  }

  return {
    dados: {
      atualizadoEm: atualizadoEm || dataLocalISO(),
      fonte: path.relative(RAIZ, path.resolve(process.argv[2])).replace(/\\/g, '/'),
      camisas: porCamisa
    },
    erros,
    avisos
  };
}

function principal() {
  const entrada = process.argv[2];
  if (!entrada) {
    console.error('Uso: node scripts/importar-ofertas.js <ofertas.csv> [saida.js]');
    process.exit(1);
  }

  const caminhoEntrada = path.resolve(entrada);
  if (!fs.existsSync(caminhoEntrada)) {
    console.error(`Arquivo não encontrado: ${caminhoEntrada}`);
    process.exit(1);
  }

  const catalogo = carregarCatalogo();
  const linhas = lerDados(caminhoEntrada);
  const { dados, erros, avisos } = converter(linhas, catalogo);

  const totalOfertas = Object.values(dados.camisas).reduce((soma, ofertas) => soma + ofertas.length, 0);
  if (!totalOfertas) {
    console.error('Nenhuma oferta válida encontrada. Nada foi gravado.');
    erros.forEach((erro) => console.error(`  ✗ ${erro}`));
    process.exit(1);
  }

  const saida = process.argv[3]
    ? path.resolve(process.argv[3])
    : path.join(RAIZ, 'assets/js/ofertas-reais.js');

  const conteudo = `/* ============================================================
   Manto — ofertas importadas
   Gerado por scripts/importar-ofertas.js em ${new Date().toISOString()}
   Fonte: ${dados.fonte}
   Não edite à mão: rode o importador novamente.
   ============================================================ */

window.OFERTAS_REAIS = ${JSON.stringify(dados, null, 2)};
`;

  fs.writeFileSync(saida, conteudo, 'utf8');

  console.log(`\n  ✓ ${totalOfertas} ofertas de ${Object.keys(dados.camisas).length} camisa(s) gravadas em ${path.relative(RAIZ, saida)}`);
  console.log(`  ✓ Atualizado em ${dados.atualizadoEm}`);

  if (avisos.length) {
    console.log(`\n  Avisos (${avisos.length}):`);
    avisos.forEach((aviso) => console.log(`  ! ${aviso}`));
  }
  if (erros.length) {
    console.log(`\n  Linhas ignoradas (${erros.length}):`);
    erros.forEach((erro) => console.log(`  ✗ ${erro}`));
    console.log('\n  O arquivo foi gravado com as linhas válidas.');
  }
}

principal();
