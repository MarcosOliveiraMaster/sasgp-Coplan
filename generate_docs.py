from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, HRFlowable,
    Table, TableStyle, PageBreak, KeepTogether
)
from reportlab.lib.enums import TA_LEFT, TA_JUSTIFY, TA_CENTER
from reportlab.platypus import ListFlowable, ListItem

OUTPUT = "/home/user/sasgp-Coplan/documentacao-bi-sas-datahub.pdf"
W = A4[0] - 5*cm  # largura útil (margens 2.5cm cada lado)

# ──────────────────────────────────────────────
# Estilos
# ──────────────────────────────────────────────
bs = getSampleStyleSheet()

def sty(name, parent="Normal", **kw):
    return ParagraphStyle(name, parent=bs[parent], **kw)

H1   = sty("H1",  parent="Heading1", fontSize=17, spaceAfter=8,  spaceBefore=18,
           textColor=colors.HexColor("#111111"), fontName="Helvetica-Bold", leading=21)
H2   = sty("H2",  parent="Heading2", fontSize=13, spaceAfter=5,  spaceBefore=12,
           textColor=colors.HexColor("#222222"), fontName="Helvetica-Bold", leading=17)
H3   = sty("H3",  parent="Heading3", fontSize=11, spaceAfter=3,  spaceBefore=9,
           textColor=colors.HexColor("#333333"), fontName="Helvetica-Bold", leading=14)
BODY = sty("BODY", fontSize=10, leading=15, spaceAfter=5,
           textColor=colors.HexColor("#1a1a1a"), alignment=TA_JUSTIFY)
MONO = sty("MONO", fontSize=8.5, leading=12, fontName="Courier",
           textColor=colors.HexColor("#222222"), backColor=colors.HexColor("#f5f5f5"),
           borderPad=4, spaceAfter=5, spaceBefore=2)
# Para uso DENTRO de células de tabela
TC   = sty("TC",  fontSize=9,  leading=13, textColor=colors.HexColor("#1a1a1a"))
TH   = sty("TH",  fontSize=9,  leading=13, textColor=colors.HexColor("#111111"),
           fontName="Helvetica-Bold")
NOTE = sty("NOTE", fontSize=9, leading=13, spaceAfter=3,
           textColor=colors.HexColor("#333333"), alignment=TA_JUSTIFY)

# ──────────────────────────────────────────────
# Helpers
# ──────────────────────────────────────────────
def hr():
    return HRFlowable(width="100%", thickness=0.5,
                      color=colors.HexColor("#cccccc"), spaceAfter=5, spaceBefore=4)
def sp(n=6): return Spacer(1, n)
def h1(t): return Paragraph(t, H1)
def h2(t): return Paragraph(t, H2)
def h3(t): return Paragraph(t, H3)
def body(t): return Paragraph(t, BODY)
def mono(t): return Paragraph(t.replace("\n","<br/>"), MONO)
def note(t): return Paragraph(t, NOTE)

def blist(items):
    li = [ListItem(Paragraph(i, NOTE), bulletColor="#333", leftIndent=14) for i in items]
    return ListFlowable(li, bulletType="bullet", start="•", leftIndent=14, spaceAfter=3)

def p(t): return Paragraph(t, TC)   # célula normal
def ph(t): return Paragraph(t, TH)  # célula cabeçalho

TBLSTYLE = TableStyle([
    ("BACKGROUND",  (0,0), (-1,0),  colors.HexColor("#e8e8e8")),
    ("FONTNAME",    (0,0), (-1,0),  "Helvetica-Bold"),
    ("FONTSIZE",    (0,0), (-1,-1), 9),
    ("GRID",        (0,0), (-1,-1), 0.3, colors.HexColor("#cccccc")),
    ("ROWBACKGROUNDS",(0,1),(-1,-1),[colors.white, colors.HexColor("#fafafa")]),
    ("VALIGN",      (0,0), (-1,-1), "TOP"),
    ("TOPPADDING",  (0,0), (-1,-1), 4),
    ("BOTTOMPADDING",(0,0),(-1,-1), 4),
    ("LEFTPADDING", (0,0), (-1,-1), 5),
    ("RIGHTPADDING",(0,0), (-1,-1), 5),
])

def tbl(rows, col_widths):
    """rows: lista de listas; primeira linha = cabeçalho (strings ou Paragraphs)."""
    def wrap(cell):
        if isinstance(cell, str):
            return p(cell)
        return cell
    data = [[ph(c) if r == 0 and isinstance(c, str) else wrap(c)
             for c in row] for r, row in enumerate(rows)]
    t = Table(data, colWidths=col_widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TBLSTYLE)
    return t

# ──────────────────────────────────────────────
# INÍCIO DO CONTEÚDO
# ──────────────────────────────────────────────
story = []

# ══════════════════════════════════════════════
# 1. VISÃO GERAL
# ══════════════════════════════════════════════
story += [h1("1. Visão Geral do Sistema"), hr(),
body("O <b>BI SAS DataHub</b> é uma plataforma interna de inteligência de negócios desenvolvida para a Coplan. "
     "O sistema consolida dados de múltiplos sistemas legados em um banco central e os expõe por meio de "
     "dashboards analíticos interativos, permitindo que gestores acompanhem em tempo real indicadores de "
     "atendimento, recursos humanos, desenvolvimento de software, financeiro e relacionamento com clientes."),
body("O repositório é organizado como monorepo com dois subprojetos independentes:"),
sp(4),
tbl([
    ["Diretório",                "Tipo",                       "Descrição"],
    ["bi-sas-datahub-backend",  "Node.js / TypeScript",       "API REST, motor de integrações ETL e jobs agendados."],
    ["bi-sas-datahub-frontend", "React / JavaScript",         "SPA com dashboards analíticos e controle de acesso."],
], [5.5*cm, 4*cm, 8*cm]),
sp(8),
h2("1.1 Objetivos"),
blist([
    "Centralizar dados de sistemas legados (ClienteMais, Consisa/Firebird, ERP de RH) em um único banco relacional.",
    "Executar processos de ETL de forma automática via agendador de tarefas (cron jobs).",
    "Fornecer uma API REST que alimenta o frontend com dados processados.",
    "Oferecer dashboards com gráficos, tabelas e KPIs para diferentes perfis de usuário.",
    "Controlar acesso às informações por papéis (roles) e autenticação JWT.",
]),
PageBreak()]

# ══════════════════════════════════════════════
# 2. ARQUITETURA
# ══════════════════════════════════════════════
story += [h1("2. Arquitetura"), hr(),
body("O sistema segue uma arquitetura cliente-servidor em três camadas: fontes de dados externas, "
     "camada de integração/API e interface de usuário."),
sp(6),
tbl([
    ["Camada",           "Tecnologia",                        "Responsabilidade"],
    ["Fontes externas",  "PostgreSQL, Firebird, MySQL",        "Sistemas de origem dos dados operacionais."],
    ["Backend / API",    "Node.js + Express + TypeScript",     "ETL, regras de negócio e endpoints REST."],
    ["Banco interno",    "PostgreSQL + Prisma ORM",            "Armazena dados consolidados e processados."],
    ["Frontend",         "React 18 + Redux + React Query",     "Interface do usuário e dashboards."],
    ["CI/CD",            "Gitea Actions + SSH rsync",          "Build e deploy automático via push para main/homolog."],
], [3.5*cm, 5.5*cm, 8.5*cm]),
sp(8),
h2("2.1 Fluxo de Dados"),
blist([
    "<b>Agendamento:</b> Cron jobs iniciam junto ao servidor e consultam a tabela integrations_control para verificar se a integração está ativa e não está em execução concorrente.",
    "<b>Extração:</b> O job conecta ao banco externo correspondente e consulta registros alterados desde a última execução (campo lastRunDate).",
    "<b>Transformação:</b> Os dados brutos são mapeados para os modelos internos, com conversões de tipo e normalização de campos.",
    "<b>Carga:</b> Os registros são inseridos ou atualizados no PostgreSQL interno via Prisma ORM (upsert).",
    "<b>Log:</b> Ao final, um registro é gravado em integration_log com quantidade de sucessos, erros e status geral.",
    "<b>Consulta:</b> O frontend faz chamadas HTTP à API REST, que consulta o banco interno e retorna JSON formatado.",
]),
PageBreak()]

