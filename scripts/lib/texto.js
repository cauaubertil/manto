/* ============================================================
   Utilidades de texto para os scripts de dados
   ============================================================ */

'use strict';

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function tokens(texto) {
  const limpo = normalizar(texto);
  return limpo ? limpo.split(' ') : [];
}

module.exports = { normalizar, tokens };
