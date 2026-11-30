# DRIM'S DRAGON DRAW

Aplicativo de sorteio de dragões para Windows, em português e com visual dark fantasy.

## Instalador

Baixe o instalador mais recente na [página de Releases](https://github.com/MaxtSans/drims-dragon-draw/releases/latest). Execute o instalador e siga as instruções. Ele cria atalhos no menu Iniciar e na área de trabalho. O app mantém os sorteios, a galeria e o cenário escolhido no computador.

O aplicativo procura atualizações ao iniciar. Quando uma nova versão for publicada em Releases, ele baixa a atualização e pergunta se você quer reiniciar para aplicá-la. Não é necessário configurar OBS.

Na mesma página de Releases também será anexado o APK para instalação direta em celulares Android. O APK da versão de desenvolvimento pode ser instalado fora da Play Store; ao atualizar, instale a nova versão por cima da anterior.

## Recursos

- Painel privado do apresentador e tela do público separada.
- Participantes, prêmio atual, galeria local de dragões com imagem/vídeo.
- Dez rituais de revelação: roleta, ovo ancestral, portal, profecia, Laço das Estrelas, Máquina da Fortuna, Corrida dos Dragões, Cofre do Tesouro, Constelação do Destino e Desafio da Arena.
- Temas rúnico, sentimental e natalino, além de imagem de fundo personalizada do seu jogo.
- Saída independente em 16:9 ou 9:16, com prévia do dragão escolhido no painel.
- Formatos de saída em tela cheia, 16:9, 9:16, 1:1, 4:5 e 4:3; fundos em imagem ou vídeo.
- Temas rúnico, Dia dos Namorados, Natal, Halloween, Primavera e Ano Novo, com efeitos de neve, corações, pétalas, runas e festa.
- Favoritos locais de visual, playlists e ajustes de duração, movimento reduzido e níveis de áudio.
- Importe arquivos ou pastas completas de músicas, efeitos, cenários e imagens/vídeos de dragões.
- Playlist de música em sequência ou embaralhada e listas de efeitos aleatórios para início, ritual, ovo e vencedor.
- Efeitos sonoros separados para o Cofre, a Constelação e a Arena.
- Efeitos do público configuráveis para cascata, explosão a partir do centro ou movimento aleatório; escolha batidas, fluxo suave ou mistura de cores.
- Botões recolhíveis na tela do público para iniciar, revelar, pausar, retomar, avançar ao impacto final e reiniciar sem expor a lista privada de participantes.
- Ensaios sem registro, sequência de suspense em etapas e duração ajustável de 2 a 15 segundos.
- Atalhos configuráveis para iniciar, revelar, pausar, reiniciar e adicionar participante; modo de ensaio sem registrar resultado.
- Layout adaptável para computador e celular.

## Desenvolver e gerar instalador

Requer Node.js 22 ou mais recente. Para gerar o APK localmente, instale Android Studio e Android SDK (API 24 ou superior).

```bash
npm install
npm run build:win
npm run build:apk
```

O instalador x64 e o APK ficam em `dist/`. O workflow `.github/workflows/release-windows.yml` publica os dois instaladores e os metadados de atualização quando uma tag `v*` é enviada ao GitHub. Atualize a versão em `package.json` antes de criar a próxima tag.

O instalador atual não tem assinatura digital; o Windows pode mostrar uma notificação do SmartScreen.
