
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const { RAIZ, TAMANHOS, carregarCatalogo } = require('./lib/catalogo');
const { linkValido } = require('./lib/csv');

const { camisas, lojas } = carregarCatalogo();

const erros = [];
const ids = new Set();

function registrarErro(id, campo, mensagem) {
  erros.push(`${id} | ${campo}: ${mensagem}`);
}

function verificarOferta(id, oferta, importada = false) {
  if (!Object.hasOwn(lojas, oferta.loja)) {
    registrarErro(id, 'loja', `Loja desconhecida: ${oferta.loja}`);
  }

  if (!Number.isFinite(oferta.preco) || oferta.preco <= 0) {
    registrarErro(id, 'preco', `Preço inválido: ${oferta.preco}`);
  }

  if (
    oferta.precoDe != null &&
    (!Number.isFinite(oferta.precoDe) ||
      oferta.precoDe <= oferta.preco)
  ) {
    registrarErro(id, 'precoDe', 'Desconto inválido');
  }

  if (!Array.isArray(oferta.tamanhos) || !oferta.tamanhos.length) {
    registrarErro(id, 'tamanhos', 'Nenhum tamanho informado');
  } else {
    for (const tamanho of oferta.tamanhos) {
      if (!TAMANHOS.includes(tamanho)) {
        registrarErro(id, 'tamanhos', `Tamanho inválido: ${tamanho}`);
      }
    }
  }

  if (importada && !linkValido(oferta.url)) {
    registrarErro(id, 'url', `URL inválida: ${oferta.url}`);
  }
}

function verificarCatalogo() {
  for (const camisa of camisas) {
    if (ids.has(camisa.id)) {
      registrarErro(camisa.id, 'id', 'ID duplicado');
    }

    ids.add(camisa.id);

    if (
      !Number.isFinite(camisa.descontoMax) ||
      camisa.descontoMax < 0 ||
      camisa.descontoMax > 100
    ) {
      registrarErro(camisa.id, 'descontoMax', 'Desconto inválido');
    }

    if (!Array.isArray(camisa.ofertas) || !camisa.ofertas.length) {
      registrarErro(camisa.id, 'ofertas', 'Camisa sem ofertas no modo demo');
      continue;
    }

    for (const oferta of camisa.ofertas) {
      verificarOferta(camisa.id, oferta);
    }
  }
}

function verificarImportadas(arquivo) {
  const contexto = { window: {} };
  const codigo = fs.readFileSync(arquivo, 'utf8');

  vm.runInNewContext(codigo, contexto);

  const importadas = contexto.window.OFERTAS_REAIS?.camisas;

  if (!importadas || typeof importadas !== 'object') {
    registrarErro('OFERTAS_REAIS', 'camisas', 'Catálogo importado inválido');
    return;
  }

  for (const [id, ofertas] of Object.entries(importadas)) {
    if (!ids.has(id)) {
      registrarErro(id, 'id', 'Camisa desconhecida');
    }

    if (!Array.isArray(ofertas)) {
      registrarErro(id, 'ofertas', 'Lista de ofertas inválida');
      continue;
    }

    for (const oferta of ofertas) {
      verificarOferta(id, oferta, true);
    }
  }
}

function principal() {
  verificarCatalogo();

  const arquivo = process.argv[2]
    ? path.resolve(process.argv[2])
    : path.join(RAIZ, 'assets/js/ofertas-reais.js');

  verificarImportadas(arquivo);

  if (erros.length) {
    console.error(`\nCatálogo inválido: ${erros.length} erro(s)\n`);

    erros.forEach((erro) => console.error(`  ✗ ${erro}`));

    process.exitCode = 1;
  } else {
    console.log(`✓ Catálogo válido: ${camisas.length} camisas verificadas.`);
  }
}

principal();
