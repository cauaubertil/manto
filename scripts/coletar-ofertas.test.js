'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const raiz = path.resolve(__dirname, '..');
const coletor = path.join(__dirname, 'coletar-ofertas.js');
const rodar = (...args) => execFileSync(process.execPath, [coletor, '--seco', '--fonte', 'feed-exemplo', ...args], {
  cwd: raiz,
  encoding: 'utf8'
});

test('o relatório sugere opções de de-para para uma correspondência ambígua', (t) => {
  const antes = rodar();
  assert.match(antes, /FLAM2025-AMBIGUO: correspondência ambígua/);
  assert.match(antes, /flamengo-2025-casa \(18\), flamengo-2025-jogador \(18\)/);
  const linhas = antes.split('\n').map((linha) => linha.trim()).filter((linha) => linha.startsWith('FLAM2025-AMBIGUO;'));
  assert.deepEqual(linhas, ['FLAM2025-AMBIGUO;flamengo-2025-casa', 'FLAM2025-AMBIGUO;flamengo-2025-jogador']);

  const temporario = fs.mkdtempSync(path.join(os.tmpdir(), 'manto-de-para-'));
  t.after(() => fs.rmSync(temporario, { recursive: true, force: true }));
  const dePara = path.join(temporario, 'de-para.csv');
  fs.writeFileSync(dePara, `chave;camisa_id\n${linhas[0]}\n`, 'utf8');
  const fontes = path.join(temporario, 'fontes.json');
  const config = JSON.parse(fs.readFileSync(path.join(raiz, 'dados', 'fontes.json'), 'utf8'));
  fs.writeFileSync(fontes, JSON.stringify({ ...config, dePara }), 'utf8');

  assert.doesNotMatch(rodar('--fontes', fontes), /FLAM2025-AMBIGUO: correspondência ambígua/);
});
