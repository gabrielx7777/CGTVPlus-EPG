# Programação CGTV+

Cópia de horários e títulos de programas públicos do [MeuGuia.tv](https://meuguia.tv), com atribuição à fonte. Não contém canais para reprodução, links de vídeo, keys de clientes ou credenciais do aplicativo.

`node scripts/collect.mjs` gera uma grade XMLTV e JSONs por canal para até três dias. A atualização roda pelo GitHub Actions duas vezes ao dia e pode ser acionada manualmente. O coletor preserva dados recentes quando uma fonte falha; uma falha ampla interrompe a publicação. Horários dependem da emissora e da fonte e podem mudar.

A Cloudflare entrega esses metadados com cache, sem D1. Os aplicativos também mantêm uma cópia local. O coletor não executa scripts, players ou publicidade do site.
