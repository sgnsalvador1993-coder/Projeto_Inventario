# Inventário

Aplicação web responsiva para cadastrar produtos e acompanhar entradas, saídas e níveis de estoque.

## Como abrir e testar

1. Clique duas vezes em `Instalar Inventário.lnk` ou `Instalar Inventário.bat` nesta pasta. O lançador inicia um servidor local e abre `http://localhost:41733/` no navegador padrão; mantenha aberta a janela PowerShell minimizada enquanto usa o app. Feche-a para encerrar o servidor.
2. Clique em **Instalar app** na página ou use a opção de instalação do menu do navegador para adicionar o PWA à Área de Trabalho/tela inicial. No Safari do iPhone/iPad, use **Compartilhar > Adicionar à Tela de Início**.
3. Para apenas abrir o aplicativo, use o atalho **Inventário** da Área de Trabalho ou `Abrir Inventário.bat`.
4. Para criar um atalho no Windows de outro computador, copie a pasta e clique com o botão direito em `Instalar Inventário.bat`; escolha **Enviar para > Área de trabalho (criar atalho)**.
5. No computador, teste a visualização de celular pelo modo responsivo do navegador (no Chrome/Edge: pressione `F12` e depois `Ctrl+Shift+M`).
6. Para acessar de celulares e outros dispositivos, publique os arquivos em uma hospedagem HTTPS e abra o endereço no navegador do dispositivo. O servidor local fica restrito a este computador.

O PWA funciona offline depois de instalado e carregado ao menos uma vez. Os dados continuam no armazenamento local de cada navegador, sem sincronização. Para compartilhá-los entre dispositivos, será necessário banco de dados e hospedagem. O atalho da Área de Trabalho usa `inventario-cosmeticos.ico`; `cosmeticos-icon.svg` também aparece como ícone da aba.

## Publicar no GitHub Pages

O workflow `.github/workflows/deploy-pages.yml` publica automaticamente o PWA no GitHub Pages quando há uma alteração na branch `main`. Ele envia somente os arquivos estáticos do aplicativo, sem os atalhos e scripts locais do Windows.

Depois de criar o repositório no GitHub, habilite **Settings > Pages > Build and deployment > Source: GitHub Actions**. Envie os arquivos do aplicativo e o workflow para a branch `main`; acompanhe a execução em **Actions**. Quando terminar, o endereço HTTPS estará em **Settings > Pages** e também nos detalhes do workflow.

No celular, abra esse endereço no navegador e use **Instalar app** ou **Adicionar à Tela de Início**. O atalho local e o endereço `localhost` servem apenas no computador que os iniciou.

A versão hospedada ainda mantém os dados em cada navegador separadamente; para sincronizar o estoque entre aparelhos será necessário adicionar banco de dados e uma API.

## Instalar o APK no Android

No Android, [baixe o APK](https://sgnsalvador1993-coder.github.io/Projeto_Inventario/Inventario.apk) ou transfira `Inventario.apk` por cabo/nuvem. Abra o arquivo no app **Arquivos/Downloads** e confirme a instalação. Se o Android pedir, permita temporariamente a instalação de apps desconhecidos para o app usado para abrir o APK. Depois, abra **Inventário** na lista de aplicativos.

O Android pode exigir conexão para carregar o inventário hospedado. Os produtos e movimentações continuam salvos somente neste aparelho e navegador/app; exporte cópias JSON periodicamente. Este instalador não foi testado em um aparelho Android físico.

Em telas estreitas, toque em **☰** para abrir a navegação lateral; os nomes das seções e das ações de cópia continuam visíveis.

### Roteiro de teste

1. Clique em **Carregar exemplos** para ver produtos, resumo de estoque e itens com estoque baixo.
2. Registre uma **entrada** e confira se a quantidade e o histórico foram atualizados.
3. Registre uma **saída**; tente retirar mais unidades do que existem para confirmar que o sistema impede estoque negativo.
4. Use **Remover** em um produto e confirme a exclusão; o saldo sai do catálogo, mas as movimentações antigas permanecem no histórico.
5. Teste a busca e o filtro por categoria. Em uma tela estreita ou no celular, confira a adaptação da página e deslize a tabela horizontalmente quando necessário.
6. Clique em **Exportar dados** e guarde o arquivo JSON de cópia. Para restaurá-lo, use **Importar cópia**; essa ação substitui os dados atuais.
7. Ao terminar os testes, use **Limpar dados**. A confirmação apaga os dados salvos neste navegador.
8. Cadastre os produtos reais, incluindo foto, quantidade inicial, valor unitário padrão e limite de alerta. A foto é reduzida antes de ser salva neste dispositivo; a quantidade inicial maior que zero também aparece no histórico como estoque inicial.
9. Em cada entrada ou saída, confira a quantidade e informe o valor unitário da movimentação. O total é calculado automaticamente; o valor padrão vem do cadastro do produto, mas pode ser alterado sem mudar o histórico de outras movimentações.

## Limitações importantes

Esta primeira versão guarda produtos, fotos e movimentações somente no armazenamento local do navegador usado para abrir a aplicação. Não há servidor, login, sincronização entre celulares/computadores ou acesso compartilhado; limpar os dados do navegador pode apagá-los. Exporte cópias JSON periodicamente; as fotos também são incluídas nas cópias. Os valores unitários são opcionais e podem ser preenchidos depois. As quantidades são contadas em unidades inteiras nesta versão. Para começar o inventário real, limpe os exemplos e cadastre os produtos no dispositivo e navegador que usará no dia a dia.

Para uso compartilhado e confiável no dia a dia, será necessário adicionar banco de dados e hospedagem. Até lá, use sempre o mesmo dispositivo e navegador para operar o inventário e mantenha cópias de segurança fora do computador.
