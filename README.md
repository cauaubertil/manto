# Manto — comparador de camisas de time

[![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-0b3b31)](LICENSE)
![HTML, CSS e JavaScript](https://img.shields.io/badge/stack-HTML%20%7C%20CSS%20%7C%20JS-d5f24a)
![Sem dependências](https://img.shields.io/badge/depend%C3%AAncias-zero-0b3b31)
![CI](https://github.com/cauaubertil/manto/actions/workflows/ci.yml/badge.svg)

> **Demo:** [cauaubertil.github.io/manto](https://cauaubertil.github.io/manto/)

Site no conceito do trivago, mas para **camisas de futebol**: o catálogo reúne modelos de vários times e, em cada camisa, compara as ofertas de diferentes lojas (preço, frete, parcelamento e tamanhos) para mostrar onde está a melhor compra.

> Projeto 100% front-end, sem dependências. Por padrão roda em **modo demonstração**, com preços, fretes e notas ilustrativos. Para usar **dados e links reais**, importe um CSV e desligue a demonstração em `assets/js/config.js`.

## Como rodar

1. Instale o [Node.js](https://nodejs.org) (só para o servidor local).
2. Dê dois cliques em **`iniciar.bat`** — ou execute no terminal:

```bash
node server.js
```

3. Abra **http://localhost:5173**.

Também é possível abrir `index.html` direto no navegador. Nesse caso, filtros e navegação funcionam, mas a URL compartilhável e os favoritos (`localStorage`) podem não funcionar por restrições do protocolo `file://`. Para a experiência completa, use o servidor local.

## O que já está pronto

**Catálogo**
- 32 modelos de 24 times, em 7 ligas, com versões torcedor, jogador e retrô
- 7 lojas: varejistas de confiança e lojas oficiais das marcas, todas com produtos novos
- 118 ofertas ilustrativas distribuídas entre essas lojas
- Modo real: importação de ofertas por CSV, com validação, data de atualização e links de loja
- Coletor de feeds CSV/JSON com casamento automático de time, temporada, versão e manto
- Busca instantânea por time, liga, temporada ou nome
- Filtros por time (com busca interna), liga, temporada, versão, tamanho, preço máximo, frete grátis e promoções
- Ordenação por relevância, menor preço, maior desconto, avaliação e nome
- Filtros ativos em chips removíveis + URL com todos os parâmetros (compartilhável)
- Favoritos salvos no navegador, com contador no cabeçalho

**Página de detalhe (o “comparador”)**
- Melhor preço destacado + economia em relação à oferta mais cara
- Lista de ofertas de todas as lojas, ordenada por preço, com frete, total e parcelamento
- Seleção de tamanho que recalcula o melhor preço e remove ofertas sem estoque
- Faixa visual de preços das lojas
- Ficha técnica, guia de tamanhos e camisas similares
- Estado vazio e página 404 amigáveis

**Experiência**
- Layout responsivo (catálogo em 2 colunas no celular, filtros em gaveta)
- Ilustrações SVG das camisas geradas a partir das cores e do padrão de cada time (sem imagens externas e sem escudos oficiais)
- Acessibilidade: foco visível, navegação por teclado, `aria-pressed`, `aria-live`, respeito a `prefers-reduced-motion`
- Zero build, zero dependências; no modo real, apenas os links de compra levam a sites externos

## Lojas comparadas

O comparador reúne apenas lojas que trabalham com **produtos novos e originais**:

- **FutFanatics, Netshoes, Centauro e Magazine Luiza** — varejistas de confiança, sem seção de segunda mão;
- **Nike, adidas e Puma** — lojas oficiais das marcas, que aparecem somente nas camisas do próprio fornecedor.

Modelos retrô ficam de fora das lojas oficiais, porque o fornecedor da época pode ser outro. No modo demonstração, preços, fretes, notas, estoques e links são fictícios. No modo real, os dados vêm do CSV importado — confira a data de atualização exibida no site.

## Estrutura

```
manto/
├── .github/
│   ├── ISSUE_TEMPLATE/       Templates de bug, sugestão e dados
│   ├── pull_request_template.md Checklist dos PRs
│   └── workflows/ci.yml      Verificação automática no GitHub Actions
├── index.html                Catálogo + hero + como funciona + lojas
├── camisa.html               Página de comparação de uma camisa (?id=...)
├── favoritos.html            Lista de camisas salvas
├── assets/
│   ├── css/style.css         Design system e responsividade
│   ├── js/config.js          Modo demonstração e aviso de afiliados
│   ├── js/ofertas-reais.js   Ofertas importadas (arquivo gerado)
│   ├── js/data.js            Catálogo, lojas e geração das ofertas
│   ├── js/app.js             Utilidades, SVG da camisa, header/footer, favoritos
│   ├── js/catalogo.js        Busca, filtros, ordenação e URL
│   ├── js/detalhe.js         Comparador de ofertas e tamanhos
│   ├── js/favoritos.js       Página de favoritos
│   └── favicon.svg
├── dados/
│   ├── ofertas-exemplo.csv   Modelo de importação manual
│   ├── feed-exemplo.json     Feed de exemplo para o coletor
│   ├── fontes.json           Configuração das fontes (URL, mapeamento, filtros)
│   ├── de-para.csv           Correções manuais de casamento
│   └── LEIA-ME.md            Formato, coleta e agendamento
├── scripts/
│   ├── coletar-ofertas.js    Baixa feeds, casa produtos e gera o CSV
│   ├── importar-ofertas.js   Valida o CSV e gera ofertas-reais.js
│   ├── atualizar-ofertas.bat Atalho para o Agendador de Tarefas
│   └── lib/                  CSV, catálogo e normalização compartilhados
├── server.js                 Servidor estático local (Node, sem dependências)
├── iniciar.bat               Atalho para Windows
├── CONTRIBUTING.md           Como contribuir
├── CODE_OF_CONDUCT.md        Convivência da comunidade
├── SECURITY.md               Como reportar vulnerabilidades
├── LICENSE                   Licença MIT
├── .gitignore
└── .gitattributes
```

## Como editar o catálogo

Tudo fica em `assets/js/data.js`. Cada camisa é um objeto:

```js
{
  id: 'flamengo-2025-casa',
  time: 'Flamengo',
  liga: 'Brasileirão Série A',
  temporada: '2025',
  versao: 'Torcedor',          // Torcedor | Jogador | Retrô
  titulo: 'Camisa Flamengo 2025 Casa',
  padrao: 'faixas',            // veja lista abaixo
  cores: ['#c8102e', '#141414', '#f7f7f2'],
  base: 199.9,                 // preço-base das ofertas automáticas
  seed: 1,                     // varia a combinação de lojas/preços
  avaliacao: 4.9,
  avaliacoes: 312,
  destaque: true,
  descricao: '...'
}
```

### Padrões de ilustração disponíveis

`liso`, `listras` (verticais), `listras3` (tricolor), `faixas` (horizontais), `faixa` (faixa vertical central), `faixa-h` (faixa horizontal), `faixa-diagonal`.

As cores são `[principal, secundária, detalhe]`. A ilustração é desenhada em SVG na hora — não há imagens para gerenciar.

### Ofertas manuais

Por padrão, as ofertas são geradas com base em `base` + `seed` para a demonstração. Para controlar loja por loja, adicione um array `ofertas` ao item:

```js
ofertas: [
  { loja: 'Netshoes', preco: 189.9, precoDe: 249.9, frete: 0, tamanhos: ['P', 'M', 'G', 'GG'] },
  { loja: 'Centauro', preco: 199.9, frete: 19.9, tamanhos: ['M', 'G'] }
]
```

Lojas e notas ficam em `window.LOJAS`; o comportamento da geração automática (desconto, frete, tamanhos) fica em `PERFIL`. A marca esportiva de cada time está em `MARCAS` — é ela que decide se a loja oficial (Nike, adidas ou Puma) entra na comparação.

## Dados reais e links de compra

O modo real **não faz scraping nem inventa preços**: ele publica o que vier do CSV canônico ou de um feed configurado. A origem pode ser um feed de afiliados, uma planilha ou um painel interno.

1. Copie `dados/ofertas-exemplo.csv` para `dados/ofertas.csv` e preencha as ofertas.
2. Rode o importador:

```bash
node scripts/importar-ofertas.js dados/ofertas.csv
```

3. Em `assets/js/config.js`, defina:

```js
window.MANTO_CONFIG = {
  demonstracao: false,
  divulgacaoAfiliados: true // se os links forem de afiliado
};
```

4. Rode `node server.js` e confira o catálogo.

O importador valida `camisa_id`, loja, preço, tamanhos e URL. Linhas inválidas são listadas e ignoradas. No modo real, camisas sem nenhuma oferta importada saem do catálogo. Cada oferta com URL `http(s)` vira um link `target="_blank"` com `rel="sponsored noopener noreferrer"` na página de detalhe. A data mais recente de `atualizado_em` aparece no site.

O arquivo `assets/js/ofertas-reais.js` é gerado — não edite à mão. O formato completo do CSV está em `dados/LEIA-ME.md`. Antes de publicar, revise o CSV: links de afiliado podem conter identificadores.

## Automatizar a coleta

O coletor lê `dados/fontes.json`, baixa feeds CSV/JSON (ou abre arquivos locais), casa os produtos com o catálogo e gera `dados/ofertas.csv`. Em seguida chama o importador automaticamente.

```bash
node scripts/coletar-ofertas.js        # coleta + importa
node scripts/coletar-ofertas.js --seco # só mostra o relatório
```

- Aceita `url` remota ou `caminho` local, com headers e tokens via `${VARIAVEL}`.
- O casamento usa time, temporada, versão e manto. Casos ambíguos são ignorados e listados no relatório.
- `dados/de-para.csv` força o vínculo quando o título do feed não é reconhecível.
- `dados/feed-exemplo.json` é uma fonte fictícia para testar o fluxo sem depender de credenciais.
- Se uma fonte falhar, o coletor **não sobrescreve** os dados anteriores.

Para rodar todos os dias no Windows, use `scripts/atualizar-ofertas.bat` no Agendador de Tarefas. Em CI, a mesma chamada pode rodar em um workflow e commitar `assets/js/ofertas-reais.js` e `dados/ofertas.csv`.

A automação **não faz scraping** de lojas, não contorna login/captcha e não ignora termos de uso. Use feeds de afiliados, APIs autorizadas ou exportações da própria loja. Detalhes de mapeamento e agendamento estão em `dados/LEIA-ME.md`.

## Ideias para evoluir

- Monitorar falhas de coleta e avisar por e-mail/Telegram quando um feed mudar de formato
- Histórico de preços e alertas por e-mail/WhatsApp (hoje o formulário é demonstrativo)
- Login e sincronização de favoritos entre dispositivos
- Cupons e cashback por loja, além do frete
- Páginas otimizadas para SEO (time + temporada) e dados estruturados de produto
- Painel administrativo para cadastrar camisas e ofertas

## Contribuindo

Contribuições são bem-vindas — de correções de acessibilidade a novos times, lojas e melhorias no coletor.

- Leia o [CONTRIBUTING.md](CONTRIBUTING.md) antes de abrir um pull request.
- Siga o [Código de Conduta](CODE_OF_CONDUCT.md).
- Para falhas de segurança, use o [SECURITY.md](SECURITY.md) em vez de abrir uma issue pública.
- Abra uma [issue](../../issues) para bugs, sugestões de camisas e novas lojas.

Ao contribuir, você concorda que sua contribuição será licenciada sob a MIT.

## Licença

Código sob [licença MIT](LICENSE). Nomes de times e lojas pertencem aos seus respectivos titulares; este projeto não usa escudos ou marcas oficiais.

## Avisos

- Projeto independente e demonstrativo. **Não vende produtos** e não é afiliado a clubes ou marcas.
- Nomes de times são usados apenas para identificar os modelos. As ilustrações são artísticas, sem escudos ou marcas oficiais.
- Os nomes das lojas são reais e foram escolhidos por comercializarem produtos novos. No modo demonstração, preços, fretes, notas, estoques e links são fictícios. No modo real, os dados vêm do CSV importado, os links podem ser de afiliado e o site exibe o aviso de comissão quando `divulgacaoAfiliados` está ativo.