# ══════════════════════════════════════════════
# 3. BACKEND
# ══════════════════════════════════════════════
story += [h1("3. Backend"), hr(),
h2("3.1 Tecnologias e Dependências"),
tbl([
    ["Pacote",                     "Versão",    "Finalidade"],
    ["express",                    "^4.18.2",   "Framework HTTP para a API REST."],
    ["prisma / @prisma/client",    "^5.4.2",    "ORM para acesso ao PostgreSQL interno."],
    ["knex",                       "^3.0.1",    "Query builder para bancos externos (PostgreSQL e MySQL)."],
    ["node-firebird",              "^1.1.8",    "Driver para banco de dados Firebird (Consisa/ERP)."],
    ["node-cron",                  "^3.0.3",    "Agendamento de jobs de integração."],
    ["jsonwebtoken",               "^9.0.2",    "Geração e validação de tokens JWT."],
    ["zod",                        "^3.22.4",   "Validação de schemas de entrada nas rotas."],
    ["joi",                        "^17.11.0",  "Validação adicional de dados de entrada."],
    ["axios",                      "^1.6.7",    "Requisições HTTP para APIs externas."],
    ["dotenv",                     "^16.3.1",   "Gerenciamento de variáveis de ambiente."],
    ["dayjs / moment-timezone",    "—",         "Manipulação e formatação de datas com timezone."],
    ["elastic-apm-node",           "^4.4.1",    "Monitoramento de performance da aplicação."],
    ["typescript",                 "^5.2.2",    "Tipagem estática (devDependency)."],
    ["nodemon",                    "^3.0.1",    "Reinício automático em desenvolvimento (devDependency)."],
    ["husky + commitlint",         "—",         "Hooks de git e padronização de commits."],
], [4.5*cm, 2.5*cm, 10.5*cm]),
sp(8),
h2("3.2 Estrutura de Diretórios"),
mono(
"bi-sas-datahub-backend/\n"
"├── prisma/\n"
"│   ├── schema.prisma          # Definição do schema do banco\n"
"│   └── migrations/            # Histórico de migrations (70+)\n"
"└── src/\n"
"    ├── index.ts               # Ponto de entrada da aplicação\n"
"    └── app/\n"
"        ├── database/          # Conexões com os bancos de dados\n"
"        ├── integrations/      # Lógica ETL de cada integração\n"
"        ├── middlewares/       # Middlewares Express\n"
"        ├── routes/            # Definição de rotas HTTP\n"
"        ├── schemas/           # Schemas de validação (Zod/Joi)\n"
"        ├── useCases/          # Controllers e lógica de negócio\n"
"        ├── repositories/      # Padrão Repository (acesso a dados)\n"
"        ├── @types/            # Tipos TypeScript customizados\n"
"        └── utils/             # Utilitários e helpers"
),
sp(8),
h2("3.3 Conexões com Bancos de Dados"),
tbl([
    ["Módulo",            "Banco",                       "Driver",       "Variável de Ambiente"],
    ["internalDB (Prisma)","PostgreSQL — datahub",       "Prisma Client","DATABASE_URL"],
    ["internalDB_v2",     "PostgreSQL — datahub",        "Knex + pg",    "INTERNAL_BD_*"],
    ["clienteMaisDB",     "PostgreSQL — clientemais",    "Knex + pg",    "CLIENTE_MAIS_DB_*"],
    ["consisaDbQuery",    "Firebird — Consisa/ERP",      "node-firebird","CONSISA_DB_*"],
    ["externalDB",        "MySQL (legado)",               "Knex + mysql2","EXTERNAL_DB_URL"],
], [3.5*cm, 4.5*cm, 3*cm, 6.5*cm]),
sp(8),
h2("3.4 Variáveis de Ambiente"),
tbl([
    ["Variável",                           "Descrição"],
    ["PORT",                               "Porta do servidor Express (padrão: 3001 em dev, 3000 em prod)."],
    ["JWT_SECRET",                         "Chave secreta para assinar e verificar tokens JWT."],
    ["DATABASE_URL",                       "URL Prisma para o PostgreSQL interno (postgresql://user:pass@host:port/db)."],
    ["INTERNAL_BD_HOST / PORT / NAME / USER / PASSWORD",
                                           "Parâmetros de conexão Knex com o PostgreSQL interno."],
    ["CLIENTE_MAIS_DB_HOST / PORT / DB / USER / PASSWORD",
                                           "Parâmetros de conexão com o PostgreSQL do ClienteMais."],
    ["CONSISA_DB_HOST / PORT / PATH / USER / PASSWORD",
                                           "Parâmetros de conexão com o banco Firebird (Consisa)."],
    ["EXTERNAL_DB_URL",                    "URL de conexão MySQL (banco legado externo)."],
    ["ELASTIC_APM_*",                      "Configurações do agente Elastic APM para monitoramento."],
], [6*cm, 11.5*cm]),
sp(8),
h2("3.5 Scripts npm"),
tbl([
    ["Comando",                 "Descrição"],
    ["npm run dev",             "Inicia o servidor em modo desenvolvimento com nodemon e ts-node."],
    ["npm run build",           "Executa migrations Prisma, gera o client Prisma e compila TypeScript para dist/."],
    ["npm start",               "Inicia o servidor a partir dos arquivos compilados em dist/."],
    ["npm run integrate_services",        "Build e executa manualmente a integração de atendimentos."],
    ["npm run integrate_employees_info",  "Build e executa a integração de funcionários do ERP."],
    ["npm run integrate_users",           "Build e executa a integração de usuários."],
    ["npm run integrate_tramites",        "Build e executa a integração de trâmites."],
    ["npm run integrate_employees",       "Build e executa a integração de funcionários do ClienteMais."],
    ["npm run integrate_calls",           "Build e executa a integração de ligações."],
    ["npm run integrate-all",             "Executa todas as integrações em sequência."],
], [5.5*cm, 12*cm]),
PageBreak()]

# ══════════════════════════════════════════════
# 4. API REST — ENDPOINTS
# ══════════════════════════════════════════════
story += [h1("4. API REST — Endpoints"), hr(),
body("Todos os endpoints respondem em JSON. A porta padrão em desenvolvimento é 3001 e em produção é 3000. "
     "O timezone do servidor é fixado em America/Cuiaba (UTC-4)."),
sp(6),
h2("4.1 Autenticação e Usuários"),
tbl([
    ["Método", "Rota",                  "Descrição"],
    ["POST",   "/users/login",          "Autentica um usuário. Body: { login, password }. Retorna token JWT."],
    ["GET",    "/users",                "Lista todos os usuários cadastrados."],
    ["POST",   "/users",                "Cria um novo usuário conforme schema de validação."],
    ["PATCH",  "/users/:personID",      "Altera as permissões (role) de um usuário específico."],
    ["GET",    "/whatsapp/webhook",     "Webhook de verificação do WhatsApp (retorna hub.challenge)."],
    ["POST",   "/whatsapp/webhook",     "Recebe eventos de mensagens do WhatsApp."],
], [2*cm, 5*cm, 10.5*cm]),
sp(6),
h2("4.2 Atendimentos (Services)"),
tbl([
    ["Método", "Rota",                              "Descrição"],
    ["GET",    "/indices/home",                     "KPIs da tela principal: médias, totais e séries temporais dos últimos 30 dias."],
    ["GET",    "/services/new_vs_finished",         "Série temporal comparando atendimentos novos vs. finalizados."],
    ["GET",    "/services/quantities",              "Totais filtráveis: atendimentos, finalizados, estoque e acumulado."],
    ["GET",    "/services/quantities/year",         "Série de atendimentos agrupados por ano."],
    ["GET",    "/services/quantities/product",      "Atendimentos agrupados por produto, com suporte a filtros."],
    ["GET",    "/services/quantities/channel",      "Atendimentos agrupados por canal (chat, OS, ligação etc.)."],
    ["GET",    "/services/quantities/client",       "Atendimentos agrupados por cliente."],
    ["GET",    "/services/quantities/client/:clientId", "Índices de atendimento de um cliente específico."],
    ["GET",    "/services/quantities/status",       "Funil de status dos atendimentos agrupados por etapa do fluxo."],
    ["GET",    "/services/quantities/user/types",   "Atendimentos agrupados por tipo de usuário responsável."],
], [2*cm, 6.5*cm, 9*cm]),
sp(6),
h2("4.3 Recursos Humanos"),
tbl([
    ["Método", "Rota",                              "Descrição"],
    ["GET",    "/indices/hr",                       "KPIs de RH: funcionários ativos, salário médio, afastamentos, distribuição por setor e função."],
    ["GET",    "/indices/employees",                "Índices consolidados de atendimentos por funcionário."],
    ["GET",    "/employees/quantity/year",          "Quantidade de atendimentos por funcionário, agrupado por ano."],
    ["GET",    "/employees/quantity/details/:userID","Detalhes de atendimentos de um funcionário específico."],
    ["GET",    "/employees/quantity/types",         "Distribuição de atendimentos por tipo/categoria de funcionário."],
], [2*cm, 6.5*cm, 9*cm]),
sp(6),
h2("4.4 Desenvolvedores"),
tbl([
    ["Método", "Rota",                              "Descrição"],
    ["GET",    "/devs/os/quantity",                 "Quantidade de OSs por desenvolvedor, com série mensal de quantidade e horas."],
    ["GET",    "/devs/os/details/:devID",           "Detalhes das OSs de um desenvolvedor (histórico por período, versão v2)."],
    ["GET",    "/devs/os/details/:devID/overview",  "Visão geral e resumo das OSs de um desenvolvedor (versão v2)."],
    ["GET",    "/devs/os/status",                   "Status atual das OSs de todos os desenvolvedores."],
], [2*cm, 6.5*cm, 9*cm]),
sp(6),
h2("4.5 Ligações, Custos e Outros"),
tbl([
    ["Método", "Rota",                              "Descrição"],
    ["GET",    "/calls/indices",                    "Métricas do call center por ano: média diária, não atendidas, tempo médio e série mensal."],
    ["POST",   "/custos",                           "Cria registro de custo. Body: { mes, tipo (PREVISTO|REALIZADO), categoria, valor }."],
    ["GET",    "/custos",                           "Lista todos os registros de custo."],
    ["PUT",    "/custos",                           "Atualiza um registro de custo existente."],
    ["DELETE", "/custos",                           "Remove um registro de custo."],
    ["GET",    "/custos/balance/year",              "Saldo anual: soma total previsto, realizado e saldo (previsto − realizado)."],
    ["GET",    "/custos/expectedXrealized",         "Comparativo geral previsto vs. realizado por mês."],
    ["GET",    "/custos/expectedXrealized/category","Comparativo por categoria (Viagem, Folha, Demais)."],
    ["GET",    "/custos/balance/monthly",           "Saldo mensal por período."],
    ["GET",    "/products",                         "Lista todos os produtos cadastrados."],
    ["GET",    "/integrations/logs",                "Retorna o histórico de execuções das integrações ETL."],
], [2*cm, 6.5*cm, 9*cm]),
sp(6),
h2("4.6 Tratamento de Erros"),
body("O middleware <b>errorMiddleware</b> intercepta todas as exceções. Erros de negócio (instâncias de ApiError) "
     "retornam o statusCode e internalCode definidos. Erros inesperados retornam HTTP 500 com mensagem genérica. "
     "Formato padrão de resposta de erro:"),
mono('{ "message": "...", "statusCode": 500, "internalCode": 9999 }'),
PageBreak()]

