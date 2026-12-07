# Como contribuir com o Manto

Obrigado pelo interesse! O Manto é um comparador de camisas de time feito com HTML, CSS e JavaScript puro, sem build e sem dependências.

## Antes de começar

- Leia o [README](README.md) e o [Código de Conduta](CODE_OF_CONDUCT.md).
- Para mudanças grandes, abra uma issue antes de começar a codar.
- Verifique se já existe uma issue ou pull request sobre o assunto.

## Rodando localmente

1. Instale o [Node.js](https://nodejs.org) 18 ou superior.
2. Dentro da pasta do projeto, execute:

```bash
node server.js
```

3. Abra <http://localhost:5173>.

O site também abre direto pelo `index.html`, mas a URL compartilhável e os favoritos funcionam melhor com o servidor local.

## Tipos de contribuição

### Bugs e acessibilidade

- Descreva os passos para reproduzir, o comportamento esperado e o que aconteceu.
- Informe navegador, sistema e tamanho de tela.
- Se houver erro no console, cole a mensagem.
- Contribuições de teclado, leitores de tela, contraste e `prefers-reduced-motion` são muito bem-vindas.

### Catálogo

- Cada camisa fica em `assets/js/data.js`.
- Use nomes de times reais, mas **não inclua escudos, imagens ou marcas oficiais**.
- Siga os padrões de ilustração existentes (`liso`, `listras`, `faixas`, `faixa`, etc.).
- Confira se o time, a temporada, a versão e o manto estão consistentes.

### Dados e feeds

- Lojas aceitas devem vender apenas produtos novos e originais.
- Não envie links de afiliado pessoais.
- Para testar a coleta sem gravar nada:

```bash
node scripts/coletar-ofertas.js --seco
```

- Se o casamento de um produto falhar, use `dados/de-para.csv` para corrigir pelo SKU ou título.
- Nunca coloque tokens no repositório. Use variáveis de ambiente e `dados/fontes.local.json` (que está no `.gitignore`).

### Código

- Mantenha o estilo existente: JavaScript clássico, sem framework e sem etapa de build.
- Prefira nomes claros e funções pequenas.
- Teste no navegador em 390 px e 1280 px.
- Verifique o console e a navegação por teclado.

## Regras para pull requests

- Um assunto por PR.
- Explique o que mudou e como testar.
- Inclua screenshot ou gravação quando a mudança for visual.
- Rode as verificações:

```bash
node scripts/coletar-ofertas.js --seco
```

- Não inclua tokens, dados pessoais, arquivos temporários ou links de afiliado pessoais.
- Ao contribuir, você concorda que sua contribuição será licenciada sob a licença MIT deste projeto.

## Dúvidas

Abra uma issue com a label `question` ou use as Discussions, se estiverem ativadas no repositório.
