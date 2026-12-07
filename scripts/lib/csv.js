/* ============================================================
   Leitura de CSV e conversão de valores
   ============================================================ */

'use strict';

const normalizarCabecalho = (texto) => String(texto ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .trim()
  .toLowerCase();

function lerCSV(conteudo) {
  const texto = String(conteudo ?? '').replace(/^\uFEFF/, '');
  const primeiraLinha = texto.split(/\r?\n/)[0] || '';
  const delimitador = primeiraLinha.split(';').length >= primeiraLinha.split(',').length ? ';' : ',';

  const linhas = [];
  let linha = [];
  let campo = '';
  let entreAspas = false;

  for (let i = 0; i < texto.length; i++) {
    const caractere = texto[i];

    if (entreAspas) {
      if (caractere === '"') {
        if (texto[i + 1] === '"') {
          campo += '"';
          i++;
        } else {
          entreAspas = false;
        }
      } else {
        campo += caractere;
      }
    } else if (caractere === '"') {
      entreAspas = true;
    } else if (caractere === delimitador) {
      linha.push(campo);
      campo = '';
    } else if (caractere === '\n') {
      linha.push(campo);
      linhas.push(linha);
      linha = [];
      campo = '';
    } else if (caractere !== '\r') {
      campo += caractere;
    }
  }

  if (campo.length || linha.length) {
    linha.push(campo);
    linhas.push(linha);
  }

  const cabecalho = (linhas.shift() || []).map(normalizarCabecalho);
  const registros = linhas.filter((celulas) => celulas.some((celula) => String(celula).trim()));

  return { cabecalho, registros };
}

function numero(valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') return 0;
  let texto = String(valor).replace(/R\$/gi, '').replace(/\s/g, '');
  if (texto.includes(',') && texto.includes('.')) {
    texto = texto.replace(/\./g, '').replace(',', '.');
  } else if (texto.includes(',')) {
    texto = texto.replace(',', '.');
  }
  return Number(texto);
}

function linkValido(url) {
  if (!url) return null;
  try {
    const endereco = new URL(String(url).trim());
    return ['http:', 'https:'].includes(endereco.protocol) ? endereco.href : null;
  } catch (erro) {
    return null;
  }
}

function escaparCSV(valor) {
  const texto = String(valor ?? '');
  return /[";\r\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}

module.exports = { lerCSV, numero, linkValido, escaparCSV };
