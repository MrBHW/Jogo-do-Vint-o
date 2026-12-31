# Show do Vintão

Os códigos e as respostas ficam nesta pasta. Não passe o endereço do repositório para os jogadores.

Render: Web Service, Build Command `npm install`, Start Command `npm start`, plano Free.
Para atualizar: envie todos os arquivos desta pasta para a raiz do repositório. O Render publica sozinho.

- `jogadores.js`: nomes, códigos, temas e cores
- `perguntas.js`: as 240 perguntas, 30 por tema, com o nível na frente de cada uma (a primeira opção é sempre a certa; o jogo embaralha). No fim, em `impostor`, as 12 perguntas difíceis da votação dos impostores: o jogo sorteia uma, e a última frase é a explicação que aparece no resultado
  Em `final`, as 8 da grande final, do mesmo jeito
- `motor.js`: regras, tempos e pontos; a lista `MALUCAS` diz em que nível cai cada Rodada Maluca
- `arbitro.js`: juiz da corrida do nível 22: junta as posições, confere os chutes e as armadilhas e decide quem pegou a moeda
- `server.js`: conexão online
- `public/`: o que vai para o navegador
  - `index.html`: moldura no computador; `jogo.html`: o jogo
  - `estilo.css`: a aparência de todas as telas
  - `cenas.js`: o cenário animado de cada tema
  - `som.js`: música e efeitos, cada um com o seu volume no painel do botão Som
  - `maluca.js`: o aviso da Rodada Maluca do 3X (nível 8)
  - `duplas.js`: a Rodada Maluca em duplas (nível 14), do sorteio à revelação
  - `corrida.js`: a corrida da moeda (nível 22); `pista.js`: mapa e física (o servidor usa o mesmo arquivo); `armadilhas.js`: as armadilhas da subida; `cenario.js`: o cenário em pixels
  - `impostor.js`: a votação dos impostores (nível 27): explicação, cartas secretas, votação e resultado
  - `decisao.js`: a grande final (nível 30)
  - `podio.js`: o pódio depois do nível 30, com um botão do Roger para cada lugar. No começo do arquivo está o segundo da música em que cada campeão aparece
    As músicas são `som/vitoria-<nome>.mp3`. Para trocar a de alguém, basta pôr o arquivo novo com o mesmo nome e, se for o caso, mudar o segundo
  - `abertura.js`: abertura com a logo (`personagem/logo.webp`) e o som `som/abertura.mp3`
  - `guia.js`: livro de regras; `partida.js`, `placar.js`, `painel.js`: telas da partida
  - `fotos/`: foto de cada jogador, quadrada, com o `id` de `jogadores.js` no nome (`hora.webp`)
  - `personagem/`, `corrida/`, `som/`, `fonts/`: imagens, sons e letra
