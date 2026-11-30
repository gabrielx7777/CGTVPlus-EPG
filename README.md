# Programação CGTV+

Cópia de horários e títulos de programas públicos do [Guia de TV](https://www.guiadetv.com), com atribuição à fonte. Não contém canais para reprodução, links de vídeo, keys de clientes ou credenciais do aplicativo.

`node scripts/collect-guiadetv.mjs` gera XMLTV e JSONs em `data/guiadetv/`, com a grade HTML completa publicada para até três dias. A atualização roda pelo GitHub Actions duas vezes ao dia e pode ser acionada manualmente. O coletor preserva dados recentes quando uma fonte falha; uma falha ampla interrompe a publicação. Horários dependem da emissora e da fonte e podem mudar. A coleta inicial encontrou programação em 121 de 122 canais indexados; não implica cobertura integral da playlist.

A Cloudflare entrega esses metadados com cache, sem D1. Os aplicativos também mantêm uma cópia local. O coletor não executa scripts, players ou publicidade do site.
