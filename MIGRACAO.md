# Migração para a conta Team da ILUMI

Tudo o que o sistema precisa está neste repositório:

| O quê | Onde |
|---|---|
| Sistema de envio (página) | `index.html`, `app.js`, `estados.json`, `fotos.json` (iguais à versão 1797862615-e3df publicada em 21/12/2026) |
| Permissões e regras do banco | `migracao/declaracao.json` |
| Base histórica (156 comparações, 19 lojas) | `migracao/base-historico.json` (vai no banco como `base/historico`) |
| Rotina diária planilha + dashboard | `migracao/sync.py` |
| Dashboards do GitHub | `dashboard/` e `dashboard-v2/` (não mudam) |

Em 21/12/2026 não havia envios de vendedores nem cadastros no sistema antigo, então só a base histórica precisa ser copiada.

## Passo a passo

1. Na conta Team, crie um projeto (por exemplo "ILUMI Inteligência de Mercado") e ligue o GitHub e os conectores Google Drive e Google Sheets.
2. Abra uma conversa no projeto e cole o texto abaixo.
3. Quando o novo sistema estiver no ar, compartilhe com a organização ILUMI: vendedores como Colaborador, diretoria como Editor.
4. Avise os vendedores do link novo. O link antigo pode ficar como consulta ou ser apagado depois.

## Texto para colar na conta Team

```
Quero recriar o Sistema de Preços ILUMI nesta conta, a partir do repositório público
ilumibrasil/shopping-de-preco-ilumi (branch sistema-v12). Leia o MIGRACAO.md e siga:

1. Publique um artifact novo chamado "Sistema de Preços ILUMI" com os arquivos index.html,
   app.js, estados.json e fotos.json da raiz do repositório, sem alterar nada, e declare as
   capabilities exatamente como em migracao/declaracao.json (db com as regras, assets com
   upload interact, sample com imagens, user, downloads).
2. Grave o conteúdo de migracao/base-historico.json no banco do artifact, no documento
   base/historico. Confira que ficaram 156 comparações e 19 lojas.
3. Abra o sistema e confira que a gestão vê a Visão geral com a base histórica e que a
   aba Nova visita funciona.
4. Crie a planilha "Base de Preços ILUMI" no meu Google Drive a partir de
   migracao/base-historico.json (abas Comparacoes, Lojas e Sobre, mesmas colunas do sync.py).
5. Crie uma tarefa agendada diária às 6h43 (horário de Brasília) que: lê as visitas em
   envios/*/visitas do banco do artifact novo, roda migracao/sync.py, acrescenta as linhas
   novas na planilha e atualiza dashboard/dados.json nas branches main e sistema-v12.
6. Guarde na memória do projeto o link do artifact novo, o id da planilha e as regras do
   cálculo (índice ILUMI por loja, só mapa oficial, ±60% fora até conferir).
Me mande no fim o link do sistema novo e o da planilha.
```
