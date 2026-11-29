# DRIM'S DRAGON DRAW

Aplicativo de sorteio de dragões para Windows, em português e com visual dark fantasy.

## Instalador

Baixe `Drims-Dragon-Draw-Setup-1.0.0.exe` na página de Releases deste repositório. Execute o instalador e siga as instruções. Ele cria atalhos no menu Iniciar e na área de trabalho. O app mantém os sorteios e a galeria no computador.

O aplicativo procura atualizações ao iniciar. Quando uma nova versão for publicada em Releases, ele baixa a atualização e pergunta se você quer reiniciar para aplicá-la. Não é necessário configurar OBS.

## Recursos

- Painel privado do apresentador e tela do público separada.
- Participantes, prêmio atual, galeria local de dragões com imagem/vídeo.
- Roleta com pausa dramática e revelação animada do dragão e vencedor.
- Layout adaptável para computador e celular.

## Desenvolver e gerar instalador

Requer Node.js 22 ou mais recente.

```bash
npm install
npm run build:win
```

O instalador x64 fica em `dist/`. O workflow `.github/workflows/release-windows.yml` publica instalador e metadados de atualização quando uma tag `v*` é enviada ao GitHub. Atualize a versão em `package.json` antes de criar a próxima tag.

O instalador atual não tem assinatura digital; o Windows pode mostrar uma notificação do SmartScreen.
