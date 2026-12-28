# Jogo de tiro (index.html)

## Como está
- Até 12 pessoas no total e 6 por time, contando bots. Níveis: Fácil, Normal, Difícil e Expert (números em `diffs`).
- Mapas: Complexo, Galpão (id interno `vila`), Castelo (id `cidadela`), Metrô, Morro e Escola. X1 usa Morro ou Escola. Dia e noite.
- Modos: Mata-mata em times, Todos contra todos, Dominação, Troca de arma, X1 (até 10) e Bomba.
- Guardados, fora do menu: Captura de Bandeira (`ctf`) e Zona Quente (`zona`). O código continua; para voltar, repor as opções no select `mode` e tirar da lista `GUARD`.
- 10 segundos sem atirar mostra a pessoa no mapa, menos na Bomba. Quem atira também aparece.
- Final Kill mostra o time que venceu. Modo zoeira desligado por padrão. Sem vozes.
- Faca tira 40. Queda de 7,5 m tira 50, no máximo 70, e nunca mata sozinha. Drone dura 30 s.
- Troca de arma e X1 não têm granada nem killstreak. A bazuca não entra no X1.
- Convidado não vê Reiniciar nem muda a partida; entra direto quando o anfitrião aperta Jogar.
- Botões do celular com posição própria (`LAY0`) e 40% de transparência; dá para mudar em Ajustes.
- iPhone não aceita tela cheia em site: a saída é adicionar à Tela de Início.
- Visual: sujeira e desgaste calculados no mundo (`suja`), sombra de contato por andar (`fazAtlas`), luz e céu por mapa (`CEUM`), noite com chuva e chão molhado nos mapas abertos, halos, armas gastas (`gasta`), marca de tiro por tipo de parede (`bate`) e som de bala passando (`zun`). Textura nova feita por código precisa entrar em `healTex()`.
- Segunda leva do visual: sol mais forte, reboco descascado com tijolo por baixo (`tijo`, quantidade por mapa em `CASCA`), rachaduras (`CRK`), enfeites sem colisão nas paredes (`enfeita`), tecido dos soldados (`tecido`) e peças das armas (`pecas`). No modo Leve a sombra do cenário é desenhada uma vez só (`sombraFixa`).
- Quando o jogador mata alguém, o número do dano, a marca do centro e o som mudam (`abateu`): vermelho é só para quem morreu; tiro na cabeça é amarelo.
- Lugar de teto baixo: o boneco agacha sozinho e nunca é empurrado através da parede (fim de `updatePlayer`).
- Se as casas ficarem pretas em algum Android, a correção está em `healTex()`.

## Falta testar
- Celulares em redes diferentes, principalmente 4G e 5G. Se a sala falhar, avaliar um servidor TURN.

## Ideias, por ordem de importância
1. Partida curta demais: o Mata-mata até 30 dá menos de 2 minutos com 12 pessoas. Meta conforme o número de jogadores, ou escolha (30, 50, 75), e opção por tempo.
2. Todos contra todos no Expert vira confusão (89 abates por minuto): meta maior e menos bots por padrão.
3. Vibração do celular ao levar tiro, acertar e explodir.
4. Ajuda de mira regulável no celular, separada para quadril e mira.
5. Giroscópio opcional para mirar inclinando o celular.
6. Controle de videogame por Bluetooth, nos três jogos.
7. Evolução: nível, medalhas e pinturas de arma só visuais.
8. Resumo da partida: precisão, melhor sequência, arma mais usada, quem mais te pegou.
9. Três conjuntos de armas e granadas para trocar ao morrer.
10. Campo de treino: alvos, distâncias e teste de botões.
11. Desafios simples do dia.
12. Comandos rápidos para amigos e bots (vem comigo, defende aqui).
13. Medir se um lado leva vantagem no Morro e na Escola.
14. Complexo é o mapa mais simples: merece a repaginada que Galpão e Castelo tiveram.
15. Cartazes e canos nas paredes lisas de Morro e Escola.
16. Névoa baixa que esconde o inimigo: igual para todos, e os bots também têm de enxergar menos.
17. Céu com nuvens andando e poeira nos raios de sol.
18. Mapa de neve original.

## Ideias vindas de outros projetos abertos (dezembro de 2026)
Só a ideia; nada de código, nome ou mapa de fora. Em ordem de proveito para o esforço.
1. Se o anfitrião sair, outro jogador assume e a partida continua. Celular passa a vez quando a pessoa troca de aplicativo, e computador tem preferência.
2. Segundo caminho para a sala quando a ligação direta falha (4G e 5G), para não depender de um serviço só.
3. O anfitrião confere o tiro pelo que o atirador via naquele instante, para o amigo com internet lenta também acertar.
4. FEITO: ver quem matou, por trás do ombro, enquanto espera voltar (`P.kb`). Fora do X1 e da bomba, para não entregar posição.
5. Entrar com a partida em andamento no lugar de um bot, com alguns segundos de proteção.
6. Votação do próximo mapa no fim; só pessoas votam.
7. Ficar caído antes de morrer, com o parceiro levantando, em modo de times de poucas pessoas.
8. Bots que escutam tiro e passos e vão investigar; bots que olham para os lados e hesitam, para parecer gente; nota de perigo nos caminhos onde já morreram.
9. Modo contaminação: um começa contaminado e cada vítima passa para o lado dele.
10. Som de passo conforme o chão, eco conforme o tamanho do lugar.
11. Tela de conexão para achar defeito: tempo de resposta de cada um.
12. Mostrar Celular ou PC ao lado do nome.

## Super realismo
- Feito: paredes, chão, caixotes e céu de foto real (Poly Haven, CC0), em `fotos/`, com versão leve em `fotos/p/`.
- Feito: armas com forma, metal e madeira reais (`ARMA`, `REAL`), caixotes e tambores reais nos mapas (`caixas`, `OBJS`), em `modelos/`. Se o modelo não carregar, vale o desenho antigo.
- Falta: granadas, bonecos e luz calculada antes.

## Só para pensar, não fazer ainda
- Mapa que vai quebrando com tiros: decidir o que quebra, com quantos tiros, e lembrar que todos na sala precisam ver o mesmo estrago, os bots mudam de caminho e pesa no celular.
- Mapa grande de parque de diversões para modos de time: bate-bate com carrinhos como cobertura, barracas formando corredores, carrossel, plataforma da montanha-russa. Sempre original.
