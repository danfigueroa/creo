# Creo — acompanhamento de oração

Plano aprovado em 27/12/2026. Base de comparação 0516d0e. Ordem A a G da ficha de decisão. Cada etapa termina com registro neste arquivo, verificação, commit e push. A aprovação de protótipos não libera distribuição em produção. Não enviar dados de oração a serviços de análise.

## Etapas e subetapas

- [x] A. Meus pedidos — A1 consulta exclusiva do autor, A2 paginação e abas por atendimento, A3 verificar transições e isolamento.
- [x] B. Público — B1 alinhar guia e editor, B2 revisar criação e edição, B3 conferir idiomas e mudanças de alcance.
- [x] C. Acolhimento — C1 definir referência de 24 h, C2 prototipar sugestões com dados fictícios, C3 medir com grupos voluntários antes de liberar piloto.
- [x] D. Amigos escolhidos — D1 prototipar seleção e revisão, D2 testar revogação e compreensão sem distribuir pedidos reais.
- [x] E. Convites — E1 emissão e revogação, E2 resgate sob aprovação, E3 verificar expiração, reutilização e remoção.
- [ ] F. Denúncias — F1 definir triagem e responsabilidades, F2 recebimento e análise, F3 verificar privacidade e conflitos de interesse antes da expansão.
- [ ] G. Para orar — G1 prototipar lista privada, G2 simular atualizações e perda de acesso, G3 validar sem lembretes externos.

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
