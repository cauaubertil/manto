/* Servidor estático minimalista para desenvolvimento local. */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { exec } = require('node:child_process');

const RAIZ = path.resolve(__dirname);
const PORTA = Number(process.env.PORT) || 5173;

const MIMES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.woff2': 'font/woff2'
};

const PAGINA_404 = `<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Página não encontrada — Manto</title>
<style>
  body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f3f5ef;color:#0d211c;
    font-family:"Segoe UI",system-ui,sans-serif;text-align:center;padding:24px}
  strong{display:inline-block;background:#d5f24a;color:#1d2a05;padding:4px 10px;border-radius:8px;margin-bottom:14px}
  h1{font-size:2rem;margin:0 0 8px;letter-spacing:-.04em}
  p{color:#78867f;margin:0 0 20px}
  a{display:inline-flex;align-items:center;justify-content:center;height:44px;padding:0 20px;border-radius:12px;
    background:#0b3b31;color:#fff;text-decoration:none;font-weight:700}
</style></head>
<body><main><strong>404</strong><h1>Página não encontrada</h1>
<p>O endereço não existe neste projeto.</p><a href="/">Voltar ao catálogo</a></main></body></html>`;

const servidor = http.createServer((requisicao, resposta) => {
  let caminho;
  try {
    const url = new URL(requisicao.url, `http://${requisicao.headers.host || 'localhost'}`);
    caminho = decodeURIComponent(url.pathname);
  } catch (erro) {
    resposta.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    resposta.end('Requisição inválida.');
    return;
  }

  if (caminho === '/' || caminho === '') caminho = '/index.html';

  const arquivo = path.resolve(RAIZ, `.${caminho}`);

  if (arquivo !== RAIZ && !arquivo.startsWith(RAIZ + path.sep)) {
    resposta.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    resposta.end('Acesso negado.');
    return;
  }

  fs.stat(arquivo, (erro, informacoes) => {
    if (erro || !informacoes.isFile()) {
      resposta.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      resposta.end(PAGINA_404);
      return;
    }

    const extensao = path.extname(arquivo).toLowerCase();
    resposta.writeHead(200, {
      'Content-Type': MIMES[extensao] || 'application/octet-stream',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    });
    fs.createReadStream(arquivo).pipe(resposta);
  });
});

servidor.listen(PORTA, () => {
  const endereco = `http://localhost:${PORTA}`;
  console.log(`\n  Manto rodando em ${endereco}\n  Pressione Ctrl+C para encerrar.\n`);

  if (process.argv.includes('--open')) {
    const comando = process.platform === 'win32'
      ? `start "" "${endereco}"`
      : process.platform === 'darwin'
        ? `open "${endereco}"`
        : `xdg-open "${endereco}"`;

    exec(comando, (erro) => {
      if (erro) console.log(`  Abra o endereço no navegador: ${endereco}`);
    });
  }
});

servidor.on('error', (erro) => {
  if (erro.code === 'EADDRINUSE') {
    console.error(`\n  A porta ${PORTA} já está em uso. Rode com outra porta:\n  PORT=3000 node server.js\n`);
    process.exit(1);
  }
  throw erro;
});