# ══════════════════════════════════════════════
# 5. MODELO DE DADOS
# ══════════════════════════════════════════════
story += [h1("5. Modelo de Dados"), hr(),
body("O banco de dados interno usa PostgreSQL com schema gerenciado pelo Prisma ORM. "
     "Abaixo estão as entidades principais com seus campos e propósitos."),
sp(6),
h2("5.1 Entidades Principais"),
h3("services — Atendimentos"),
tbl([
    ["Campo",              "Tipo",      "Descrição"],
    ["id (PK)",            "Int",       "ID do atendimento no sistema de origem."],
    ["setor / setorId",    "String/Int","Setor responsável pelo atendimento."],
    ["agente / agenteId",  "String/Int","Agente que realizou o atendimento."],
    ["cliente / clienteId","String/Int","Cliente atendido."],
    ["tipo",               "String?",   "Tipo do atendimento."],
    ["data / dataFim",     "DateTime?", "Data de abertura e encerramento."],
    ["situacao",           "String?",   "Status do atendimento."],
    ["nota",               "Int?",      "Nota de avaliação do atendimento."],
    ["duracao / espera",   "Int?",      "Duração total e tempo de espera em segundos."],
], [4*cm, 2.5*cm, 11*cm]),
sp(4),
h3("services_info — Informações Complementares dos Atendimentos"),
tbl([
    ["Campo",                      "Tipo",      "Descrição"],
    ["id (PK)",                    "String",    "ID do atendimento (texto)."],
    ["nomeAtendente / usuarioID",  "String/Int","Atendente responsável pelo atendimento."],
    ["tempoAtendimento(Int)",      "Str/Float", "Duração formatada e em horas decimais."],
    ["situacaoAtendimento",        "String",    "Status do atendimento (texto descritivo)."],
    ["atendimentoNota",            "Float?",    "Nota de avaliação do atendimento (0–5)."],
    ["canalAtendimento(ID)",       "Str/Int",   "Canal utilizado: chat, telefone, OS, etc."],
    ["produto / produtoID",        "Str/Int",   "Produto vinculado ao atendimento."],
    ["vinculadoPor / analisePor / desenvolvimentoPor",
                                   "Int?",      "IDs dos usuários em cada etapa do fluxo."],
], [5.5*cm, 2.5*cm, 9.5*cm]),
sp(4),
h3("tramite — Histórico de Ações dos Atendimentos"),
tbl([
    ["Campo",          "Tipo",             "Descrição"],
    ["id (PK)",        "Int",              "ID do trâmite."],
    ["serviceInfoId",  "String",           "FK para services_info (ID do atendimento)."],
    ["mensagem",       "String?",          "Texto da mensagem no trâmite."],
    ["tramiteAcao",    "TramiteAcao",      "Ação registrada (enum: CRIADO, APROVADO, CANCELADO, DESENVOLVIMENTO, etc.)."],
    ["dataTramite",    "DateTime",         "Data em que a ação ocorreu."],
    ["usuarioTramite", "Int?",             "ID do usuário que realizou a ação."],
], [3.5*cm, 3*cm, 11*cm]),
sp(4),
h3("usuarios — Usuários do Sistema"),
tbl([
    ["Campo",              "Tipo",        "Descrição"],
    ["pessoaID (PK)",      "String (UUID)","Identificador único do usuário na plataforma."],
    ["login",              "String",      "Login de acesso (único no sistema)."],
    ["senha",              "String",      "Senha armazenada com hash MD5."],
    ["permissoes",         "String",      "Código do papel: D, SA, SM, PM, FM."],
    ["ativo",              "Boolean",     "Indica se o usuário está ativo."],
    ["usuarioID",          "Int?",        "ID correspondente no sistema ClienteMais."],
], [4*cm, 3*cm, 10.5*cm]),
sp(4),
h3("employes_info — Funcionários (ERP)"),
tbl([
    ["Campo",                          "Tipo",        "Descrição"],
    ["id (PK)",                        "String (UUID)","Identificador interno gerado automaticamente."],
    ["codEmpregado (unique)",          "Int?",        "Código do empregado no ERP (único)."],
    ["nomeEmpregado",                  "String?",     "Nome completo do funcionário."],
    ["codEmpresa / codFilial",         "Int?",        "Empresa e filial do vínculo empregatício."],
    ["codDepartamento / descDepartamento","Int/Str",  "Departamento do funcionário."],
    ["dataAdmissao / dataDesligamento","DateTime?",   "Datas de entrada e saída da empresa."],
    ["vlrRemuneracao",                 "Float?",      "Salário do empregado."],
    ["numHoraSemanal / numHoraMensal", "Float?",      "Carga horária semanal e mensal contratada."],
    ["descMotivoRecisao",              "String?",     "Motivo do desligamento, quando aplicável."],
], [5.5*cm, 3*cm, 9*cm]),
sp(4),
h3("custo — Custos Financeiros"),
tbl([
    ["Campo",      "Tipo",              "Descrição"],
    ["id (PK)",    "Int (autoincrement)","Identificador do registro de custo."],
    ["mes",        "String",            "Mês de referência do custo."],
    ["tipo",       "CustoTipo (enum)",  "PREVISTO ou REALIZADO."],
    ["categoria",  "CustoCategoria",    "VIAGEM, FOLHA ou DEMAIS."],
    ["valor",      "Float",             "Valor monetário do custo."],
], [3*cm, 4*cm, 10.5*cm]),
sp(4),
h3("Tabelas de Controle de Integração"),
tbl([
    ["Tabela",                  "Campos Principais",                   "Finalidade"],
    ["integration_log",         "process, status, startTime, endTime, successQuantity, failQuantity, errorMessage",
                                 "Histórico de cada execução de integração."],
    ["integrations_control",    "integration (unique), lastRunDate, isRunning, isActive",
                                 "Estado atual de cada integração (ativa, em execução, data da última rodada)."],
    ["integration_error_logs",  "registerID, process, message, createdAt",
                                 "Log detalhado de registros que falharam durante a integração."],
], [4*cm, 7*cm, 6.5*cm]),
PageBreak()]

