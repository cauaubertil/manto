# Dados de ofertas

Este diretório guarda a configuração das fontes, o CSV canônico e o de-para de produtos.

## Formato do CSV

Use `;` como separador (o importador também aceita `,`). A primeira linha precisa ter o cabeçalho:

| Coluna | Obrigatória | Exemplo |
| --- | --- | --- |
| `camisa_id` | sim | `flamengo-2025-casa` |
| `loja` | sim | `Netshoes` |
| `preco` | sim | `209,90` |
| `tamanhos` | sim | `P\|M\|G\|GG` |
| `url` | sim | `https://...` |
| `preco_de` | não | `249,90` |
| `frete` | não | `0` |
| `parcelas` | não | `4` |
| `atualizado_em` | não | `2026-12-05` |

- Tamanhos aceitos: `P`, `M`, `G`, `GG`, `XG`, separados por `|`, vírgula ou espaço.
- Preços aceitam `199,90` ou `199.90`.
- Uma linha por loja/camisa. O importador recusa ofertas duplicadas da mesma loja para a mesma camisa.
- Se `url` não começar com `http://` ou `https://`, o botão da loja continua em modo demonstrativo.

## Importação manual

```bash
node scripts/importar-ofertas.js dados/ofertas-exemplo.csv
```

O comando valida tudo e regrava `assets/js/ofertas-reais.js`. Depois, em `assets/js/config.js`, troque `demonstracao: true` por `false` para usar somente as ofertas importadas.

O arquivo `ofertas-exemplo.csv` é apenas um modelo com links de busca das lojas. Troque os preços, tamanhos e URLs pelos dados reais do seu feed ou painel de afiliados.

## Coleta automática

O coletor lê `dados/fontes.json`, baixa (ou abre) cada fonte ativa, casa os produtos com o catálogo e gera `dados/ofertas.csv`. No fim, ele roda o importador automaticamente.

```bash
node scripts/coletar-ofertas.js
```

Opções úteis:

```bash
node scripts/coletar-ofertas.js --seco          # só mostra o relatório
node scripts/coletar-ofertas.js --fonte exemplo # processa uma fonte
node scripts/coletar-ofertas.js --limite 20     # testa com poucas linhas
node scripts/coletar-ofertas.js --sem-importar  # gera o CSV, sem importar
```

### Configuração das fontes

Exemplo de fonte JSON local:

```json
{
  "nome": "minha-loja",
  "tipo": "json",
  "caminho": "dados/feed-exemplo.json",
  "jsonCaminho": "produtos",
  "loja": "Netshoes",
  "mapeamento": {
    "sku": "id",
    "titulo": "nome",
    "loja": "loja",
    "preco": "preco",
    "preco_de": "preco_de",
    "frete": "frete",
    "parcelas": "parcelas",
    "tamanhos": "tamanhos",
    "url": "url",
    "atualizado_em": "atualizado_em"
  }
}
```

Para uma fonte remota, troque `caminho` por `url`. Também funciona com CSV:

```json
{
  "nome": "feed-csv",
  "tipo": "csv",
  "url": "https://.../feed.csv",
  "loja": "FutFanatics",
  "headers": { "Authorization": "Bearer ${FEED_TOKEN}" },
  "filtro": { "campo": "categoria", "contem": "camisa" },
  "mapeamento": {
    "sku": "sku",
    "titulo": "product_name",
    "preco": "price",
    "preco_de": "list_price",
    "frete": "shipping",
    "parcelas": "installments",
    "tamanhos": "sizes",
    "url": "deep_link",
    "atualizado_em": "last_updated"
  }
}
```

- `loja` é o fallback; se o feed tiver uma coluna de loja, mapeie `"loja": "nome_da_coluna"`.
- `headers` aceita `${VARIAVEL}`. Guarde tokens em variáveis de ambiente, nunca no JSON.
- `filtro` aceita `contem`, `igual` ou `existe` para descartar produtos fora do escopo.
- `limite` limita linhas por fonte; `tamanhosPadrao` define tamanhos quando o feed não informa.
- `exigirUrl: true` descarta ofertas sem link válido.
- `ativo: false` desliga a fonte sem apagá-la.

### Como o produto é casado

Se o feed já trouxer `camisa_id`, ele é usado diretamente. Caso contrário, o coletor tenta reconhecer:

- time (com apelidos como Mengão, Timão, Flu, Inter, PSG e Man United);
- temporada (2025, 2025/26, 1981...);
- versão (Torcedor, Jogador/Player, Retrô/Clássico);
- manto (Casa, Fora, Terceiro).

Correspondências ambíguas ou fracas são ignoradas e aparecem no relatório. Para resolver manualmente, use `dados/de-para.csv`:

```csv
chave;camisa_id
FLA-ESPECIAL;flamengo-2025-casa
```

A `chave` pode ser o SKU do feed ou o título normalizado do produto.

### Agendar no Windows

Use o `scripts/atualizar-ofertas.bat` no Agendador de Tarefas do Windows, por exemplo uma vez por dia. Ele roda o coletor, o importador e mantém os dados anteriores se algo falhar.

### Agendar no GitHub Actions

Se o projeto estiver em um repositório, agende a mesma chamada em um workflow e faça commit de `assets/js/ofertas-reais.js` e `dados/ofertas.csv`. Configure o token do feed como secret e referencie com `${FEED_TOKEN}` no `fontes.json`.

> A automação não contorna login, captcha ou termos de uso. Use feeds oficiais de afiliados, APIs autorizadas ou arquivos exportados pela própria loja.
