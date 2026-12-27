> Versão histórica de 0e7c3a5. Consulte o [redesenho atual](../social/README.md).

# Creo · Aurora

Revisão visual de 27 de dezembro de 2026. O nascer do sol aparece na marca e na primeira visita. Dentro do Creo, as ilustrações ficam nos cabeçalhos e nas capas para preservar o espaço de leitura das orações. As capturas abaixo usam dados fictícios.

![Abertura](inicio.jpg)
![Mural](mural.jpg)

| [Início no celular](celular.jpg) | [Perfil](perfil.jpg) | [Grupo](grupo.jpg) | [Compartilhar](versiculo.jpg) |
|---|---|---|---|
| ![Início](celular.jpg) | ![Perfil](perfil.jpg) | ![Configurações](grupo.jpg) | ![Versículo](versiculo.jpg) |

## Identidade e implementação

- A marca em arco reúne cruz, raios e colinas. Os SVGs de ícone e favicon ficam em `frontend/public`. O cartão de compartilhamento de 1200 × 630 foi gerado com Chromium a partir de `frontend/scripts/og-image.html`.
- Quatro ilustrações originais geradas com ImageGen e codificadas em WebP com cwebp. A capela de `aurora.webp` acompanha o acesso e os perfis. A pomba de `paz.webp`, a oliveira de `caminho.webp` e o barco de `lago.webp` identificam áreas internas via `data-art`. As capas personalizadas de grupos têm precedência. As artes são decorativas e as informações permanecem em texto.
- Fraunces para títulos e citações, DM Sans para interface e leitura. As fontes variáveis são servidas pelo próprio site via Fontsource. Cor de fundo #FCF9F6, texto #352339, ação #572C57, destaque #AA4425. Os tokens ficam em `frontend/src/index.css`. As composições e os estados dos componentes ficam em `frontend/src/aurora.css`, carregado depois da base.
- O brilho na abertura varia em seis segundos. Botões, abas e reações respondem à interação. As transições de rota, abertura de diálogos e demonstração usam Motion. Verificar a preferência de movimento reduzido tanto em CSS como em MotionConfig.
- Até 900 px, a barra superior fixa durante a rolagem reúne busca, criação e notificações. O botão de criação saiu da área de leitura. A navegação inferior preserva a área segura. Cada página tem seu próprio elemento main dentro do contêiner animado. Até 640 px, perfil e grupos distribuem abas em duas colunas.

## Cobertura das telas

| Rotas | Mudanças |
|---|---|
| / | Abertura panorâmica, nova hierarquia das ações, faixa informativa, demonstração reposicionada, cartões, seções interativas, perguntas e convite final. |
| /auth e /auth/reset | Fundo ilustrado, campos, hierarquia de títulos e ações compartilhados com os diálogos de entrada, cadastro e recuperação. |
| /feed | Cabeçalho compacto, abas de escopo, versículo do dia, criação de intenção, cartões, categorias e reações. |
| /requests/:id e /verses/:id | Leitura em coluna, reações separadas, destaque de oração atendida e citação ilustrada. |
| /friends e /notifications | Cabeçalhos próprios, cartões de pessoas, solicitações, listas e destaque de itens não lidos. |
| /groups e /groups/new | Lista, criação, opções de ingresso e formulários. |
| /groups/:id | Capa automática, mural, membros, solicitações e configurações. |
| /groups/:id/announcements/new e /groups/:id/announcements/:aid/edit | Cabeçalho, formulário, campos de data e hora empilhados no celular e prévia em telas largas. |
| /profile e /u/:username | Capas, identidade, estatísticas, atividade, edição, preferências, conta e ações de amizade. |
| /moderation | Cabeçalho e fila com os mesmos cartões e ações do restante da rede. |

As subtelas usam os componentes compartilhados de botões, campos, confirmação, busca, notificações, nova intenção e compartilhamento de versículo. A abertura e o mural receberam textos em português, inglês e espanhol. Nenhuma alteração de banco de dados, autenticação, permissões, privacidade ou API.

## Verificação e publicação

1. Rodar `npm run build` em frontend, `go build ./...` e `go test ./...` em backend. As compilações passaram. Os pacotes Go não tinham testes.
2. Para revisar com dados fictícios, iniciar o Vite com as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY vazias e VITE_API_BASE_URL=/api/v1. Em um contexto isolado do Playwright, interceptar todas as chamadas de API, fornecer perfil fictício e listas simuladas e definir accessToken fictício apenas nesse contexto local.
3. Foram abertas as 16 rotas no Chromium em 320, 375, 768 e 1366 px. Foram exercitados abas do mural, perfil e administração de grupo, sino, abertura dos dois compositores, FAQ e cadastro. Conferir largura do documento, legibilidade dos cabeçalhos e acesso aos controles. A largura de 768 px usou movimento reduzido. A abertura também foi conferida em 1024 px. Os testes não cobrem envios reais, todas as combinações de permissões nem Safari em aparelho físico.
4. A publicação segue a integração da branch main com a Vercel. No domínio www.creo.com.br, conferir o tema #FCF9F6, o carregamento de aurora.webp e das fontes, a abertura do painel de entrada e o estado do deploy. Em caso de regressão, restaurar o deploy anterior na Vercel e reverter o commit de interface via Git. A base anterior foi ad43a42.
