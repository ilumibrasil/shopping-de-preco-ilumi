# Shopping de Preços ILUMI

Sistema de inteligência de preço da ILUMI. Os representantes fotografam a gôndola, o Claude lê as etiquetas e o sistema compara o preço da ILUMI com o do concorrente equivalente. A diferença é calculada como `(ILUMI ÷ concorrente − 1) × 100`, e uma diferença de ±5% conta como equivalente.

**Sistema em uso (claude.ai):** https://claude.ai/artifact/3RGGWKocaE6jtnnFHDY6t8

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Página e estilos (identidade ILUMI) |
| `app.js` | Lógica: painel, mapa, comparativo, clientes, nova visita, PDF, configurações |
| `estados.json` | Mapa do Brasil (UFs com região) |
| `fotos.json` | Código do produto → foto do catálogo (guardada no claude.ai) |

## Importante: onde o sistema funciona

O sistema usa recursos que só existem dentro do claude.ai:
- banco de dados com os envios e a base histórica;
- conta do usuário;
- leitura das fotos pelo Claude;
- envio de fotos.

Se você abrir o `index.html` fora do claude.ai (pelo GitHub Pages ou baixado no computador), a página carrega, mas avisa "Abra pelo link do claude.ai". Nesse caso ela não mostra dados nem as fotos dos produtos.

Para atualizar o sistema, publique estes arquivos no artefato do claude.ai.
