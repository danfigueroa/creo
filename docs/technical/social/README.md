# Creo · Redesenho da rede social

27 de dezembro de 2026 · [Versão anterior para comparação](../aurora/README.md)

![Início em tela larga](inicio.jpg)

## Direção e referências

A tela anterior de nova intenção exigia rolar por blocos de explicações, seis cartões com emojis e três cartões de visibilidade antes de chegar à publicação. O novo editor começa com a identidade de quem escreve, coloca o pedido em primeiro plano e mantém o público e a ação de publicar à vista. O mural segue a mesma prioridade de leitura.

A seleção das skills considerou instalações em skills.sh e estrelas dos repositórios. Estrelas dizem respeito ao projeto inteiro. As skills foram consultadas temporariamente, sem dependências de execução.

- [Frontend Design, Anthropic](https://skills.sh/anthropics/skills/frontend-design) orientou hierarquia, direção artística e movimento. A pomba com ramo, a capela, o sol e as paisagens são desenhos vetoriais. Branco, tinta escura, azul cobalto e amarelo em áreas sólidas. DM Sans organiza a interface e Fraunces destaca a leitura bíblica.
- [UI UX Pro Max](https://skills.sh/nextlevelbuilder/ui-ux-pro-max-skill/ui-ux-pro-max) ajudou a avaliar contraste, ação principal, estados de formulário React, foco e teclado. A consulta de rede social minimalista sugeriu blocos de cor. A aplicação concentra a cor em ações, seleções e ilustrações.
- [Web Design Guidelines, Vercel](https://skills.sh/vercel-labs/agent-skills/web-design-guidelines) guiou a revisão de controles com ícones, rótulos, navegação, feedback e movimento reduzido. O atalho Ctrl ou Cmd + K abre a busca fora de diálogos.

## Mapa de telas

As capturas usam dados fictícios. A coluna de imagens mostra exemplos no celular. Há também arquivos de 1366 px nesta pasta.

| Rota ou interação | Organização e comportamento | Captura |
|---|---|---|
| / | Ilustração animada, ações de acesso, demonstração interativa, tradição e dúvidas | [Início](inicio.jpg) |
| Acesso na página inicial | Painel central em tela larga e painel inferior no celular. Cadastro com campos agrupados | [Cadastro](flight-375auth.jpg) |
| /auth e /auth/reset | Acesso e recuperação com área de leitura e controle para revelar a senha | [Acesso](flight-375-auth.jpg) · [Recuperação](flight-375-auth-reset.jpg) |
| /feed | Navegação lateral, coluna de publicações, versículo e amigos no desktop. Barra inferior no celular e reações compactas por tradição | [Celular](flight-375-feed.jpg) · [Desktop](flight-1366-feed.jpg) |
| Nova intenção e compartilhar versículo | Editor, anonimato quando aplicável, escolha de público e grupos condicionais. Rodapé com orientação e ação | [Intenção](flight-375compose.jpg) · [Versículo](flight-375verse.jpg) |
| /requests/:id e /verses/:id | Leitura do conteúdo, ações de oração, histórico do pedido e opções do autor recolhíveis | [Pedido](flight-375-requests-p.jpg) · [Versículo](flight-375-verses-v.jpg) |
| /friends | Diretório e sugestões com filtros | [Amigos](flight-375-friends.jpg) |
| /groups e /groups/new | Busca e grade de capas. Criação com prévia do grupo | [Grupos](flight-375-groups.jpg) · [Criação](flight-1366-groups-new.jpg) |
| /groups/:id | Capa, mural, participantes, funções e gestão do grupo | [Gestão](flight-375groupsg3.jpg) |
| /groups/:id/announcements/new e /groups/:id/announcements/:aid/edit | Edição e prévia lado a lado no desktop ou alternadas no celular | [Aviso](flight-1366-groups-g-announcements-new.jpg) |
| /notifications | Acesso pelo sino e filtro por leitura na lista | [Notificações](flight-375-notifications.jpg) |
| /moderation | Fila filtrável por grupo | [Moderação](flight-375-moderation.jpg) |
| /profile e /u/:username | Identidade e atividades separadas. Configurações no próprio perfil e ações sociais no perfil público | [Pessoal](flight-1366-profile.jpg) · [Público](flight-375-u-maria.jpg) |

## Implementação

Em frontend/src, index.css fornece as variáveis, social.css organiza as telas e publish.css define os editores. Em components, flight.tsx anima asas e ramo, landscape.tsx gera capas estáveis por nome e symbol.tsx desenha categorias, tradições, públicos e reações. A preferência de movimento reduzido desativa animações decorativas. Ícone do aplicativo, favicon, imagem de compartilhamento e textos em português, inglês e espanhol acompanham a revisão.

O componente publish-dialog.tsx usa dialog nativo. O título recebe foco, Escape fecha e o foco volta ao acionador. Fechar a intenção mantém o rascunho enquanto o componente está montado. Publicar com sucesso limpa os campos. A área de rolagem termina antes do rodapé. A troca para privado exclui os grupos do envio. A API, as regras de acesso e o banco permanecem inalterados.

## Verificação e publicação

1. Em frontend, executar npm run build. Conferir também git diff --check antes de publicar.
2. Abrir as 16 rotas no Chromium a 320, 375, 768, 960 e 1366 px. Conferir largura, navegação, abas, sino, acesso, senha, dúvidas e editores. Verificar movimento reduzido a 768 px.
3. Com API simulada em Chromium e WebKit, abrir uma intenção com 12 grupos em tela baixa. Conferir foco de erro, primeiro grupo clicável, anonimato, Escape, rascunho, limpeza e corpo da solicitação privada sem grupos. Conferir sugestões, filtro de não lidas e prévia de aviso. O teste inicial detectou que o rodapé interceptava o toque. A repetição passou após corrigir a área rolável.
4. Na página pública, conferir carregamento de DM Sans, movimento da pomba, largura e abertura do login a 320, 375, 768, 1024 e 1366 px. A simulação autenticada local não cobre envio de e-mail, captcha real, permissões de produção ou VoiceOver.
5. O envio para main aciona CI e Vercel. Conferir o domínio www.creo.com.br após o deploy. Para reverter esta entrega, restaurar o deploy de 0e7c3a5 ou reverter o commit de interface no Git. Não há migração.

## Revisão de interações e notificações

- No mural, o indicador da aba ativa ficava 1 px abaixo da caixa rolável. O traço agora fica dentro do botão, com foco de teclado interno. A rolagem horizontal segue disponível quando o conteúdo precisa dela.
- [Reação de oração](oracao.jpg) · PrayerButton é compartilhado pelo mural, pelos grupos e pelos detalhes de pedido e versículo. Cada toque inicia uma animação local de 1,04 s. A medalha usa o símbolo e a cor da oração, acompanhada de halo, doze partículas e pulso do contador. Atualizações da lista não repetem o efeito. A preferência por movimento reduzido suprime a animação. O efeito responde ao toque e não confirma a gravação no servidor.
- [Central no celular](flight-375-notifications.jpg) e [no desktop](flight-1366-notifications.jpg) · Ilustração de envelope com selo de estado, filtros de todas, não lidas, orações, amigos e grupos, ações de leitura individual e coletiva. Os filtros por tipo operam sobre os 50 itens recentes da consulta. Pedidos de amizade pendentes mantêm sua seção de decisão. Os distintivos também aparecem no painel do sino. Textos em português, inglês e espanhol.
- Validação com API simulada no Chromium (375, 768 com movimento reduzido e 1366 px) e no WebKit (320 e 1366 px). Conferir altura útil e rolável das abas, acionar o primeiro, o segundo e o último botão do post, medir a largura da página a cada quadro e verificar a remoção dos efeitos. Abrir os detalhes de pedido e versículo. Em notificações, marcar um item, alternar os filtros, marcar todas e conferir o estado vazio.

## Ícones e prévia de compartilhamento

O HTML inicial inclui título, descrição, Open Graph e Twitter Card. A [imagem de compartilhamento](../../../frontend/public/creo-social-v2.png) mede 1200 × 630 px e reserva o quadrado central para símbolo, nome e mensagem. A prévia é institucional para todo o site e não inclui dados dos pedidos. O arquivo og.png continua disponível no endereço anterior.

A fonte dos ícones é frontend/public/creo-app-icon.svg. Os arquivos disponíveis são favicon.svg, favicon-32.png, favicon.ico (16, 32 e 48 px) e apple-touch-icon.png (180 px). Em frontend, com Vite local e Playwright Chromium disponíveis, executar `node scripts/render-brand.cjs`. O script usa http://127.0.0.1:5173 por padrão e permite outra porta em BRAND_URL. A composição está em scripts/og-image.html. Ao trocar a arte, atualizar a versão do arquivo social no script e no HTML e o parâmetro de versão dos ícones.

Após publicar, verificar o HTML inicial sem JavaScript, o status HTTP, o tipo de conteúdo e os bytes das imagens servidas pelo domínio. Um cliente externo pode manter a prévia anterior em cache ou apresentar apenas o link.
