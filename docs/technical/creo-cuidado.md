# Creo — acompanhamento de oração

Plano aprovado em 27/12/2026. Base de comparação 0516d0e. Ordem A a G da ficha de decisão. Cada etapa termina com registro neste arquivo, verificação, commit e push. A aprovação de protótipos não libera distribuição em produção. Não enviar dados de oração a serviços de análise.

## Etapas e subetapas

- [x] A. Meus pedidos — A1 consulta exclusiva do autor, A2 paginação e abas por atendimento, A3 verificar transições e isolamento.
- [x] B. Público — B1 alinhar guia e editor, B2 revisar criação e edição, B3 conferir idiomas e mudanças de alcance.
- [ ] C (C1 e C2 entregues, C3 com comunidades pendente). Acolhimento — C1 definir referência de 24 h, C2 prototipar sugestões com dados fictícios, C3 medir com grupos voluntários antes de liberar piloto.
- [ ] D (protótipo e testes simulados entregues, compreensão humana pendente). Amigos escolhidos — D1 prototipar seleção e revisão, D2 testar revogação e compreensão sem distribuir pedidos reais.
- [x] E. Convites — E1 emissão e revogação, E2 resgate sob aprovação, E3 verificar expiração, reutilização e remoção.
- [ ] F (código e testes entregues, designação da equipe pendente). Denúncias — F1 definir triagem e responsabilidades, F2 recebimento e análise, F3 verificar privacidade e conflitos de interesse antes da expansão.
- [x] G. Para orar — G1 prototipar lista privada, G2 simular atualizações e perda de acesso, G3 testar sem lembretes externos e registrar validação humana pendente.

## Validação com pessoas

Recrutar com consentimento duas comunidades (católica e evangélica), cinco participantes de cada e duas pessoas sem grupo. Observar tarefas fictícias sem coletar o conteúdo de orações reais. Comparar duas semanas de referência e duas de piloto apenas após aprovação da liberação. Registrar contagens, percepção de acolhimento e tempo da liderança. Interromper diante de exposição indevida. Não há participantes ou resultados confirmados neste registro.

## Histórico

- Planejamento — conferidos os fluxos no código, idiomas pt-BR, en e es e a documentação da API. As cópias locais em Word e PDF ficam fora do Git conforme a configuração do projeto.

### A — Recupera pedidos do autor por página e separa atendidos da moderação

GET /me/requests usa a identidade da sessão, 20 itens por página e ordenação por data e ID. As abas usam answered_at e sinalizam a moderação separadamente. OpenAPI e três idiomas atualizados. Go test/build, TypeScript e git diff --check passaram. O teste PGHOST=<socket local> python3 backend/scripts/check-own-requests.py passou em banco temporário com 55 pedidos, outro autor, exclusão, empate de datas, moderação e desfazer. Na primeira execução o empate ordenou o alias textual, corrigido qualificando a coluna. Falta validação humana em contas reais.

### B — Explica o alcance dos pedidos e mantém a moderação dos grupos na edição

Editor geral inicia privado, exceto ao abrir de um grupo. Guia, resumo, FAQ e aviso de anonimato em três idiomas. O mural público permite leitura sem login e a criação pública é direta, corrigindo a premissa do documento inicial. Adição de grupo pede confirmação e remoção do último fica desabilitada. PATCH reutiliza a decisão de moderação da criação. Go test/build, TypeScript, leitura dos JSON e diff passaram. Teste humano pendente em celular e leitor de tela.

### C — Prototipa sugestões de oração sem usar pedidos reais

Abra prototipos/acolhimento.html localmente. Teste passar, registrar, alternar tradição e simular resposta em outro grupo. node docs/technical/prototipos/check.cjs passou com limite de três e exclusões. C3 pendente de participantes. Calcular a proporção de pedidos ativos compartilhados que receberam oração de outra conta em até 24 h desde a primeira visibilidade, contando cada pedido uma vez e separando retiradas precoces. Não inferir a data de visibilidade pela criação de pedidos moderados. Referência proposta de +10 pontos percentuais sem sobrecarga. O protótipo não mede dados reais.

### D — Simula audiência restrita e revogação entre amigos

Abra prototipos/amigos.html. Escolha duas amizades, revise, simule o envio e revogue uma. Recomece e guarde em privado. O teste node docs/technical/prototipos/check.cjs passou para seleção vazia e revogação. Nenhuma permissão de produção mudou. Entrevistas devem confirmar se os participantes preveem corretamente os destinatários e se um grupo já atende à necessidade.

### E — Implementa convites individuais com aprovação de entrada e expiração

Aplicar 000022_group_invites antes do uso. O administrador de um grupo Somente convite abre Solicitações, gera um link e copia na hora. O servidor guarda apenas o hash. O fragmento da URL fica na sessão durante o login. A prévia revela só o nome do grupo. Confirmar consome uma vez e cria solicitação pendente. A aprovação reativa como membro. Reverter com down somente após retirar as rotas, pois apaga o histórico. OpenAPI e três idiomas atualizados. CREO_TEST_SOCKET=<diretório do socket privado> go test -count=1 ./... em backend passou em PostgreSQL descartável, incluindo usuário sem permissão, expiração, revogação, prévia, uso repetido, aprovação e remoção. Go build, TypeScript e diff passaram. Login real por provedor externo pendente.

