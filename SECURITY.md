# Segurança

## Não abra issue pública

Vulnerabilidades não devem ser discutidas publicamente antes da correção.

## Como reportar

1. Use o recurso **Private vulnerability reporting** do GitHub, em **Settings → Code security**.
2. Se ele não estiver disponível, entre em contato pelo canal publicado no perfil do mantenedor.

Inclua:

- versão ou commit afetado;
- passos para reproduzir;
- impacto esperado;
- sugestão de correção, se tiver.

## Escopo

O projeto é estático e roda no navegador, mas também inclui scripts Node para coleta e importação. Exemplos de problemas relevantes:

- exposição de tokens ou dados pessoais;
- injeção de HTML em campos vindos de feeds;
- links maliciosos em ofertas importadas;
- execução inesperada de código nos scripts de coleta.

## Boas práticas

- Tokens ficam em variáveis de ambiente ou em `dados/fontes.local.json`, nunca no repositório.
- Revise o CSV antes de publicar links de afiliado.
- Se um segredo vazar, revogue-o imediatamente. Remover o arquivo do commit não apaga o histórico.
