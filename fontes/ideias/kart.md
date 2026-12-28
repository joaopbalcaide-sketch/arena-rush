# Corrida (kart.html)

## Como está
- Até 10 na corrida, entre pessoas e bots (Fácil, Normal e Difícil, números em `NIV`). Corrida avulsa ou campeonato com 3 ou mais rodadas e escolha dos mapas.
- Tela de montar a corrida: um cartão com foto por pista (`pistas/0.jpg` a `8.jpg`, tiradas do próprio jogo; refazer se a pista mudar muito) e o resto dentro de Opções. No campeonato, a ordem dos toques é a ordem das rodadas.
- Pontos: 10 para o 1º, 9 para o 2º, até 1 para o 10º. Pódio no fim.
- 10 pilotos: Braga, Sombra, Dez, Foguete, Maré, Gelinho, Dona Zilda, Ventania, Purpurina e Graxa.
- 9 pistas, em `TEMA`: Praia, Cidade à noite, Fábrica maluca, Serra nevada, Selva perdida, Vulcão, Cânion dourado, Fundo do mar e Estação espacial. Todas com pulo, atalho e um perigo próprio.
- 11 itens: turbo, coco, escudo, bola, gaivota, óleo, falcão, caixa falsa, tinta, ímã e choque. Dá para guardar um segundo.
- Pulinho para entrar no drift; quanto mais tempo, maior o turbo. DRIFT no ar faz manobra.
- Largada turbo, vácuo, aviso de ataque, ajuda de direção, recordes e fantasma (só sem bots).
- Carro bate em carro (`encontrao`): contorno do tamanho da lataria, igual para todos, com empurrão, troca de velocidade, faísca e som.
- Atalhos: saem e voltam deitados, a uns 20 graus da pista, só com curva aberta (raio de 21 m ou mais). Em `TEMA.at`, `n` diz onde sai e volta e `g` é arco, reta, arco. A rampa só começa depois que o atalho se separa da pista.
- Moedas: a cada 10, um turbo na hora, com aviso na tela, e a conta recomeça.
- Nas salas, cada aparelho calcula o próprio kart e quem criou cuida dos bots e do placar.
- Visual realista: carros esportivos, neve e rua molhada com reflexo, neon com brilho, serras, céu e chuva. Opção Visual em Ajustes: Auto, Bonito ou Leve; computador fraco desce sozinho.
- Chão, asfalto, pedra e nuvens de foto real (Poly Haven, CC0), em `fotos/c/`; a foto dá o detalhe e o `TEMA` dá a cor. O céu também reflete na lataria.
- Carros com marca inventada (`MARCA_`): escudo no capô e nome cromado atrás. Nunca copiar modelo ou logo real.
- Robô parado na borda desiste do atalho e, se continuar parado 3 segundos, volta para a pista.
- Novato simulado chega em 4º ou 5º no Normal e em 2º no Fácil.

## Falta
- Testar em celulares de verdade: peso, direção e salas.

## Próximo passo do realismo
- Feito: árvores, folhagens, pedras e asteroides com foto real (`modelos/plantas.webp`, `pedras.jpg`, `corrida.bin`). Se não carregar, vale o desenho antigo.
- Feito: casas da Praia, chalés da Serra, vila e ponte do Cânion e ruínas da Selva com reboco, tábua e telha de foto (`Casa`, `modelos/casas.jpg`).
- Barracas, cactos, cogumelos, arquibancada e enfeites ainda têm cara de desenho.
- Luz calculada antes, para sombras suaves no telefone.

## Ideias vindas de outros projetos abertos (dezembro de 2026)
Só a ideia; nada de código, nome ou pista de fora. Em ordem de proveito para o esforço.
1. Medir se quem faz drift dá a volta mais rápido, e em quais curvas. Se só uma curva compensa, ajustar as outras.
2. FEITO: ligar um drift no outro. Entrando em outro drift em até 0,9 s, parte da carga continua (`k.em`, `k.et`). O carro também inclina no drift.
3. Turbo no tempo certo: tocar de novo num ponto da barra dá um pouco mais.
4. Pulo grande com câmera lenta muito curta, câmera abrindo e sombra marcando onde vai cair.
5. Depois da chegada, melhores momentos da corrida em 3 ou 4 cenas curtas, que dá para pular.
6. Dirigir inclinando o celular, como opção.
7. Correr a pista ao contrário, com recorde separado (dobra as pistas quase de graça).
8. Modo contra o relógio aberto no menu, com o fantasma.
9. Ajuda aos bots em duas partes: uma para não deixar a pessoa sozinha, outra para o pelotão não se espalhar.
10. Carro mergulha ao frear e senta ao acelerar, só no visual.
11. Aves, bandeiras e público mexendo, sem peso.
12. Mostrar a subida e a descida da pista em um desenho pequeno, só nas pistas de serra.

## Ideias que sobraram
1. Segurar o item atrás do kart como defesa.
2. Modo batalha em arena com os itens.
3. Curvas mais longas na Selva, para o drift valer a pena.
4. Vulcão é longo para novato (3 min 30 s). O combinado é sempre 3 voltas; só pensar.
5. Sugerir virar o celular quando está em pé.
6. Carinhas entre amigos durante a corrida.
7. Objetos leves que voam na batida (cones, placas), só enfeite.
8. Clima por corrida: fim de tarde, noite, chuva ou neve na mesma pista.
9. Replay curto da chegada.
10. Cores de carro como prêmio por vitória, só visual.
