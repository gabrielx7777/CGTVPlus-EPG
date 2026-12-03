Restauração de 03/12/2026: `node scripts/refresh.mjs` tenta a coleta do Guia de TV e, quando essa coleta falha, executa a rotina anterior do MeuGuia. As grades recentes do Guia de TV são mantidas; grades vencidas podem ser substituídas por uma correspondência exata do MeuGuia, preservando os IDs usados pelos aplicativos. Há uma lista pequena de equivalências explícitas, sem adivinhar emissoras regionais. Um canal sem dados atuais pode ficar sem programação. O JSON de cada canal mantém a fonte e a data reais da coleta; os horários não são deslocados para simular uma atualização.

O índice e o XML mantêm o caminho de compatibilidade `data/guiadetv/`. A rotina antiga também atualiza `data/`, como fazia antes. Sem vídeos, credenciais ou uso de D1. O agendamento permanece duas vezes por dia.
# Programação CGTV+

Cópia de horários e títulos de programas públicos do [Guia de TV](https://www.guiadetv.com), com atribuição à fonte. Não contém canais para reprodução, links de vídeo, keys de clientes ou credenciais do aplicativo.

`node scripts/collect-guiadetv.mjs` gera XMLTV e JSONs em `data/guiadetv/`, com a grade HTML completa publicada para até três dias. A atualização roda pelo GitHub Actions duas vezes ao dia e pode ser acionada manualmente. O coletor preserva dados recentes quando uma fonte falha; uma falha ampla interrompe a publicação. Horários dependem da emissora e da fonte e podem mudar. A coleta inicial encontrou programação em 121 de 122 canais indexados; não implica cobertura integral da playlist.

A Cloudflare entrega esses metadados com cache, sem D1. Os aplicativos também mantêm uma cópia local. O coletor não executa scripts, players ou publicidade do site.
