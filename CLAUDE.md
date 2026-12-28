# Arena Rush: leia antes de mexer

Jogos de navegador feitos em grupo. Quem pede as mudanças pode nunca ter programado: responda sempre em português simples, curto e sem termos técnicos.

## O que é
Site: https://joaopbalcaide-sketch.github.io/arena-rush/ (celular Android, iPhone e computador).
- `index.html`: menu de entrada (Multiplayer, Terror, Corrida, Tombo) e o jogo de tiro.
- `terror.html`: Terror, labirinto com o Frank.
- `kart.html`: Corrida (o jogo mudou de nome; o endereço e os nomes internos continuam `kart`).
- `tombo.html`: Tombo, provas curtas com bonecos de teste num galpão com piscina de espuma, até 8 pessoas.

Cada página é completa e é **o arquivo que vale**: mude direto nela. Tudo usa Three.js r128 e PeerJS (salas entre amigos, sem servidor próprio e sem custo).

`fontes/kart/` e `fontes/terror/` têm pedaços das páginas de antes do visual novo (27/12/2026): só para consulta, não usar para gerar a página. `fontes/ideias/` tem o que já foi decidido e as ideias de cada jogo.

## Trabalhar em grupo
1. Antes de mexer, pegue a versão mais nova: `git pull`.
2. Cada pessoa mexe em um jogo por vez, combinado no grupo, porque cada jogo é um arquivo só.
3. Publicar só quando a pessoa mandar: `git commit`, `git pull --rebase` e `git push` na branch `main`. O site muda em 1 ou 2 minutos.
4. Se a mudança de alguém bater com a de outra pessoa, junte as duas sem apagar nada; na dúvida, pergunte. Nunca use `git push --force`.
5. Para desfazer algo publicado, use `git revert`.
6. Terminou uma ideia ou surgiu outra: atualize o arquivo em `fontes/ideias/` no mesmo envio.

## Regras combinadas
- Nada pode copiar um jogo existente (nomes, mapas, personagens, itens, visual). Armas sem marcas reais.
- O repositório e o site são públicos: não colocar dados pessoais, senhas nem trechos de conversas.
- Pedido claro: fazer ou anotar direto, sem pedir para repetir.
- Visual em duas versões, escolhidas sozinhas: completo no computador (`VIS` na Corrida, `VT` no Terror e no tiro) e adaptado no celular, sem travar. A diferença é só visual: o que se enxerga do inimigo, a velocidade e a pista são iguais.
- Fotos de materiais em `fotos/` (origem e licença em `fotos/LEIA.md`): só material de uso livre, sempre com versão leve para o telefone. O mesmo vale para os modelos 3D em `modelos/` (`modelos/LEIA.md`).
- Tem de rodar liso em celular. Testes curtos, para economizar uso.
- Manter em todas as páginas o bloco de atualização automática (UPD, cópia em `fontes/upd_snip.js`).
- Tiro: o modo Troca de arma tem sempre TODAS as armas. Mapa que quebra: só ideia, não fazer ainda.
- Kart: todos os karts iguais em velocidade, peso e batida; só o visual muda. Sempre 3 voltas. Sem música. Sem item de troca de lugar.
- Tombo: todos os bonecos iguais em velocidade, pulo e empurrão; só o visual muda. Provas curtas, sem música, e quem cai continua jogando no canhão de espuma.
- Terror: lugares que poderiam existir, sem móveis gigantes, sem música; o tamanho Completo no Normal não muda sem combinar.
