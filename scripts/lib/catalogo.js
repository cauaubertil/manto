/* ============================================================
   Carrega o catálogo de assets/js/data.js fora do navegador
   ============================================================ */

'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.resolve(__dirname, '..', '..');
const TAMANHOS = ['P', 'M', 'G', 'GG', 'XG'];

function carregarCatalogo() {
  const contexto = { window: {} };
  const codigo = fs.readFileSync(path.join(RAIZ, 'assets/js/data.js'), 'utf8');
  vm.runInNewContext(codigo, contexto);
  return { camisas: contexto.window.CAMISAS, lojas: contexto.window.LOJAS };
}

module.exports = { RAIZ, TAMANHOS, carregarCatalogo };
