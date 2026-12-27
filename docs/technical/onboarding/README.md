# Guia do Creo

[Iniciar o guia após entrar no Creo](https://www.creo.com.br/feed?guia=feed)

No primeiro acesso ao mural neste navegador, um convite com o primeiro nome da pessoa oferece **Conhecer o Creo** e **Pular guia**. A pessoa pode continuar usando o mural sem escolher uma opção. Contas anteriores à entrega também recebem o convite se não houver progresso salvo.

<p>
  <img src="intro.jpg" width="30%" alt="Convite no mural">
  <img src="pray.jpg" width="30%" alt="Ensaio com botões de oração">
  <img src="write.jpg" width="30%" alt="Prévia dos públicos de um pedido">
</p>

## Percurso

As capturas usam dados fictícios. O guia em execução destaca a interface da própria conta. Os controles externos ao diálogo ficam inativos até sair ou concluir.

| Passo | Tela e elemento real | O que a pessoa aprende |
|---|---|---|
| 1 · [Mural](feed.jpg) | /feed, abas | Alternar as fontes e encontrar intenções públicas quando ainda não há conexões. |
| 2 · [Oração](pray.jpg) | /feed, reações | Experimentar duas orações da própria tradição e acompanhar atualizações de um pedido. A demonstração funciona mesmo sem publicações. |
| 3 · [Intenção](write.jpg) | /feed, entrada do editor | Testar os públicos grupo, público e privado. Entender que moderadores ainda podem identificar o autor anônimo. |
| 4 · [Palavra](verse.jpg) | /feed, versículo | Encontrar a leitura diária na lateral ou no mural e saber como compartilhar uma reflexão. |
| 5 · [Busca](search.jpg) | /feed, campo ou lupa | Pesquisar pessoas e grupos pelo nome. |
| 6 · [Amizades](friends.jpg) | /friends, diretório ou estado vazio | Acompanhar amizades, sugestões e pedidos. |
| 7 · [Grupos](groups.jpg) | /groups, cabeçalho e criação | Localizar grupos, acompanhar avisos e configurar a entrada de participantes. |
| 8 · [Notificações](alerts.jpg) | /notifications, filtros | Filtrar atividades e marcar notificações como lidas. |
| 9 · [Perfil](profile.jpg) | /profile, navegação do perfil | Encontrar atividade, edição, tradição, idioma e acesso à conta. |
| 10 · [Escolha final](finish.jpg) | /feed | Abrir o editor real, explorar a aba pública ou concluir no mural. Abrir o editor não publica o pedido. |

Exemplos no desktop · [Oração](desktop-pray.jpg) · [Versículo](desktop-verse.jpg) · [Conclusão](desktop-finish.jpg)

## Retomada e privacidade

- **Voltar** e **Avançar** percorrem o guia. **Pausar** ou Escape voltam ao mural e deixam **Continuar guia** no último passo. Após pular ou concluir, **Guia do Creo** no topo do mural reinicia a experiência.
- O parâmetro `guia` contém somente o identificador do passo. Ele só ativa um passo válido na rota correspondente e permite recarregar a página. A autenticação continua obrigatória.
- A chave `creo:guide:v1:<id da conta>` no localStorage guarda o identificador do passo ou os estados `skipped` e `done`. Sem armazenamento, o guia usa memória durante a sessão da página. Não há sincronização entre dispositivos. Limpar os dados do site remove o progresso local.
- Os exercícios usam os componentes PrayerButton e AudienceButtons com estado isolado. Contagens e seleção de público são descartadas ao mudar de passo. A prévia começa em Privado. Ela não altera o padrão do editor nem envia reações, convites, avisos ou publicações. As telas fazem suas consultas habituais de leitura.

## Implementação e acessibilidade

Em frontend/src, components/guided-tour.tsx define a sequência, a entrada pelo mural, os exercícios e a navegação. O componente é montado em components/page-shell.tsx. pages/feed-page.tsx exibe o convite. components/publish-dialog.tsx compartilha o seletor de público. components/guided-tour.css ajusta ilustração, painel, indicador de progresso e destaque. Os textos estão em locales/pt-BR.json, en.json e es.json.

O diálogo nativo mantém o foco na etapa e oferece Escape. A área de texto pode rolar independentemente dos controles. O destaque acompanha mudanças de tamanho e conteúdo. Na ausência do elemento, por exemplo sem versículo, o guia mantém a explicação centralizada. Em telas muito baixas, prioriza o painel. A animação de entrada respeita a preferência por movimento reduzido.

## Validação

Executar a partir de frontend. O teste opcional precisa do pacote Playwright resolvível pelo Node e dos navegadores Chromium e WebKit instalados. O servidor local deve estar isolado de produção.

```sh
VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= VITE_API_BASE_URL=/api/v1 npm run dev -- --host 127.0.0.1
```

Em outro terminal, ajustar a porta se necessário.

```sh
GUIDE_URL=http://127.0.0.1:5173 node scripts/check-guide.cjs
npm run build
git diff --check
```

O teste intercepta a API local com dados fictícios, bloqueia recursos externos e falha em caso de escritas. GUIDE_SHOTS=1 grava capturas em /tmp. As quatro jornadas passaram antes do envio.

| Navegador | Dimensões | Cenário |
|---|---|---|
| Chromium | 375 × 812 | Português, oração católica e conclusão simples |
| Chromium | 1366 × 860 | Português, abertura do mural público |
| WebKit | 320 × 568 | Espanhol, tradição evangélica, mural e versículo ausentes, movimento reduzido, abertura do editor |
| WebKit | 1024 × 768 | Inglês e conclusão simples |

A verificação cobre dispensa e reabertura, Escape, retomada após recarregar, retorno à etapa anterior, interação nos exercícios, posição do painel, ausência de sobreposição com o destaque e persistência da conclusão. Não cobre leitores de tela ou dispositivos físicos. A entrega não muda o banco ou o backend. Para desfazer, reverta o commit do guia e publique novamente.