# ══════════════════════════════════════════════
# 6. MOTOR DE INTEGRAÇÕES (ETL)
# ══════════════════════════════════════════════
story += [h1("6. Motor de Integrações (ETL)"), hr(),
body("O motor de integrações sincroniza dados dos sistemas externos com o banco interno. "
     "Cada integração é um módulo TypeScript independente. Os jobs são iniciados automaticamente "
     "junto ao servidor via node-cron."),
sp(6),
h2("6.1 Integrações Disponíveis"),
tbl([
    ["Processo (enum)",            "Módulo",                          "Fonte",                  "Descrição"],
    ["SERVICES_SYNC",              "integrate-services.ts",           "ClienteMais (PostgreSQL)","Sincroniza atendimentos online da tabela atendimento.atendimento_online."],
    ["DEV_INFO_SYNC",              "integrate-dev-info.ts",           "ClienteMais (PostgreSQL)","Sincroniza informações de planejamento de desenvolvimento."],
    ["DEVS_SYNC",                  "integrate-devs.ts",               "ClienteMais (PostgreSQL)","Sincroniza o cadastro de desenvolvedores."],
    ["COPLAN_CLIENTS_SYNC",        "integrate-coplan-client.ts",      "ClienteMais (PostgreSQL)","Sincroniza o cadastro de clientes Coplan."],
    ["EMPLOYEES_CLIENTEMAIS_SYNC", "integrate-employees-clientemais.ts","ClienteMais (PostgreSQL)","Sincroniza funcionários a partir do ClienteMais."],
    ["USERS_SYNC",                 "integrate-users.ts",              "ClienteMais (PostgreSQL)","Sincroniza usuários do sistema."],
    ["TRAMITE_SYNC",               "integrate-tramite.ts",            "ClienteMais (PostgreSQL)","Sincroniza o histórico de trâmites dos atendimentos."],
    ["SERVICES_PLANNING_SYNC",     "integrate-services-planning.ts",  "ClienteMais (PostgreSQL)","Sincroniza o planejamento de serviços."],
    ["CALL_SYNC",                  "integrate-cxpress-calls.ts",      "MySQL / API externa",     "Sincroniza registros de ligações do call center."],
    ["ABSENCES_INFO_SYNC",         "integrate-absences-info.ts",      "Firebird (Consisa)",      "Sincroniza afastamentos de funcionários do ERP."],
    ["PRODUCTS_SYNC",              "integrate-products.ts",           "ClienteMais (PostgreSQL)","Sincroniza o catálogo de produtos."],
], [4.5*cm, 4.5*cm, 3.5*cm, 5*cm]),
sp(8),
h2("6.2 Mecanismo de Controle"),
body("Antes de executar, cada integração verifica três condições na tabela integrations_control:"),
blist([
    "<b>isActive:</b> Se a integração está habilitada. Integrações desativadas não são executadas.",
    "<b>isRunning:</b> Se já existe uma execução em andamento. Evita execuções concorrentes do mesmo processo.",
    "<b>lastRunDate:</b> Data da última execução. Usada como ponto de partida incremental para buscar apenas registros alterados desde então.",
]),
body("Ao iniciar, seta isRunning = true. Ao finalizar (com sucesso ou erro), seta isRunning = false e atualiza "
     "lastRunDate. Em caso de sucesso, cria um integration_log com status SUCCESS. Em caso de erro fatal, "
     "registra status ERROR e a mensagem de exceção."),
PageBreak()]

# ══════════════════════════════════════════════
# 7. FRONTEND
# ══════════════════════════════════════════════
story += [h1("7. Frontend"), hr(),
h2("7.1 Tecnologias Principais"),
tbl([
    ["Pacote / Lib",                   "Descrição"],
    ["React 18 + React DOM",           "Biblioteca principal para construção da interface."],
    ["React Router DOM v6",            "Roteamento client-side da SPA."],
    ["Redux + @reduxjs/toolkit",       "Estado global da aplicação (configurações de tema)."],
    ["React Query v3",                 "Cache e sincronização de dados assíncronos com a API."],
    ["Axios",                          "Cliente HTTP para consumir a API REST do backend."],
    ["ApexCharts + react-apexcharts",  "Gráficos interativos: linha, barra, pizza, funil, etc."],
    ["Bootstrap 5 + react-bootstrap",  "Sistema de layout e componentes UI."],
    ["styled-components",              "Estilização de componentes com CSS-in-JS."],
    ["FullCalendar",                   "Componente de calendário para visualização de datas."],
    ["react-hook-form + yup",          "Gerenciamento e validação de formulários."],
    ["sweetalert2 / react-hot-toast",  "Modais de confirmação e notificações toast."],
    ["dayjs / moment-timezone",        "Manipulação e formatação de datas."],
    ["Capacitor",                      "Wrapper para empacotamento como aplicativo Android."],
], [5.5*cm, 12*cm]),
sp(8),
h2("7.2 Autenticação"),
body("A autenticação é gerenciada pelo <b>AuthContext</b> (src/contexts/auth.js). O token JWT retornado "
     "pelo endpoint POST /users/login é armazenado no localStorage sob a chave @datahub-token. "
     "O contexto expõe login, logout, getToken e isLogged para os componentes filhos. "
     "O hook useAuth é o ponto de consumo do contexto nos componentes."),
sp(6),
h2("7.3 Perfis de Acesso (Roles)"),
tbl([
    ["Código", "Nome",                 "Acesso Principal"],
    ["D",      "Diretor",             "Acesso total a todos os dashboards e funcionalidades."],
    ["SA",     "Analista de Suporte", "Dashboard principal e indicadores de atendimento."],
    ["SM",     "Gerente de Suporte",  "Dashboard principal e indicadores de atendimento."],
    ["PM",     "Gerente de Pessoas",  "Dashboard principal e módulo de Recursos Humanos."],
    ["FM",     "Gerente Financeiro",  "Dashboard principal e módulo Financeiro."],
], [2*cm, 4.5*cm, 11*cm]),
sp(6),
h2("7.4 Variáveis de Ambiente"),
tbl([
    ["Variável",                    "Descrição"],
    ["REACT_APP_API_URL",           "URL base da API REST do backend (ex.: https://bi-api.gp.srv.br/)."],
    ["REACT_APP_API_AURORA_URL",    "URL da API Aurora (integração de WhatsApp/chatbot)."],
    ["REACT_APP_API_TRELLO_URL",    "URL base da API do Trello."],
    ["REACT_APP_API_TRELLO_KEY",    "Chave de API do Trello."],
    ["REACT_APP_API_TRELLO_TOKEN",  "Token de autenticação do Trello."],
], [5.5*cm, 12*cm]),
PageBreak()]

# ══════════════════════════════════════════════
# 8. MÓDULOS DA APLICAÇÃO
# ══════════════════════════════════════════════
story += [h1("8. Módulos da Aplicação"), hr(),
body("Esta seção descreve cada módulo do frontend: seu objetivo, os elementos de interface apresentados "
     "(cards, gráficos, tabelas, valores) e como cada informação é calculada ou obtida."),
sp(8)]