### Operação de denúncias

1. Aplicar 000023 após 000022. Designar revisores independentes e substitutos, registrar os IDs de usuários ativos em report_reviewers por uma conexão administrativa autorizada. Nunca conceder acesso por papel de grupo. Definir a escala de revisão antes de ativar VITE_CONTENT_REPORTS=true no build. A opção vem desligada.
2. Conferir /moderation diariamente e após alertas da comunidade. Verificar as denúncias na ordem de chegada. Não copiar texto para outros canais. Se houver conflito pessoal, deixar a decisão para outro revisor. Se não houver ninguém independente, nomear substituto antes de continuar. O servidor recusa novos casos sem revisor elegível.
3. Manter ou retirar o conteúdo após leitura. A decisão grava revisor, horário e ação. A retirada do pedido preserva o registro do autor. A retirada de uma atualização deixa o restante do pedido intacto. A lista mostra o texto atual, sem cópia histórica. Alterações exigem nova conferência. Casos que perderam visibilidade podem permanecer pendentes fora da lista e precisam de revisão operacional dos metadados.
4. Para suspender, desativar a interface e retirar as atribuições. O rollback SQL apaga o histórico de decisões e é bloqueado se houver atualizações ocultadas. Preferir desativação sem perda. A equipe ainda precisa definir prazos de retenção e revisão de decisões antes da abertura geral.

### F — Adiciona denúncias de pedidos e atualizações com revisão independente

Interface em três idiomas e OpenAPI. O leitor pode ocultar do mural na aba atual. A API verifica a visibilidade e impede julgamento pelo autor, denunciante e lideranças do grupo envolvido. O teste TestReports passou no banco temporário para conflito, acesso privado, atualização inválida, duplicidade, retirada e versão obsoleta. Go build/test, TypeScript e diff passaram. Operação e ativação pendentes conforme instruções acima.

### G — Prototipa lista pessoal de oração e verifica os três fluxos no navegador

Abra prototipos/lista.html. Guardar não registra oração. É possível silenciar novidades, registrar, remover e simular perda de acesso. Sem armazenamento ou lembretes externos. O teste de navegador identificou conflito entre select do campo e a função de seleção de amigos em D. Após renomear, os três fluxos passaram em Brave a 360 e 1280 px e no teste de lógica com Node. A validação humana de G3 segue pendente.

## Verificação integrada e entrega

| Entrega | Commit | Situação |
|---|---|---|
| Plano | f036fbd | Registrado |
| A | e23e9ff | Consulta e interface |
| B | 4e11fc9 | Audiência e moderação |
| C | 2cc3288 | [Simulação de acolhimento](prototipos/acolhimento.html) |
| D | 162f552 | [Simulação de amigos](prototipos/amigos.html), corrigida em G |
| E | 9cb563c | Código pronto para migração 22 |
| F | 675589e | Código pronto para migração 23 e configuração de equipe |
| G | 5bf44d8 | [Simulação da lista](prototipos/lista.html) |

Os três HTML abrem localmente na pasta que contém cuidado.css. Usam dados fictícios. Os testes de tela da aplicação também interceptam as chamadas e não acessam o Supabase.

### Como repetir

Na raiz do projeto, com Playwright disponível para Node e Chromium instalado (ou CHROMIUM_PATH definido), executar os comandos abaixo. O segundo terminal usa a raiz do projeto.

```sh
node docs/technical/prototipos/check.cjs
node frontend/scripts/check-prototypes.cjs
cd frontend
npm run build
VITE_API_BASE_URL=/mock VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= VITE_CONTENT_REPORTS=true npm run dev -- --host 127.0.0.1 --port 5189 --strictPort
```

```sh
node frontend/scripts/check-care.cjs
```

Resultado em 27/12/2026 — protótipos a 360 e 1280 px e aplicação a 1280 px passaram em Brave. Verificados paginação, troca para Atendidos, resumo privado e público, criação e confirmação de convite e envio de denúncia. O build do frontend passou com aviso de base do Browserslist desatualizada. OpenAPI lida como YAML com 64 caminhos. Os testes com banco usam uma instância PostgreSQL local descartável e apenas as migrações necessárias. Não cobrem login externo, deploy, todas as políticas da instalação Supabase nem a experiência com tecnologia assistiva.

### Antes da liberação

Conferir a versão atual do banco e aplicar as migrações em sequência em ambiente de homologação. Validar com contas de autor, convidado, administrador e revisor independente. Conferir os retornos de login e a abertura de links em celular. Não houve aplicação de migrações em base real nesta entrega. As entrevistas, o piloto e a designação de revisores continuam em aberto.

### Aplicação no Supabase da Creo — 27/12/2026

Após autorização, o banco configurado para o projeto passou de 21 para 22 e depois 23 via golang-migrate, em conexão de sessão. Cada versão foi confirmada com dirty=false. Verificados RLS nas tabelas group_invites, report_reviewers e content_reports, índices válidos group_invites_recent, report_pending e report_queue, e coluna nullable prayer_request_updates.hidden_at do tipo timestamptz. A aplicação das migrações não designou revisores nem ativou a interface de denúncias. Não foram criados dados de teste no banco real.