# ── 8.1 Dashboard Home ──────────────────────
story += [h2("8.1 Dashboard Principal (Home)"),
body("<b>Rota:</b> / | dashboard  —  <b>Permissão:</b> D, SA, SM, FM"),
sp(4),
h3("Objetivo"),
body("Oferecer uma visão consolidada e imediata do desempenho dos atendimentos nos últimos 30 dias e dos últimos 3 anos, "
     "incluindo KPIs de volume, qualidade e estoque de atendimentos."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",             "Tipo",    "Descrição"],
    ["Análise Mensal dos Atendimentos",  "Carrossel de cards (Swiper)",
     "Exibe 6 KPIs dos últimos 30 dias em slides navegáveis."],
    ["Duração Média",        "Card KPI","Tempo médio de duração dos atendimentos (em minutos) com indicador de crescimento."],
    ["Nota Média",           "Card KPI","Média das avaliações dos atendimentos com exibição em estrelas e indicador de crescimento."],
    ["Atendimentos Mensais", "Card KPI","Quantidade de atendimentos abertos nos últimos 30 dias com indicador de crescimento."],
    ["Finalizados Mensais",  "Card KPI","Quantidade de atendimentos finalizados nos últimos 30 dias com indicador de crescimento."],
    ["Estoque Mensal",       "Card KPI","Saldo de atendimentos não finalizados do mês (novos − finalizados no mês)."],
    ["Total Acumulado",      "Card KPI","Estoque total histórico de atendimentos ainda não finalizados."],
    ["Estoque por Ano",      "Gráfico de barras/linha","Série histórica de atendimentos e estoque agrupados por ano."],
    ["Análise de Atendimentos","Filtros","Seleção de produto, canal e período (data inicial e final) para filtrar os cards abaixo."],
    ["Atendimentos Totais",  "Card KPI","Total de atendimentos no período filtrado."],
    ["Finalizados Totais",   "Card KPI","Total de atendimentos finalizados no período filtrado."],
    ["Estoque Totais",       "Card KPI","Total − Finalizados no período filtrado."],
    ["Total Acumulado",      "Card KPI","Total − Finalizados sem considerar o filtro de data inicial."],
    ["Atendimentos por Produto","Gráfico de pizza","Distribuição de atendimentos por produto no período filtrado."],
    ["Atendimentos por Canal",  "Gráfico de pizza","Distribuição de atendimentos por canal de atendimento no período filtrado."],
], [4.5*cm, 3.5*cm, 9.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
body("Todos os dados são obtidos via <b>GET /indices/home</b> (para os KPIs dos 30 dias e séries históricas) "
     "e <b>GET /services/quantities</b> com filtros (para a seção de análise)."),
blist([
    "<b>Duração Média:</b> Soma de tempoAtendimentoInt / quantidade de atendimentos. Considera apenas atendimentos com duração menor que 210 minutos e exclui atendimentos por ligação. Calculado sobre todo o histórico.",
    "<b>Nota Média:</b> Soma das notas / quantidade de atendimentos avaliados. Exclui atendimentos com nota 0 ou sem nota. Calculado sobre todo o histórico.",
    "<b>Atendimentos Mensais / Finalizados Mensais:</b> COUNT de registros em services_info com data_atendimento nos últimos 30 dias, filtrando (ou não) pela situacaoAtendimento = finalizado.",
    "<b>Indicadores de crescimento (GrowthBadge):</b> Fórmula: ((valor_atual − valor_anterior) × 100 / valor_anterior). Compara os últimos 30 dias com os 30 dias anteriores.",
    "<b>Estoque Mensal:</b> Calculado no frontend como: atendimentos_mensais − finalizados_mensais.",
    "<b>Total Acumulado:</b> COUNT de todos os registros históricos em services_info sem filtro de data.",
    "<b>Atendimentos por Produto / Canal:</b> COUNT de registros agrupados por produto ou canal, via GET /services/quantities/product e /channel, com filtros de data e canal/produto cruzados.",
])]

story.append(PageBreak())

# ── 8.2 Visão Geral de Atendimentos ──────────
story += [h2("8.2 Visão Geral de Atendimentos (ServicesOverview)"),
body("<b>Rota:</b> /dashboard/services  —  <b>Permissão:</b> PM, D"),
sp(4),
h3("Objetivo"),
body("Apresentar uma análise aprofundada dos atendimentos com foco em séries históricas de longo prazo (últimos 3 anos), "
     "comparativos por período filtrado, distribuição por tipo de funcionário e análise de novos vs. finalizados."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",                   "Tipo",                 "Descrição"],
    ["Atendimentos Últimos 3 Anos","Gráfico de barras/linha","Série de atendimentos, finalizados e estoque agrupados por ano (últimos 3 anos)."],
    ["Análise de Atendimentos",    "Filtros",              "Seleção de produto, canal e período para os cards e gráficos abaixo."],
    ["Atendimentos Totais",        "Card KPI",             "Total de atendimentos no período filtrado."],
    ["Finalizados Totais",         "Card KPI",             "Total de finalizados no período filtrado."],
    ["Estoque Totais",             "Card KPI",             "Diferença entre totais e finalizados no período."],
    ["Total Acumulado",            "Card KPI",             "Estoque histórico sem considerar filtro de data inicial."],
    ["Atendimentos Novos vs. Finalizados","Gráfico de linhas","Comparativo por período (diário/mensal/anual) de atendimentos novos e finalizados."],
    ["Atendimentos por Tipo de Funcionário","Gráfico de barras","Quantidade de atendimentos distribuídos por tipo/categoria de funcionário responsável."],
    ["Funcionários por Tipo",      "Gráfico de pizza",    "Distribuição percentual de funcionários por tipo/categoria."],
], [5*cm, 3.5*cm, 9*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
blist([
    "<b>Últimos 3 Anos:</b> Obtidos via GET /indices/home, campos last3YearsServicesQuantityByYear, last3YearsFinishedServicesQuantityByYear e last3yearsServicesStockByYear. Estoque = total_ano − finalizados_ano.",
    "<b>Análise filtrada:</b> Mesma lógica da Home: GET /services/quantities com query params de produto, canal, initialDate e finalDate.",
    "<b>Novos vs. Finalizados:</b> Endpoint GET /services/new_vs_finished retorna duas séries para comparação visual.",
    "<b>Por Tipo de Funcionário:</b> Endpoint GET /services/quantities/user/types agrupa atendimentos por categoria de usuário responsável.",
    "<b>Funcionários por Tipo:</b> Endpoint GET /employees/quantity/types agrupa a contagem de funcionários por tipo/função.",
])]

story.append(PageBreak())

# ── 8.3 Atendentes ───────────────────────────
story += [h2("8.3 Módulo de Atendentes"),
body("<b>Rota:</b> /dashboard/services/attendants  —  <b>Permissão:</b> A, D"),
sp(4),
h3("Objetivo"),
body("Analisar o desempenho individual de cada atendente, comparando quantidade de atendimentos ao longo do ano "
     "com opção de visualização em tabela ou gráfico, além de exibir um painel detalhado por atendente."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",           "Tipo",                "Descrição"],
    ["Filtros (produto, canal, ano)","Dropdowns / selects",
     "Permite filtrar os dados por produto, canal de atendimento e ano."],
    ["Tabela de Atendentes","Tabela paginada",    "Exibe todos os atendentes com quantidade de atendimentos, ordenável por colunas. Até 20 registros por página."],
    ["Gráfico de Atendentes","Gráfico de barras", "Visão alternativa dos dados em barras agrupadas por atendente (alternável com a tabela)."],
    ["Painel de Detalhes", "Modal/painel lateral","Ao clicar em um atendente, abre detalhes com série histórica mensal de atendimentos daquele atendente."],
    ["Busca por nome",     "Campo de texto",      "Filtra a tabela em tempo real pelo nome do atendente."],
], [4.5*cm, 3.5*cm, 9.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
blist([
    "<b>Lista de atendentes:</b> Endpoint GET /employees/quantity/year retorna a quantidade de atendimentos por funcionário/atendente, filtrado por ano e produto.",
    "<b>Detalhes do atendente:</b> Endpoint GET /employees/quantity/details/:userID retorna a série mensal de atendimentos daquele usuário.",
    "<b>Quantidade total:</b> COUNT de registros em services_info agrupados por nome_atendente e filtrados por ano e produto.",
])]

story.append(sp(8))

# ── 8.4 Clientes ─────────────────────────────
story += [h2("8.4 Módulo de Clientes"),
body("<b>Rota:</b> /dashboard/services/clients  —  <b>Permissão:</b> A, D"),
sp(4),
h3("Objetivo"),
body("Apresentar os atendimentos agrupados por cliente, com tabela paginada e ordenável e um painel de detalhes "
     "que exibe a série histórica de atendimentos por cliente."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",            "Tipo",                "Descrição"],
    ["Filtros (produto, canal, período)","Dropdowns / date pickers",
     "Filtra os dados por produto, canal e intervalo de datas."],
    ["Tabela de Clientes",  "Tabela paginada",     "Lista de clientes com quantidade de atendimentos, paginada (20 por página) e ordenável."],
    ["Gráfico de Clientes", "Gráfico de barras",   "Quantidade de atendimentos por cliente em formato de barras."],
    ["Painel de Detalhes",  "Modal/painel lateral","Ao clicar em um cliente, exibe série histórica mensal e índices específicos daquele cliente."],
    ["Busca por nome",      "Campo de texto",      "Filtra a tabela em tempo real pelo nome do cliente."],
], [4.5*cm, 3.5*cm, 9.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
blist([
    "<b>Lista de clientes:</b> Endpoint GET /services/quantities/client retorna atendimentos agrupados por cliente (campo cliente de services_info), com filtros de período, produto e canal.",
    "<b>Detalhes do cliente:</b> Endpoint GET /services/quantities/client/:clientId retorna indicadores específicos do cliente selecionado.",
])]

story.append(PageBreak())

# ── 8.5 Produtos ─────────────────────────────
story += [h2("8.5 Módulo de Produtos"),
body("<b>Rota:</b> /dashboard/services/products  —  <b>Permissão:</b> A, D"),
sp(4),
h3("Objetivo"),
body("Exibir a distribuição de atendimentos por produto, permitindo comparar o volume de uso de cada produto."),
sp(4),
h3("Elementos de Interface e Dados"),
blist([
    "<b>Gráfico de pizza ou barras:</b> Distribuição de atendimentos por produto. Obtido via GET /services/quantities/product com filtros de canal e período.",
    "<b>Cards de KPI:</b> Totais filtrados (mesma lógica do módulo de atendimentos). Obtidos via GET /services/quantities.",
    "<b>Lista de produtos:</b> Carregada via GET /products, que retorna todos os produtos ativos do catálogo.",
])]

story.append(sp(8))

# ── 8.6 RH ───────────────────────────────────
story += [h2("8.6 Módulo de Recursos Humanos (RH)"),
body("<b>Rota:</b> /dashboard/rh  —  <b>Permissão:</b> PM, D"),
sp(4),
h3("Objetivo"),
body("Consolidar os principais indicadores de gestão de pessoas: efetivo ativo, distribuição por setor e função, "
     "salário médio, afastamentos e produtividade dos desenvolvedores."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",                   "Tipo",                "Descrição"],
    ["Funcionários Ativos",        "Card KPI",            "Total de funcionários com dataDesligamento nula (ainda ativos)."],
    ["Salário Médio",              "Card KPI",            "Média salarial de todos os funcionários ativos."],
    ["Qtd. Desenvolvedores",       "Card KPI",            "Contagem de funcionários do tipo desenvolvedor."],
    ["Horas Mensais Médias (Devs)","Card KPI",            "Média da carga horária mensal dos desenvolvedores."],
    ["Distribuição por Setor",     "Gráfico de pizza",    "Quantidade de funcionários agrupados por setor (descSetor)."],
    ["Distribuição por Função",    "Gráfico de pizza",    "Quantidade de funcionários agrupados por função (descFuncao)."],
    ["Salário Médio por Setor",    "Gráfico de barras",   "Média salarial (vlrRemuneracao) agrupada por setor."],
    ["Afastamentos por Motivo",    "Gráfico de barras",   "Quantidade de afastamentos agrupados por motivo (descMovGFIPAfast)."],
    ["Admissões Mensais (12 meses)","Gráfico de linha/barras","Série de contratações agrupadas por mês nos últimos 12 meses."],
    ["Afastamentos Mensais (12 meses)","Gráfico de linha/barras","Série de afastamentos agrupados por mês nos últimos 12 meses."],
    ["OS por Dev por Mês",         "Gráfico de linhas múltiplas","Série mensal de quantidade de OSs por desenvolvedor."],
    ["Horas por Dev por Mês",      "Gráfico de linhas múltiplas","Série mensal de horas trabalhadas por desenvolvedor."],
], [5.5*cm, 3.5*cm, 8.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
body("Todos os dados são obtidos via <b>GET /indices/hr</b>. O backend executa em paralelo (Promise.all) as seguintes consultas:"),
blist([
    "<b>Funcionários Ativos:</b> COUNT de registros em employes_info onde dataDesligamento IS NULL.",
    "<b>Salário Médio:</b> AVG(vlrRemuneracao) de todos os funcionários ativos.",
    "<b>Qtd. Desenvolvedores:</b> COUNT de registros em devs onde ativo = true.",
    "<b>Horas Mensais Médias (Devs):</b> AVG(numHoraMensal) dos desenvolvedores ativos.",
    "<b>Distribuição por Setor / Função:</b> GROUP BY descSetor / descFuncao com COUNT, mapeando o resultado para {sector, quantity}.",
    "<b>Salário Médio por Setor:</b> GROUP BY descSetor com AVG(vlrRemuneracao).",
    "<b>Afastamentos por Motivo:</b> GROUP BY descMovGFIPAfast em employees_absences_info com COUNT.",
    "<b>Admissões Mensais:</b> GROUP BY mês de dataAdmissao nos últimos 12 meses com COUNT.",
    "<b>OS por Dev por Mês / Horas por Dev por Mês:</b> Consulta em services_planning agrupando por desenvolvedor e mês, calculando contagem e soma de tempoPlanejamento.",
])]

story.append(PageBreak())

# ── 8.7 Desenvolvedores ──────────────────────
story += [h2("8.7 Módulo de Desenvolvedores (DevsOverview)"),
body("<b>Rota:</b> /dashboard/developers  —  <b>Permissão:</b> D"),
sp(4),
h3("Objetivo"),
body("Monitorar a produtividade dos desenvolvedores, exibindo a quantidade de Ordens de Serviço (OSs) por "
     "desenvolvedor, a série mensal de trabalho e o status atual de cada OS em desenvolvimento."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",             "Tipo",                "Descrição"],
    ["Filtro de Produto",    "Dropdown",            "Filtra as OSs exibidas por produto/sistema."],
    ["Tabela de Devs",       "Tabela paginada",     "Lista de desenvolvedores com total de OSs, paginada e ordenável."],
    ["Busca por nome",       "Campo de texto",      "Filtra a tabela em tempo real pelo nome do desenvolvedor."],
    ["Painel de Detalhes",   "Modal/painel lateral","Ao clicar em um dev, exibe: série mensal de OSs, gráfico de linha com evolução, detalhes de cada OS."],
    ["Status das OSs",       "Tabela de status",    "Tabela com o status atual de cada OS de cada desenvolvedor (Finalizado, Em andamento, Paralisado, Backlog)."],
    ["Gráfico de Linhas",    "Gráfico de linhas",   "Série mensal de quantidade de OSs por desenvolvedor selecionado."],
], [4.5*cm, 3.5*cm, 9.5*cm]),
sp(4),
h3("Status das OSs"),
tbl([
    ["Status",        "Cor",     "Significado"],
    ["Finalizado",    "Azul",    "OS concluída com sucesso."],
    ["Paralisado",    "Vermelho","OS interrompida, aguardando ação."],
    ["Em andamento",  "Amarelo", "OS em desenvolvimento ativo."],
    ["Backlog",       "Azul-claro","OS aguardando início do desenvolvimento."],
], [3.5*cm, 2.5*cm, 11.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
blist([
    "<b>Lista de devs com OSs:</b> Endpoint GET /devs/os/quantity. Retorna todos os devs com arrays mensais de osQuantity e osTime, calculados a partir de services_planning agrupados por dev_id e mês.",
    "<b>Detalhes do dev:</b> Endpoint GET /devs/os/details/:devID retorna a série histórica filtrada de OSs do desenvolvedor, com situacaoPlanejamento, tempoPlanejamento e datas.",
    "<b>Overview do dev:</b> Endpoint GET /devs/os/details/:devID/overview retorna um resumo agregado (totais e médias) das OSs do desenvolvedor.",
    "<b>Status atual:</b> Endpoint GET /devs/os/status consulta services_planning e classifica cada OS por seu situacaoPlanejamento atual.",
])]

story.append(PageBreak())

# ── 8.8 Financeiro ───────────────────────────
story += [h2("8.8 Módulo Financeiro"),
body("<b>Rota:</b> /dashboard/financial  —  <b>Permissão:</b> D"),
sp(4),
h3("Objetivo"),
body("Controlar e comparar custos previstos vs. realizados por mês e por categoria (Viagem, Folha, Demais), "
     "exibindo o saldo financeiro atual e a evolução histórica dos gastos."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",                   "Tipo",                "Descrição"],
    ["Total Previsto",             "Card KPI",            "Soma de todos os registros com tipo = PREVISTO."],
    ["Total Realizado",            "Card KPI",            "Soma de todos os registros com tipo = REALIZADO."],
    ["Saldo Atual",                "Card KPI",            "Diferença entre Total Previsto e Total Realizado."],
    ["Previsto vs. Realizado (geral)","Gráfico de barras/linha","Comparativo mensal entre valores previstos e realizados em todas as categorias."],
    ["Previsto vs. Realizado por Categoria","Gráfico de barras agrupadas","Comparativo mensal separado por categoria (Viagem, Folha, Demais)."],
    ["Saldo Mensal",               "Gráfico de barras negativas","Evolução mensal do saldo (previsto − realizado), com barras negativas para meses de déficit."],
    ["Formulário de Lançamento",   "Formulário modal",   "Permite criar, editar e excluir registros de custo informando mês, tipo, categoria e valor."],
], [5*cm, 4*cm, 8.5*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
blist([
    "<b>Total Previsto / Realizado / Saldo:</b> Endpoint GET /custos/balance/year. Calcula SUM(valor) para cada tipo e retorna: totalPrevisto, totalRealizado, saldoAtual = totalPrevisto − totalRealizado.",
    "<b>Previsto vs. Realizado (geral):</b> Endpoint GET /custos/expectedXrealized. Retorna séries mensais de valores previstos e realizados para todos os registros, com opção de filtro por categoria.",
    "<b>Previsto vs. Realizado por Categoria:</b> Endpoint GET /custos/expectedXrealized/category. Mesmo cálculo separado por cada categoria.",
    "<b>Saldo Mensal:</b> Endpoint GET /custos/balance/monthly. Calcula o saldo por mês (previsto_mes − realizado_mes).",
    "<b>Cadastro de Custos (CRUD):</b> Endpoints POST, PUT, DELETE /custos permitem gerenciar os registros. A constraint única (mes, tipo, categoria) impede duplicatas.",
])]

story.append(PageBreak())

# ── 8.9 Fluxograma ───────────────────────────
story += [h2("8.9 Módulo de Fluxograma de Atendimentos (Flow)"),
body("<b>Rota:</b> /dashboard/flow  —  <b>Permissão:</b> D"),
sp(4),
h3("Objetivo"),
body("Exibir em tempo real a quantidade de atendimentos (OSs) em cada etapa do fluxo de trabalho, "
     "distribuídos entre Cliente, Suporte, Analista e Desenvolvimento."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",        "Tipo",                 "Descrição"],
    ["Coluna Cliente",  "Coluna de cards",      "Cards com status: Analisar para continuar e Aguardando conclusão."],
    ["Coluna Suporte",  "Coluna de cards",      "Cards com status: Cliente aguardando, Atendimento iniciado e Entregar ao cliente."],
    ["Coluna Analista", "Coluna de cards",      "Cards com status: Backlog análise, Aguardando planejamento, Aguardando teste e Teste iniciado."],
    ["Coluna Desenvolvimento","Coluna de cards","Cards com status: Backlog desenvolvimento, Desenvolvimento iniciado, Aguardando liberação teste, Aguardando produção e Desenvolvimento paralisado."],
    ["Coluna Outros",   "Coluna de cards",      "Cards com status: Concluído e Cancelado."],
    ["FlowCard",        "Card de status",       "Cada card exibe: nome do status, quantidade de OSs e percentual do total."],
], [4*cm, 3.5*cm, 10*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
body("Dados obtidos via <b>GET /services/quantities/status</b>. O backend consulta a tabela services "
     "agrupando por situacaoId e mapeia cada ID de situação para seu nome descritivo. O percentual de "
     "cada status é calculado como: (quantidade_status / total_geral) × 100. "
     "O total geral é obtido da situacaoId = −1 (que representa o total acumulado). "
     "O resultado é agrupado por responsável (cliente, suporte, analista, desenvolvimento, outros) "
     "antes de ser enviado ao frontend."),
sp(8)]

# ── 8.10 Call Center ─────────────────────────
story += [h2("8.10 Módulo de Call Center"),
body("<b>Rota:</b> /dashboard/call-center  —  <b>Permissão:</b> D"),
sp(4),
h3("Objetivo"),
body("Monitorar o volume e a qualidade das ligações telefônicas recebidas, com métricas de atendimento "
     "e série mensal por ano."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",                    "Tipo",                "Descrição"],
    ["Filtro de Ano",               "Dropdown",            "Seleciona o ano para exibição dos dados mensais."],
    ["Média Diária de Ligações",    "Card KPI",            "Média de ligações por dia no ano selecionado."],
    ["Média Diária Não Atendidas",  "Card KPI",            "Média de ligações não atendidas por dia."],
    ["Tempo Médio de Ligação",      "Card KPI",            "Duração média das ligações atendidas (em segundos)."],
    ["Ligações por Mês",            "Gráfico de barras",   "Quantidade total de ligações agrupadas por mês no ano selecionado."],
    ["Não Atendidas por Mês",       "Gráfico de barras",   "Quantidade de ligações não atendidas por mês."],
    ["Média Diária por Mês",        "Gráfico de linha",    "Evolução da média diária de ligações mês a mês."],
    ["Pizza por Canal",             "Gráfico de pizza",    "Distribuição por canal de origem das ligações."],
], [5*cm, 3.5*cm, 9*cm]),
sp(4),
h3("Cálculos e Origem dos Dados"),
body("Dados obtidos via <b>GET /calls/indices</b>. O backend consulta a tabela ligacao e retorna um objeto "
     "indexado por ano. Para cada ano, calcula:"),
blist([
    "<b>Média diária de ligações:</b> COUNT(ligacoes_do_ano) / dias_no_ano.",
    "<b>Média diária não atendidas:</b> COUNT(ligacoes com status != atendido) / dias_no_ano.",
    "<b>Tempo médio de ligação:</b> AVG(duracao) em segundos para ligações atendidas.",
    "<b>Ligações por mês:</b> COUNT agrupado por mês de data.",
    "<b>Não atendidas por mês:</b> COUNT com filtro de status não atendido, agrupado por mês.",
    "<b>Média diária por mês:</b> COUNT_mes / dias_no_mes.",
]),
body("O frontend filtra os dados do objeto recebido pelo ano selecionado no dropdown. "
     "Meses sem dados recebem quantidade 0 para manter a continuidade da série.")]

story.append(PageBreak())

# ── 8.11 Gerenciamento de Usuários ───────────
story += [h2("8.11 Módulo de Gerenciamento de Usuários"),
body("<b>Rota:</b> /admin/user-list  —  <b>Permissão:</b> D"),
sp(4),
h3("Objetivo"),
body("Permitir que administradores gerenciem os usuários da plataforma: visualizar, criar novos usuários "
     "e alterar os papéis (permissões) de usuários existentes."),
sp(4),
h3("Elementos de Interface"),
tbl([
    ["Elemento",          "Tipo",                 "Descrição"],
    ["Tabela de Usuários","Tabela com ordenação", "Lista todos os usuários cadastrados com nome, login, e-mail e papel atual."],
    ["Busca por nome",    "Campo de texto",       "Filtra a tabela em tempo real pelo nome do usuário."],
    ["Botão Criar Usuário","Botão / Modal",       "Abre formulário para criação de novo usuário com campos: nome, CPF, login, senha e papel."],
    ["Alterar Papel",     "Modal de confirmação", "Ao clicar em um usuário, permite alterar seu papel (D, SA, SM, PM, FM) via dropdown."],
], [4*cm, 3.5*cm, 10*cm]),
sp(4),
h3("Fluxo de Dados"),
blist([
    "<b>Listar usuários:</b> GET /users retorna todos os registros da tabela usuarios.",
    "<b>Criar usuário:</b> POST /users valida o body com schema Zod (novo-user-validator) e insere o registro com senha hasheada em MD5.",
    "<b>Alterar papel:</b> PATCH /users/:personID atualiza o campo permissoes do usuário identificado por pessoaID.",
    "<b>Integração com ClienteMais:</b> O componente createUser também dispara a criação do usuário no sistema ClienteMais via endpoint externo.",
])]

story.append(PageBreak())

# ══════════════════════════════════════════════
# 9. CI/CD
# ══════════════════════════════════════════════
story += [h1("9. CI/CD — Pipeline de Deploy"), hr(),
body("O projeto usa Gitea Actions para automação de build e deploy. Workflows definidos em .gitea/workflows/ "
     "de cada subprojeto. Existem dois ambientes: produção (branch main) e homologação (branch homolog)."),
sp(6),
h2("9.1 Backend — Produção (backend-main.yaml)"),
body("Ativado por push na branch <b>main</b>. Runner: prod."),
blist([
    "<b>Checkout:</b> Clona o repositório no ambiente de CI.",
    "<b>Setup Node.js 20:</b> Configura o ambiente com cache de npm.",
    "<b>Install dependencies:</b> Instala dependências com npm install.",
    "<b>Create .env:</b> Gera o arquivo .env a partir dos secrets do repositório (JWT_SECRET, senhas de banco, tokens APM).",
    "<b>rsync deploy:</b> Envia os arquivos para o servidor de produção (10.255.252.175) via SSH.",
    "<b>Deploy:</b> Via SSH — ajusta permissões (chown), executa npm run build (migrations + compilação TypeScript) e reinicia o serviço systemd node.",
]),
sp(6),
h2("9.2 Backend — Homologação (backend-homolog.yaml)"),
body("Ativado por push na branch <b>homolog</b>. Runner: homolog. Servidor alvo: 10.255.255.175. "
     "Banco de dados de homologação em 10.255.254.7. Fluxo idêntico ao de produção."),
sp(6),
h2("9.3 Frontend — Produção (frontend-main.yaml)"),
body("Ativado por push na branch <b>main</b>. Runners: prod, coplan."),
blist([
    "<b>Checkout:</b> Clona o repositório.",
    "<b>Setup Node.js 20:</b> Configura o ambiente.",
    "<b>Install dependencies:</b> npm install --legacy-peer-deps (necessário por conflitos de peer dependencies).",
    "<b>Create .env:</b> Define REACT_APP_API_URL e demais variáveis do frontend.",
    "<b>Build React:</b> npm run build — gera o bundle otimizado em /build/.",
    "<b>rsync deploy:</b> Envia o conteúdo de /build/ para /var/www/frontend no servidor de produção.",
]),
sp(6),
h2("9.4 Secrets Necessários"),
tbl([
    ["Secret",                  "Utilizado por"],
    ["JWT_SECRET",              "Backend: assinatura dos tokens JWT."],
    ["INTERNAL_BD_PASSWORD",    "Backend: senha do PostgreSQL interno."],
    ["CLIENTE_MAIS_DB_PASSWORD","Backend: senha do PostgreSQL ClienteMais."],
    ["CONSISA_DB_PASSWORD",     "Backend: senha do banco Firebird Consisa."],
    ["ELASTIC_APM_SECRET_TOKEN","Backend: token do agente APM."],
    ["DEPLOY_SSH_KEY",          "Backend e Frontend: chave SSH privada para rsync e deploy via SSH."],
], [5.5*cm, 12*cm]),
PageBreak()]

# ══════════════════════════════════════════════
# 10. INSTALAÇÃO E EXECUÇÃO LOCAL
# ══════════════════════════════════════════════
story += [h1("10. Instalação e Execução Local"), hr(),
h2("10.1 Pré-requisitos"),
blist([
    "Node.js 20.x (LTS)",
    "npm 9.x ou superior",
    "PostgreSQL 14+ (para o banco interno)",
    "Acesso de rede aos bancos externos (ClienteMais, Consisa) — necessário apenas para as integrações ETL",
    "Git",
]),
sp(8),
h2("10.2 Backend"),
mono(
"# 1. Entrar no diretório do backend\n"
"cd bi-sas-datahub-backend\n\n"
"# 2. Instalar dependências\n"
"npm install\n\n"
"# 3. Criar e preencher o arquivo de variáveis de ambiente\n"
"cp .env.example .env   # ou criar manualmente\n"
"# Preencher todas as variáveis descritas na seção 3.4\n\n"
"# 4. Executar as migrations do banco de dados\n"
"npx prisma migrate deploy\n\n"
"# 5. Gerar o Prisma Client\n"
"npx prisma generate\n\n"
"# 6. Iniciar o servidor em modo desenvolvimento\n"
"npm run dev\n\n"
"# Servidor disponível em http://localhost:3001"
),
sp(8),
h2("10.3 Frontend"),
mono(
"# 1. Entrar no diretório do frontend\n"
"cd bi-sas-datahub-frontend\n\n"
"# 2. Instalar dependências\n"
"npm install --legacy-peer-deps\n\n"
"# 3. Criar o arquivo de variáveis de ambiente\n"
"# Criar .env com as seguintes chaves:\n"
"#   REACT_APP_API_URL=http://localhost:3001/\n"
"#   REACT_APP_API_AURORA_URL=<url-da-api-aurora>\n"
"#   REACT_APP_API_TRELLO_URL=https://api.trello.com/1/\n"
"#   REACT_APP_API_TRELLO_KEY=<chave>\n"
"#   REACT_APP_API_TRELLO_TOKEN=<token>\n\n"
"# 4. Iniciar o servidor de desenvolvimento\n"
"npm start\n\n"
"# Aplicação disponível em http://localhost:3000"
),
sp(8),
h2("10.4 Build para Produção"),
mono(
"# Backend\n"
"cd bi-sas-datahub-backend\n"
"npm run build    # migrations + generate + compilação TypeScript\n"
"npm start        # inicia o servidor compilado\n\n"
"# Frontend\n"
"cd bi-sas-datahub-frontend\n"
"npm run build    # gera o bundle em /build/\n"
"# Servir os arquivos estáticos com nginx ou Apache"
),
PageBreak()]

# ══════════════════════════════════════════════
# 11. QUALIDADE E TESTES
# ══════════════════════════════════════════════
story += [h1("11. Qualidade de Código e Testes"), hr(),
h2("11.1 Padronização de Commits"),
body("O backend usa Husky + Commitlint para exigir o padrão Conventional Commits. "
     "O hook commit-msg é ativado automaticamente após npm install. Exemplos válidos:"),
mono(
"feat: adiciona endpoint de relatório por produto\n"
"fix: corrige timezone na integração de atendimentos\n"
"chore: atualiza dependência do prisma para 5.4.2\n"
"docs: documenta os endpoints da API de custos"
),
sp(6),
h2("11.2 Linting"),
body("O backend possui ESLint com @typescript-eslint/parser e @typescript-eslint/eslint-plugin "
     "para garantir boas práticas no código TypeScript."),
sp(6),
h2("11.3 Formatação"),
body("O frontend usa Prettier (.prettierrc.json): tabWidth=2, useTabs=true, semi=true, printWidth=100, "
     "trailingComma='es5'."),
sp(6),
h2("11.4 Testes"),
body("O frontend possui configuração de testes com Jest + React Testing Library (jest.config.js). "
     "Existe teste de componente em src/components/table/table.spec.js. "
     "O backend não possui suíte de testes automatizados implementada atualmente — "
     "os steps de teste nas pipelines CI/CD estão comentados."),
mono("npm test   # dentro de bi-sas-datahub-frontend/"),
PageBreak()]

# ══════════════════════════════════════════════
# 12. SEGURANÇA
# ══════════════════════════════════════════════
story += [h1("12. Segurança"), hr(),
h2("12.1 Autenticação e Autorização"),
blist([
    "Tokens JWT gerados com JWT_SECRET armazenado como secret no CI/CD e nunca exposto no código-fonte.",
    "Senhas armazenadas com hash MD5 via biblioteca md5. Recomenda-se migrar para bcrypt ou argon2 para maior segurança.",
    "Controle de acesso por papel (role) verificado no frontend com base nas permissões do token JWT decodificado.",
]),
sp(6),
h2("12.2 Variáveis de Ambiente e Secrets"),
blist([
    "Todas as credenciais (senhas de banco, chaves JWT, tokens externos) são gerenciadas como secrets no Gitea e injetadas durante o CI/CD.",
    "O arquivo .env está listado no .gitignore de ambos os projetos.",
    "Nenhuma credencial está hardcoded no código-fonte (com exceção de configurações Trello no workflow de frontend, que deveria ser migrada para secrets).",
]),
sp(6),
h2("12.3 CORS e Validação de Entrada"),
blist([
    "<b>CORS:</b> Configurado com app.use(cors()) sem restrição de origem. Em produção, recomenda-se configurar uma lista explícita de origens permitidas.",
    "<b>Validação de entrada:</b> Endpoints usam Zod e Joi para validar dados de entrada, prevenindo dados malformados.",
    "<b>Erros:</b> O middleware de erro global impede que detalhes do stack trace sejam expostos ao cliente em produção.",
]),
sp(6),
h2("12.4 Operação em Produção"),
blist([
    "<b>Serviço systemd:</b> O backend é executado como serviço node. O deploy reinicia automaticamente com sudo systemctl restart node.",
    "<b>Arquivos:</b> Backend em /var/www/backend, frontend em /var/www/frontend (servido por nginx/Apache).",
    "<b>Monitoramento:</b> Elastic APM configurado para rastreamento de erros e métricas de performance.",
    "<b>Logs de integração:</b> Endpoint GET /integrations/logs retorna histórico das execuções ETL. Erros individuais ficam em integration_error_logs.",
    "<b>Mobile:</b> O frontend inclui Capacitor, permitindo empacotar a aplicação como app Android nativo.",
])]

# ──────────────────────────────────────────────
# BUILD DO DOCUMENTO
# ──────────────────────────────────────────────
def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 7.5)
    canvas.setFillColor(colors.HexColor("#888888"))
    canvas.drawString(2.5*cm, 1.4*cm, "BI SAS DataHub — Documentação Técnica")
    canvas.drawRightString(A4[0] - 2.5*cm, 1.4*cm, f"Página {doc.page}")
    canvas.restoreState()

doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    leftMargin=2.5*cm, rightMargin=2.5*cm,
    topMargin=2.5*cm,  bottomMargin=2.2*cm,
    title="Documentação Técnica — BI SAS DataHub",
    author="BI SAS DataHub",
)
doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"PDF gerado: {OUTPUT}")
