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

# ------------------------------------------------------------------
# Estilos
# ------------------------------------------------------------------
base_styles = getSampleStyleSheet()

def make_style(name, parent="Normal", **kw):
    s = ParagraphStyle(name, parent=base_styles[parent], **kw)
    return s

H1 = make_style("H1", parent="Heading1",
    fontSize=18, spaceAfter=10, spaceBefore=20,
    textColor=colors.HexColor("#1a1a1a"), fontName="Helvetica-Bold",
    borderPad=0, leading=22)

H2 = make_style("H2", parent="Heading2",
    fontSize=14, spaceAfter=6, spaceBefore=14,
    textColor=colors.HexColor("#1a1a1a"), fontName="Helvetica-Bold", leading=18)

H3 = make_style("H3", parent="Heading3",
    fontSize=12, spaceAfter=4, spaceBefore=10,
    textColor=colors.HexColor("#333333"), fontName="Helvetica-Bold", leading=15)

BODY = make_style("Body", parent="Normal",
    fontSize=10, leading=15, spaceAfter=6,
    textColor=colors.HexColor("#1a1a1a"), alignment=TA_JUSTIFY)

MONO = make_style("Mono", parent="Normal",
    fontSize=9, leading=13, fontName="Courier",
    textColor=colors.HexColor("#333333"),
    backColor=colors.HexColor("#f4f4f4"),
    borderPad=4, spaceAfter=6)

LABEL = make_style("Label", parent="Normal",
    fontSize=9, leading=13, fontName="Helvetica-Bold",
    textColor=colors.HexColor("#555555"))

NOTE = make_style("Note", parent="Normal",
    fontSize=9, leading=13, spaceAfter=4,
    textColor=colors.HexColor("#444444"), alignment=TA_JUSTIFY)

# ------------------------------------------------------------------
# Helpers
# ------------------------------------------------------------------
def hr():
    return HRFlowable(width="100%", thickness=0.5,
                      color=colors.HexColor("#cccccc"), spaceAfter=6, spaceBefore=6)

def sp(n=6):
    return Spacer(1, n)

def h1(text):
    return Paragraph(text, H1)

def h2(text):
    return Paragraph(text, H2)

def h3(text):
    return Paragraph(text, H3)

def body(text):
    return Paragraph(text, BODY)

def mono(text):
    return Paragraph(text, MONO)

def note(text):
    return Paragraph(text, NOTE)

def label(text):
    return Paragraph(text, LABEL)

def bullet_list(items):
    li = [ListItem(Paragraph(i, NOTE), bulletColor=colors.HexColor("#333333"), leftIndent=12) for i in items]
    return ListFlowable(li, bulletType="bullet", start="•", leftIndent=12, spaceAfter=4)

def simple_table(headers, rows, col_widths=None):
    data = [headers] + rows
    t = Table(data, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#eeeeee")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1a1a1a")),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#cccccc")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#fafafa")]),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t

# ------------------------------------------------------------------
# Conteúdo
# ------------------------------------------------------------------
story = []

# ========================
# 1. VISÃO GERAL
# ========================
story.append(h1("1. Visão Geral do Sistema"))
story.append(hr())
story.append(body(
    "O <b>BI SAS DataHub</b> é uma plataforma interna de inteligência de negócios desenvolvida para a empresa Coplan. "
    "O sistema consolida dados provenientes de múltiplas fontes externas em um banco de dados central e os expõe "
    "por meio de dashboards analíticos interativos, permitindo que gestores e analistas acompanhem em tempo real "
    "indicadores de atendimento, recursos humanos, desenvolvimento de software, financeiro e relacionamento com clientes."
))
story.append(body(
    "A plataforma é composta por dois subprojetos independentes que trabalham em conjunto: um <b>backend</b> "
    "(API REST + motor de integrações) e um <b>frontend</b> (SPA React). Ambos são versionados no mesmo repositório "
    "monorepo e possuem pipelines de CI/CD próprios."
))
story.append(sp(8))

story.append(h2("1.1 Objetivos"))
story.append(bullet_list([
    "Centralizar dados de sistemas legados (ClienteMais, Consisa/Firebird, ERP de RH) em um único banco relacional.",
    "Executar processos de ETL (integração) de forma automática via agendador de tarefas (cron jobs).",
    "Fornecer uma API REST que serve os dados processados ao frontend.",
    "Oferecer dashboards visuais com gráficos, tabelas e indicadores (KPIs) para diferentes perfis de usuário.",
    "Controlar o acesso às informações por meio de um sistema de papéis (roles) e autenticação JWT.",
]))
story.append(sp(8))

story.append(h2("1.2 Estrutura do Repositório"))
story.append(body(
    "O repositório raiz (<b>sasgp-Coplan</b>) contém dois subdiretórios principais, cada um sendo um projeto Node.js independente:"
))
story.append(simple_table(
    ["Diretório", "Tipo", "Descrição"],
    [
        ["bi-sas-datahub-backend", "Backend (Node.js / TypeScript)", "API REST, motor de integrações ETL, jobs agendados e acesso ao banco de dados."],
        ["bi-sas-datahub-frontend", "Frontend (React / JavaScript)", "SPA com dashboards analíticos, controle de acesso e interface do usuário."],
    ],
    col_widths=[5*cm, 5*cm, 8*cm]
))
story.append(PageBreak())

# ========================
# 2. ARQUITETURA
# ========================
story.append(h1("2. Arquitetura"))
story.append(hr())
story.append(body(
    "O sistema segue uma arquitetura cliente-servidor em três camadas: fontes de dados externas, "
    "camada de integração/API e interface de usuário."
))
story.append(sp(6))

story.append(h2("2.1 Visão Macro"))
story.append(body(
    "As fontes de dados externas são consultadas pelo backend por meio de conexões diretas a banco de dados. "
    "Os dados são normalizados, transformados e persistidos no banco de dados interno (PostgreSQL). "
    "O frontend consome exclusivamente a API REST do backend para exibir as informações nos dashboards."
))
story.append(sp(6))

story.append(simple_table(
    ["Camada", "Tecnologia", "Responsabilidade"],
    [
        ["Fontes externas", "PostgreSQL (ClienteMais), Firebird (Consisa/ERP), MySQL (legado)", "Sistemas de origem dos dados operacionais."],
        ["Backend / API", "Node.js + Express + TypeScript", "ETL, regras de negócio, endpoints REST."],
        ["Banco interno", "PostgreSQL + Prisma ORM", "Armazena dados consolidados e processados."],
        ["Frontend", "React 18 + Redux + React Query", "Interface do usuário, dashboards, autenticação."],
        ["CI/CD", "Gitea Actions + SSH rsync", "Build, deploy automático via push para main/homolog."],
    ],
    col_widths=[4*cm, 5*cm, 9*cm]
))
story.append(sp(6))

story.append(h2("2.2 Fluxo de Dados"))
story.append(body(
    "O fluxo principal de dados segue as etapas abaixo:"
))
story.append(bullet_list([
    "<b>Agendamento:</b> O backend inicia cron jobs ao subir o servidor. Cada job verifica na tabela <i>integrations_control</i> se a integração está ativa e não está em execução.",
    "<b>Extração:</b> O job conecta ao banco externo correspondente (ClienteMais via Knex/PostgreSQL, Consisa via Firebird, ERP via MySQL) e consulta os registros alterados desde a última execução.",
    "<b>Transformação:</b> Os dados brutos são mapeados para os modelos do banco interno, realizando conversões de tipo, tratamento de nulos e normalização de campos.",
    "<b>Carga:</b> Os registros são inseridos ou atualizados (upsert) no banco PostgreSQL interno via Prisma ORM.",
    "<b>Log:</b> Ao final, um registro é gravado em <i>integration_log</i> com quantidade de sucessos, erros e status geral.",
    "<b>Consulta:</b> O frontend faz chamadas HTTP aos endpoints REST, que consultam o banco interno e retornam os dados formatados em JSON.",
]))
story.append(PageBreak())

# ========================
# 3. BACKEND
# ========================
story.append(h1("3. Backend"))
story.append(hr())

story.append(h2("3.1 Tecnologias e Dependências Principais"))
story.append(simple_table(
    ["Pacote", "Versão", "Finalidade"],
    [
        ["express", "^4.18.2", "Framework HTTP para a API REST."],
        ["prisma / @prisma/client", "^5.4.2", "ORM para acesso ao PostgreSQL interno."],
        ["knex", "^3.0.1", "Query builder para acessar bancos externos (PostgreSQL e MySQL)."],
        ["node-firebird", "^1.1.8", "Driver para banco de dados Firebird (Consisa)."],
        ["node-cron", "^3.0.3", "Agendamento de jobs de integração."],
        ["jsonwebtoken", "^9.0.2", "Geração e validação de tokens JWT."],
        ["zod", "^3.22.4", "Validação de schemas de entrada nas rotas."],
        ["joi", "^17.11.0", "Validação adicional de dados de entrada."],
        ["axios", "^1.6.7", "Requisições HTTP para APIs externas."],
        ["dayjs / moment-timezone", "—", "Manipulação e formatação de datas."],
        ["dotenv", "^16.3.1", "Gerenciamento de variáveis de ambiente."],
        ["typescript", "^5.2.2", "Tipagem estática (devDependency)."],
        ["nodemon", "^3.0.1", "Reinício automático em desenvolvimento (devDependency)."],
        ["husky + commitlint", "—", "Hooks de git e padronização de commits."],
    ],
    col_widths=[5*cm, 3*cm, 10*cm]
))
story.append(sp(8))

story.append(h2("3.2 Estrutura de Diretórios"))
story.append(mono(
"bi-sas-datahub-backend/\n"
"├── prisma/\n"
"│   ├── schema.prisma          # Definição do banco de dados\n"
"│   └── migrations/            # Histórico de migrations\n"
"└── src/\n"
"    ├── index.ts               # Ponto de entrada da aplicação\n"
"    └── app/\n"
"        ├── database/          # Conexões com bancos de dados\n"
"        ├── integrations/      # Lógica ETL de cada integração\n"
"        ├── middlewares/       # Middlewares Express\n"
"        ├── routes/            # Definição de rotas HTTP\n"
"        ├── schemas/           # Schemas de validação (Zod/Joi)\n"
"        ├── useCases/          # Casos de uso (controllers + lógica)\n"
"        ├── repositories/      # Acesso a dados (padrão Repository)\n"
"        ├── @types/            # Tipos TypeScript\n"
"        └── utils/             # Utilitários e helpers"
))
story.append(sp(8))

story.append(h2("3.3 Conexões com Bancos de Dados"))
story.append(body(
    "O backend mantém conexões com quatro bancos de dados distintos, configurados via variáveis de ambiente:"
))
story.append(simple_table(
    ["Módulo", "Banco", "Driver", "Variável de Env."],
    [
        ["internalDB (Prisma)", "PostgreSQL — banco datahub", "Prisma Client", "DATABASE_URL"],
        ["internalDB_v2 (Knex)", "PostgreSQL — banco datahub", "Knex + pg", "INTERNAL_BD_*"],
        ["clienteMaisDB", "PostgreSQL — banco clientemais", "Knex + pg", "CLIENTE_MAIS_DB_*"],
        ["consisaDbQuery", "Firebird — Consisa/ERP", "node-firebird", "CONSISA_DB_*"],
        ["externalDB (legado)", "MySQL", "Knex + mysql2", "EXTERNAL_DB_URL"],
    ],
    col_widths=[4.5*cm, 4.5*cm, 3*cm, 6*cm]
))
story.append(sp(8))

story.append(h2("3.4 Variáveis de Ambiente"))
story.append(body("O arquivo <b>.env</b> deve ser criado na raiz de <i>bi-sas-datahub-backend/</i> com as seguintes chaves:"))
story.append(simple_table(
    ["Variável", "Descrição"],
    [
        ["PORT", "Porta em que o servidor Express escuta (padrão: 3001)."],
        ["JWT_SECRET", "Chave secreta para assinar e verificar tokens JWT."],
        ["DATABASE_URL", "URL de conexão Prisma com o PostgreSQL interno (formato: postgresql://user:pass@host:port/db)."],
        ["INTERNAL_BD_HOST / PORT / NAME / USER / PASSWORD", "Parâmetros de conexão Knex com o PostgreSQL interno."],
        ["CLIENTE_MAIS_DB_HOST / PORT / DB / USER / PASSWORD", "Parâmetros de conexão com o PostgreSQL do ClienteMais."],
        ["CONSISA_DB_HOST / PORT / PATH / USER / PASSWORD", "Parâmetros de conexão com o banco Firebird (Consisa)."],
        ["EXTERNAL_DB_URL", "URL de conexão MySQL (banco legado externo)."],
        ["ELASTIC_APM_*", "Configurações do agente Elastic APM para monitoramento."],
    ],
    col_widths=[7*cm, 11*cm]
))
story.append(PageBreak())

story.append(h2("3.5 Scripts npm"))
story.append(simple_table(
    ["Comando", "Descrição"],
    [
        ["npm run dev", "Inicia o servidor em modo desenvolvimento com nodemon e ts-node (hot-reload)."],
        ["npm run build", "Executa migrations Prisma, gera o client Prisma e transpila o TypeScript para JavaScript (dist/)."],
        ["npm start", "Inicia o servidor a partir dos arquivos compilados em dist/."],
        ["npm run integrate_services", "Build + executa manualmente a integração de atendimentos."],
        ["npm run integrate_employees_info", "Build + executa manualmente a integração de funcionários (ERP)."],
        ["npm run integrate_users", "Build + executa manualmente a integração de usuários."],
        ["npm run integrate_tramites", "Build + executa manualmente a integração de trâmites."],
        ["npm run integrate_employees", "Build + executa manualmente a integração de funcionários do ClienteMais."],
        ["npm run integrate_calls", "Build + executa manualmente a integração de ligações."],
        ["npm run integrate-all", "Executa todas as integrações em sequência."],
    ],
    col_widths=[6*cm, 12*cm]
))
story.append(PageBreak())

# ========================
# 4. API REST - ENDPOINTS
# ========================
story.append(h1("4. API REST — Endpoints"))
story.append(hr())
story.append(body(
    "Todos os endpoints respondem em JSON. A porta padrão em desenvolvimento é <b>3001</b> "
    "e em produção é <b>3000</b>. O timezone do servidor é fixado em <b>America/Cuiaba</b> (UTC-4)."
))
story.append(sp(8))

story.append(h2("4.1 Autenticação e Usuários"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["POST", "/users/login", "Autentica um usuário. Body: { login, password }. Retorna token JWT e dados do usuário."],
        ["GET", "/users", "Lista todos os usuários cadastrados."],
        ["POST", "/users", "Cria um novo usuário. Body conforme schema de validação (new-user-validator)."],
        ["PATCH", "/users/:personID", "Altera as permissões (role) de um usuário específico."],
        ["GET", "/whatsapp/webhook", "Webhook de verificação do WhatsApp (retorna hub.challenge)."],
        ["POST", "/whatsapp/webhook", "Recebe eventos de mensagens do WhatsApp."],
    ],
    col_widths=[2*cm, 5.5*cm, 10.5*cm]
))
story.append(sp(8))

story.append(h2("4.2 Atendimentos (Services)"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["GET", "/indices/home", "Retorna KPIs da tela principal: total de atendimentos, médias, etc."],
        ["GET", "/services/new_vs_finished", "Série temporal comparando atendimentos novos vs. finalizados."],
        ["GET", "/services/quantities", "Quantidades agregadas de atendimentos por período."],
        ["GET", "/services/quantities/year", "Atendimentos agrupados por ano."],
        ["GET", "/services/quantities/product", "Atendimentos agrupados por produto."],
        ["GET", "/services/quantities/channel", "Atendimentos agrupados por canal de atendimento."],
        ["GET", "/services/quantities/client", "Atendimentos agrupados por cliente."],
        ["GET", "/services/quantities/client/:clientId", "Índices de atendimento de um cliente específico."],
        ["GET", "/services/quantities/status", "Funil de status dos atendimentos (fluxograma)."],
        ["GET", "/services/quantities/user/types", "Atendimentos agrupados por tipo de usuário."],
    ],
    col_widths=[2*cm, 7*cm, 9*cm]
))
story.append(sp(8))

story.append(h2("4.3 Recursos Humanos (HR)"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["GET", "/indices/hr", "KPIs de RH: total de funcionários, afastamentos, distribuição por departamento."],
        ["GET", "/indices/employees", "Índices consolidados de funcionários."],
        ["GET", "/employees/quantity/year", "Quantidade de atendimentos por funcionário por ano."],
        ["GET", "/employees/quantity/details/:userID", "Detalhes de atendimentos de um funcionário específico."],
        ["GET", "/employees/quantity/types", "Distribuição de funcionários por tipo/categoria."],
    ],
    col_widths=[2*cm, 7*cm, 9*cm]
))
story.append(sp(8))

story.append(h2("4.4 Desenvolvedores (Devs)"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["GET", "/devs/os/quantity", "Quantidade de Ordens de Serviço (OS) por desenvolvedor."],
        ["GET", "/devs/os/details/:devID", "Detalhes das OSs de um desenvolvedor específico (versão v2)."],
        ["GET", "/devs/os/details/:devID/overview", "Visão geral (overview) das OSs de um desenvolvedor (versão v2)."],
        ["GET", "/devs/os/status", "Status atual das OSs de todos os desenvolvedores."],
    ],
    col_widths=[2*cm, 7.5*cm, 8.5*cm]
))
story.append(sp(8))

story.append(h2("4.5 Ligações (Calls)"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["GET", "/calls/indices", "Índices e métricas do call center (quantidade, duração média, etc.)."],
    ],
    col_widths=[2*cm, 5*cm, 11*cm]
))
story.append(sp(8))

story.append(h2("4.6 Custos (Financeiro)"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["POST", "/custos", "Cria um novo registro de custo. Body: { mes, tipo, categoria, valor }."],
        ["GET", "/custos", "Lista todos os registros de custo."],
        ["PUT", "/custos", "Atualiza um registro de custo existente."],
        ["DELETE", "/custos", "Remove um registro de custo."],
        ["GET", "/custos/balance/year", "Saldo anual (previsto vs. realizado)."],
        ["GET", "/custos/expectedXrealized", "Comparativo geral de custos previstos vs. realizados."],
        ["GET", "/custos/expectedXrealized/category", "Comparativo por categoria (Viagem, Folha, Demais)."],
        ["GET", "/custos/balance/monthly", "Saldo mensal por período."],
    ],
    col_widths=[2*cm, 6.5*cm, 9.5*cm]
))
story.append(sp(8))

story.append(h2("4.7 Produtos e Integrações"))
story.append(simple_table(
    ["Método", "Rota", "Descrição"],
    [
        ["GET", "/products", "Lista todos os produtos cadastrados no sistema."],
        ["GET", "/integrations/logs", "Retorna o histórico de execuções das integrações ETL."],
    ],
    col_widths=[2*cm, 5*cm, 11*cm]
))
story.append(sp(8))

story.append(h2("4.8 Tratamento de Erros"))
story.append(body(
    "O middleware <b>errorMiddleware</b> intercepta todas as exceções não tratadas. "
    "Erros de negócio (instâncias de <i>ApiError</i>) retornam o statusCode e internalCode definidos. "
    "Erros inesperados retornam HTTP 500 com a mensagem genérica <i>\"Ops! Ocorreu um erro interno no servidor!\"</i>. "
    "O formato padrão de resposta de erro é:"
))
story.append(mono('{ "message": "...", "statusCode": 500, "internalCode": 9999 }'))
story.append(PageBreak())

# ========================
# 5. MODELO DE DADOS
# ========================
story.append(h1("5. Modelo de Dados"))
story.append(hr())
story.append(body(
    "O banco de dados interno usa <b>PostgreSQL</b> com schema gerenciado pelo <b>Prisma ORM</b>. "
    "Abaixo estão as entidades principais e seus campos relevantes."
))
story.append(sp(6))

story.append(h2("5.1 Entidades Principais"))

# services
story.append(h3("services"))
story.append(body("Registros de atendimentos sincronizados do ClienteMais."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["id (PK)", "Int", "ID do atendimento no sistema de origem."],
        ["source", "String?", "Sistema de origem do atendimento."],
        ["setor / setorId", "String / Int", "Setor responsável pelo atendimento."],
        ["agente / agenteId", "String / Int", "Agente que realizou o atendimento."],
        ["cliente / clienteId", "String / Int", "Cliente atendido."],
        ["tipo", "String?", "Tipo do atendimento."],
        ["data / dataFim", "DateTime?", "Data de abertura e encerramento."],
        ["situacao / situacaoDesc", "String?", "Status e descrição do status."],
        ["nota", "Int?", "Nota de avaliação do atendimento."],
        ["duracao / espera", "Int?", "Duração total e tempo de espera (em segundos)."],
        ["dataIntegracao", "DateTime", "Data em que o registro foi integrado."],
    ],
    col_widths=[5*cm, 2.5*cm, 10.5*cm]
))
story.append(sp(6))

# services_info
story.append(h3("services_info"))
story.append(body("Informações complementares dos atendimentos (dados do ClienteMais)."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["id (PK)", "String", "ID do atendimento (texto)."],
        ["nomeAtendente / usuarioID", "String / Int", "Atendente responsável."],
        ["cpfCnpj", "String?", "CPF/CNPJ do cliente."],
        ["dataAtendimento / dataFinalizacao", "DateTime?", "Datas de abertura e encerramento."],
        ["situacaoAtendimento(ID)", "String / Int", "Status do atendimento."],
        ["tempoAtendimento / tempoAtendimentoInt", "String / Float", "Duração formatada e em horas decimais."],
        ["atendimentoNota", "Float?", "Avaliação do atendimento."],
        ["canalAtendimento(ID)", "String / Int", "Canal utilizado (chat, telefone, etc.)."],
        ["produto / produtoID", "String / Int", "Produto relacionado ao atendimento."],
        ["vinculadoPor / analisePor / desenvolvimentoPor", "Int?", "Usuários em cada etapa do fluxo."],
    ],
    col_widths=[6*cm, 2.5*cm, 9.5*cm]
))
story.append(sp(6))

# tramite
story.append(h3("tramite"))
story.append(body("Histórico de ações/trâmites de cada atendimento."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["id (PK)", "Int", "ID do trâmite."],
        ["serviceInfoId", "String", "FK para services_info."],
        ["mensagem", "String?", "Texto da mensagem no trâmite."],
        ["tramiteAcao", "TramiteAcao (enum)", "Ação realizada (CRIADO, APROVADO, CANCELADO, etc.)."],
        ["dataTramite", "DateTime", "Data em que a ação ocorreu."],
        ["usuarioTramite", "Int?", "ID do usuário que realizou a ação."],
    ],
    col_widths=[5.5*cm, 4*cm, 8.5*cm]
))
story.append(sp(6))

# usuarios
story.append(h3("usuarios"))
story.append(body("Usuários do sistema BI (autenticação e controle de acesso)."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["pessoaID (PK)", "String (UUID)", "Identificador único do usuário na plataforma."],
        ["login", "String (unique)", "Login de acesso (e-mail ou nome de usuário)."],
        ["senha", "String", "Senha armazenada com hash MD5."],
        ["permissoes", "String", "Código do papel do usuário (D, SA, SM, PM, FM)."],
        ["ativo", "Boolean", "Indica se o usuário está ativo."],
        ["usuarioID", "Int?", "ID correspondente no ClienteMais."],
        ["nomePessoa / email / cpfCnpj", "String?", "Dados pessoais do usuário."],
    ],
    col_widths=[5*cm, 3.5*cm, 9.5*cm]
))
story.append(sp(6))

story.append(h3("devs"))
story.append(body("Desenvolvedores cadastrados, sincronizados com o ClienteMais."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["pessoaID (PK)", "Int", "ID da pessoa no sistema de origem."],
        ["usuarioID (unique)", "Int", "ID do usuário no ClienteMais."],
        ["nome / email / cpfCnpj", "String?", "Dados do desenvolvedor."],
        ["ativo", "Boolean?", "Indica se o desenvolvedor está ativo."],
    ],
    col_widths=[4*cm, 2.5*cm, 11.5*cm]
))
story.append(sp(6))

story.append(h3("employes_info"))
story.append(body("Informações completas de funcionários, oriundas do ERP de RH."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["id (PK)", "String (UUID)", "Identificador interno gerado automaticamente."],
        ["codEmpregado (unique)", "Int?", "Código do empregado no ERP."],
        ["nomeEmpregado", "String?", "Nome completo."],
        ["codEmpresa / codFilial", "Int?", "Empresa e filial do vínculo."],
        ["codDepartamento / descDepartamento", "Int / String", "Departamento do funcionário."],
        ["dataAdmissao / dataDesligamento", "DateTime?", "Datas de entrada e saída."],
        ["vlrRemuneracao", "Float?", "Salário do empregado."],
        ["numHoraSemanal / numHoraMensal", "Float?", "Carga horária contratada."],
        ["descMotivoRecisao", "String?", "Motivo do desligamento, quando aplicável."],
    ],
    col_widths=[5.5*cm, 3*cm, 9.5*cm]
))
story.append(sp(6))

story.append(h3("employees_absences_info"))
story.append(body("Registros de afastamentos de funcionários (dados do ERP)."))
story.append(simple_table(
    ["Campo", "Descrição"],
    [
        ["codEmpregado", "Código do funcionário afastado."],
        ["dataInicioAfast / dataFimAfast", "Período do afastamento."],
        ["descMotivoAfast", "Motivo descritivo do afastamento."],
        ["descSituacao", "Situação atual do afastamento."],
        ["nrCid", "CID (Classificação Internacional de Doenças)."],
        ["tpAcidenteTransito", "Indica se é afastamento por acidente de trânsito."],
    ],
    col_widths=[6*cm, 12*cm]
))
story.append(sp(6))

story.append(h3("custo"))
story.append(body("Registros de custos financeiros (previstos e realizados)."))
story.append(simple_table(
    ["Campo", "Tipo", "Descrição"],
    [
        ["id (PK)", "Int (autoincrement)", "Identificador do custo."],
        ["mes", "String", "Mês de referência (formato: YYYY-MM ou MM/YYYY)."],
        ["tipo", "CustoTipo (enum)", "PREVISTO ou REALIZADO."],
        ["categoria", "CustoCategoria (enum)", "VIAGEM, FOLHA ou DEMAIS."],
        ["valor", "Float", "Valor monetário do custo."],
    ],
    col_widths=[4*cm, 3.5*cm, 10.5*cm]
))
story.append(sp(6))

story.append(h3("integration_log / integrations_control"))
story.append(body(
    "Tabelas de controle e auditoria das integrações ETL."
))
story.append(simple_table(
    ["Tabela", "Campos principais", "Finalidade"],
    [
        ["integration_log", "process, status, startTime, endTime, successQuantity, failQuantity, errorMessage", "Registro histórico de cada execução de integração."],
        ["integrations_control", "integration (unique), lastRunDate, isRunning, isActive", "Estado atual de cada integração (ativa, em execução, data da última rodada)."],
        ["integration_error_logs", "registerID, process, message, createdAt", "Log detalhado de registros que falharam na integração."],
    ],
    col_widths=[4.5*cm, 7*cm, 6.5*cm]
))
story.append(PageBreak())

# ========================
# 6. MOTOR DE INTEGRAÇÕES
# ========================
story.append(h1("6. Motor de Integrações (ETL)"))
story.append(hr())
story.append(body(
    "O motor de integrações é responsável por sincronizar dados dos sistemas externos com o banco interno. "
    "Cada integração é um módulo TypeScript independente que implementa a lógica de extração, transformação e carga (ETL). "
    "Os jobs são iniciados automaticamente junto ao servidor via <b>node-cron</b>."
))
story.append(sp(8))

story.append(h2("6.1 Integrações Disponíveis"))
story.append(simple_table(
    ["Processo (enum)", "Módulo", "Fonte de Dados", "Descrição"],
    [
        ["SERVICES_SYNC", "integrate-services.ts", "ClienteMais (PostgreSQL)", "Sincroniza atendimentos online da tabela atendimento.atendimento_online."],
        ["DEV_INFO_SYNC", "integrate-dev-info.ts", "ClienteMais (PostgreSQL)", "Sincroniza informações de planejamento de desenvolvimento (dev_atendimento_info)."],
        ["DEVS_SYNC", "integrate-devs.ts", "ClienteMais (PostgreSQL)", "Sincroniza o cadastro de desenvolvedores."],
        ["COPLAN_CLIENTS_SYNC", "integrate-coplan-client.ts", "ClienteMais (PostgreSQL)", "Sincroniza o cadastro de clientes Coplan."],
        ["EMPLOYEES_CLIENTEMAIS_SYNC", "integrate-employees-clientemais.ts", "ClienteMais (PostgreSQL)", "Sincroniza funcionários a partir do ClienteMais."],
        ["USERS_SYNC", "integrate-users.ts", "ClienteMais (PostgreSQL)", "Sincroniza usuários do sistema."],
        ["TRAMITE_SYNC", "integrate-tramite.ts", "ClienteMais (PostgreSQL)", "Sincroniza o histórico de trâmites dos atendimentos."],
        ["SERVICES_PLANNING_SYNC", "integrate-services-planning.ts", "ClienteMais (PostgreSQL)", "Sincroniza o planejamento de serviços."],
        ["CALL_SYNC", "integrate-cxpress-calls.ts", "Externo (MySQL/API)", "Sincroniza registros de ligações do call center."],
        ["ABSENCES_INFO_SYNC", "integrate-absences-info.ts", "ERP (Firebird/Consisa)", "Sincroniza afastamentos de funcionários do ERP."],
        ["PRODUCTS_SYNC", "integrate-products.ts", "ClienteMais (PostgreSQL)", "Sincroniza o catálogo de produtos."],
    ],
    col_widths=[4.5*cm, 4.5*cm, 4*cm, 5*cm]
))
story.append(sp(8))

story.append(h2("6.2 Mecanismo de Controle"))
story.append(body(
    "Cada integração verifica antes de executar:"
))
story.append(bullet_list([
    "<b>isActive:</b> Se a integração está habilitada na tabela <i>integrations_control</i>. Integrações desativadas não são executadas.",
    "<b>isRunning:</b> Se já existe uma execução em andamento. Evita execuções concorrentes do mesmo processo.",
    "<b>lastRunDate:</b> Data da última execução bem-sucedida. Usada como ponto de partida incremental para buscar apenas registros alterados desde então.",
]))
story.append(body(
    "Ao iniciar, a integração seta <i>isRunning = true</i>. Ao finalizar (com sucesso ou erro), seta <i>isRunning = false</i> "
    "e atualiza <i>lastRunDate</i>. Em caso de sucesso, cria um <i>integration_log</i> com status SUCCESS. "
    "Em caso de erro fatal, cria o log com status ERROR e registra a mensagem de exceção."
))
story.append(PageBreak())

# ========================
# 7. FRONTEND
# ========================
story.append(h1("7. Frontend"))
story.append(hr())

story.append(h2("7.1 Tecnologias e Dependências Principais"))
story.append(simple_table(
    ["Pacote", "Descrição"],
    [
        ["React 18", "Biblioteca principal para construção da interface."],
        ["React Router DOM v6", "Roteamento client-side da SPA."],
        ["Redux + @reduxjs/toolkit", "Gerenciamento de estado global (configurações de tema)."],
        ["React Query v3", "Cache e sincronização de dados assíncronos com a API."],
        ["Axios", "Cliente HTTP para consumir a API REST do backend."],
        ["ApexCharts + react-apexcharts", "Biblioteca de gráficos interativos (linhas, barras, pizza, etc.)."],
        ["Bootstrap 5 + react-bootstrap", "Sistema de layout e componentes UI."],
        ["styled-components", "Estilização de componentes com CSS-in-JS."],
        ["FullCalendar", "Componente de calendário para visualização de datas."],
        ["jwt-decode", "Decodificação de tokens JWT no cliente."],
        ["react-hook-form + yup", "Gerenciamento e validação de formulários."],
        ["sweetalert2", "Modais de confirmação e notificações."],
        ["react-hot-toast", "Notificações toast."],
        ["dayjs", "Manipulação e formatação de datas."],
        ["Capacitor", "Wrapper para empacotamento como aplicativo Android (mobile)."],
    ],
    col_widths=[6*cm, 12*cm]
))
story.append(sp(8))

story.append(h2("7.2 Estrutura de Diretórios"))
story.append(mono(
"bi-sas-datahub-frontend/\n"
"└── src/\n"
"    ├── api/            # Instâncias axios (api, apiTrello, apiAurora)\n"
"    ├── assets/         # Imagens, ícones, animações Lottie, SCSS\n"
"    ├── components/     # Componentes reutilizáveis (tabelas, gráficos, cards...)\n"
"    ├── contexts/       # Context API (autenticação)\n"
"    ├── hooks/          # Hooks customizados\n"
"    ├── layouts/        # Layouts de página (Default, DualCompact)\n"
"    ├── router/         # Definição de rotas da aplicação\n"
"    ├── store/          # Redux store (configurações de tema)\n"
"    ├── utils/          # Dados de gráficos, tipos, utilitários\n"
"    └── views/          # Páginas da aplicação (dashboards, auth, docs)"
))
story.append(sp(8))

story.append(h2("7.3 Variáveis de Ambiente"))
story.append(simple_table(
    ["Variável", "Descrição"],
    [
        ["REACT_APP_API_URL", "URL base da API REST do backend (ex.: https://bi-api.gp.srv.br/)."],
        ["REACT_APP_API_AURORA_URL", "URL da API Aurora (integração de WhatsApp/chatbot)."],
        ["REACT_APP_API_TRELLO_URL", "URL base da API do Trello."],
        ["REACT_APP_API_TRELLO_KEY", "Chave de API do Trello."],
        ["REACT_APP_API_TRELLO_TOKEN", "Token de autenticação do Trello."],
    ],
    col_widths=[7*cm, 11*cm]
))
story.append(sp(8))

story.append(h2("7.4 Autenticação"))
story.append(body(
    "A autenticação é gerenciada pelo <b>AuthContext</b> (<i>src/contexts/auth.js</i>). "
    "O token JWT retornado pelo endpoint <i>POST /users/login</i> é armazenado no <b>localStorage</b> "
    "sob a chave <i>@datahub-token</i>. O contexto expõe as funções <b>login</b>, <b>logout</b>, "
    "<b>getToken</b> e o estado <b>isLogged</b> para os componentes filhos."
))
story.append(body(
    "O hook <b>useAuth</b> (<i>src/hooks/useAuth.js</i>) é o ponto de consumo do contexto nos componentes. "
    "Nas rotas protegidas, o token é injetado no header <i>Authorization: Bearer &lt;token&gt;</i> das requisições."
))
story.append(PageBreak())

story.append(h2("7.5 Roteamento e Permissões"))
story.append(body(
    "O roteamento é definido em <i>src/router/default-router.js</i> usando React Router DOM v6. "
    "Cada rota possui o campo <b>permission</b> que restringe o acesso por papel de usuário."
))
story.append(simple_table(
    ["Papel (Código)", "Nome", "Acesso Principal"],
    [
        ["D", "Diretor", "Acesso total a todos os dashboards."],
        ["SA", "Analista de Suporte", "Dashboard principal e indicadores de atendimento."],
        ["SM", "Gerente de Suporte", "Dashboard principal e indicadores de atendimento."],
        ["PM", "Gerente de Pessoas", "Dashboard principal + módulo RH."],
        ["FM", "Gerente Financeiro", "Dashboard principal + módulo Financeiro."],
    ],
    col_widths=[3*cm, 5*cm, 10*cm]
))
story.append(sp(8))

story.append(h2("7.6 Dashboards Disponíveis"))
story.append(simple_table(
    ["Rota", "Página", "Permissão"],
    [
        ["/", "Dashboard principal (home com KPIs gerais)", "D, SA, SM, FM"],
        ["/dashboard/services", "Visão geral de atendimentos", "PM, D"],
        ["/dashboard/services/attendants", "Detalhe por atendente", "A, D"],
        ["/dashboard/services/clients", "Detalhe por cliente", "A, D"],
        ["/dashboard/services/products", "Detalhe por produto", "A, D"],
        ["/dashboard/rh", "Módulo de Recursos Humanos", "PM, D"],
        ["/dashboard/developers", "Visão geral de desenvolvedores", "D"],
        ["/dashboard/productivity", "Produtividade geral", "D"],
        ["/dashboard/financial", "Módulo financeiro (custos)", "D"],
        ["/dashboard/flow", "Fluxograma de atendimentos", "D"],
        ["/dashboard/call-center", "Visão geral do call center", "D"],
        ["/admin/user-list", "Gerenciamento de usuários", "D"],
    ],
    col_widths=[6.5*cm, 6.5*cm, 5*cm]
))
story.append(sp(8))

story.append(h2("7.7 Componentes Principais"))
story.append(simple_table(
    ["Componente", "Localização", "Descrição"],
    [
        ["DataTable", "components/dataTable/", "Tabela de dados com paginação e ordenação."],
        ["Card / CardWithGrowth", "components/card/, components/cardWithGrowth/", "Cards de KPI com indicador de crescimento."],
        ["AttendantsChart", "components/attendantsChart/", "Gráfico de atendimentos por atendente."],
        ["PiechartCard", "components/piechartCard/", "Card com gráfico de pizza."],
        ["FlowCard", "components/flowCard/", "Card de status para o fluxograma."],
        ["DevStatusTable", "components/devStatusTable/", "Tabela de status das OSs de desenvolvedores."],
        ["ServicesByYear", "components/servicesByYear/", "Gráfico de atendimentos por ano."],
        ["ExpectedXRealMonth", "components/ExpectedXRealMonth/", "Comparativo previsto vs. realizado mensal."],
        ["SearchBox / SearchBoxServer", "components/searchbox/, components/searchboxServer/", "Campos de busca local e server-side."],
        ["Loader / LoadingPage", "components/Loader.js, components/loadingPage/", "Estados de carregamento."],
        ["LazyPage", "components/lazyPage/", "Wrapper para carregamento lazy das páginas."],
    ],
    col_widths=[4.5*cm, 5.5*cm, 8*cm]
))
story.append(PageBreak())

# ========================
# 8. CI/CD
# ========================
story.append(h1("8. CI/CD — Pipeline de Deploy"))
story.append(hr())
story.append(body(
    "O projeto utiliza <b>Gitea Actions</b> para automação de build e deploy. "
    "Os workflows são definidos em arquivos YAML nos diretórios <i>.gitea/workflows/</i> "
    "de cada subprojeto. Existem dois ambientes: <b>produção</b> (branch main) e <b>homologação</b> (branch homolog)."
))
story.append(sp(8))

story.append(h2("8.1 Backend — Pipeline de Produção (backend-main.yaml)"))
story.append(body("Ativado por push na branch <b>main</b>. Runner: <i>prod</i>."))
story.append(bullet_list([
    "<b>Checkout:</b> Clona o repositório.",
    "<b>Setup Node.js 20:</b> Configura o ambiente com cache de npm.",
    "<b>Install dependencies:</b> Instala dependências com npm install (inclui husky global).",
    "<b>Create .env:</b> Gera o arquivo .env com as variáveis de ambiente a partir dos secrets do repositório (JWT_SECRET, senhas de banco, APM tokens).",
    "<b>rsync deploy:</b> Envia os arquivos para o servidor de produção (10.255.252.175) via SSH usando rsync.",
    "<b>Deploy to production:</b> Via SSH: ajusta permissões (chown), executa npm run build (migrations + compilação TypeScript) e reinicia o serviço systemd node.",
]))
story.append(sp(6))

story.append(h2("8.2 Backend — Pipeline de Homologação (backend-homolog.yaml)"))
story.append(body("Ativado por push na branch <b>homolog</b>. Runner: <i>homolog</i>. Servidor alvo: <i>10.255.255.175</i>. Segue o mesmo fluxo de produção com banco de dados de homologação (<i>10.255.254.7</i>)."))
story.append(sp(6))

story.append(h2("8.3 Frontend — Pipeline de Produção (frontend-main.yaml)"))
story.append(body("Ativado por push na branch <b>main</b>. Runner: <i>prod, coplan</i>."))
story.append(bullet_list([
    "<b>Checkout:</b> Clona o repositório.",
    "<b>Setup Node.js 20:</b> Configura o ambiente.",
    "<b>Install dependencies:</b> npm install --legacy-peer-deps (necessário por conflitos de dependências peer).",
    "<b>Create .env:</b> Define REACT_APP_API_URL e demais variáveis de ambiente do frontend.",
    "<b>Build React:</b> npm run build — gera o bundle otimizado em <i>/build/</i>.",
    "<b>rsync deploy:</b> Envia o conteúdo de <i>/build/</i> para <i>/var/www/frontend</i> no servidor de produção.",
]))
story.append(sp(8))

story.append(h2("8.4 Secrets Necessários"))
story.append(simple_table(
    ["Secret", "Utilizado por"],
    [
        ["JWT_SECRET", "Backend: assinatura dos tokens JWT."],
        ["INTERNAL_BD_PASSWORD", "Backend: senha do PostgreSQL interno."],
        ["CLIENTE_MAIS_DB_PASSWORD", "Backend: senha do PostgreSQL ClienteMais."],
        ["CONSISA_DB_PASSWORD", "Backend: senha do banco Firebird Consisa."],
        ["ELASTIC_APM_SECRET_TOKEN", "Backend: token do agente APM."],
        ["DEPLOY_SSH_KEY", "Backend e Frontend: chave SSH privada para rsync e SSH deploy."],
    ],
    col_widths=[6*cm, 12*cm]
))
story.append(PageBreak())

# ========================
# 9. INSTALAÇÃO E EXECUÇÃO
# ========================
story.append(h1("9. Instalação e Execução Local"))
story.append(hr())

story.append(h2("9.1 Pré-requisitos"))
story.append(bullet_list([
    "Node.js 20.x (LTS)",
    "npm 9.x ou superior",
    "PostgreSQL 14+ (para o banco interno)",
    "Acesso de rede aos bancos externos (ClienteMais, Consisa) — necessário para as integrações",
    "Git",
]))
story.append(sp(8))

story.append(h2("9.2 Configuração do Backend"))
story.append(body("Execute os seguintes comandos a partir da raiz do repositório:"))
story.append(mono(
"# 1. Entrar no diretório do backend\n"
"cd bi-sas-datahub-backend\n\n"
"# 2. Instalar dependências\n"
"npm install\n\n"
"# 3. Criar o arquivo de variáveis de ambiente\n"
"cp .env.example .env   # (ou criar manualmente)\n"
"# Preencher todas as variáveis descritas na seção 3.4\n\n"
"# 4. Executar as migrations do banco de dados\n"
"npx prisma migrate deploy\n\n"
"# 5. Gerar o Prisma Client\n"
"npx prisma generate\n\n"
"# 6. Iniciar o servidor em modo desenvolvimento\n"
"npm run dev\n\n"
"# O servidor estará disponível em http://localhost:3001"
))
story.append(sp(8))

story.append(h2("9.3 Configuração do Frontend"))
story.append(mono(
"# 1. Entrar no diretório do frontend\n"
"cd bi-sas-datahub-frontend\n\n"
"# 2. Instalar dependências\n"
"npm install --legacy-peer-deps\n\n"
"# 3. Criar o arquivo de variáveis de ambiente\n"
"# Criar .env com:\n"
"#   REACT_APP_API_URL=http://localhost:3001/\n"
"#   REACT_APP_API_AURORA_URL=<url-da-api-aurora>\n"
"#   REACT_APP_API_TRELLO_URL=https://api.trello.com/1/\n"
"#   REACT_APP_API_TRELLO_KEY=<chave>\n"
"#   REACT_APP_API_TRELLO_TOKEN=<token>\n\n"
"# 4. Iniciar o servidor de desenvolvimento\n"
"npm start\n\n"
"# A aplicação estará disponível em http://localhost:3000"
))
story.append(sp(8))

story.append(h2("9.4 Build para Produção"))
story.append(mono(
"# Backend\n"
"cd bi-sas-datahub-backend\n"
"npm run build         # migrations + generate + tsc\n"
"npm start             # inicia o servidor compilado\n\n"
"# Frontend\n"
"cd bi-sas-datahub-frontend\n"
"npm run build         # gera o bundle em /build/\n"
"# Servir os arquivos estáticos com nginx/apache"
))
story.append(PageBreak())

# ========================
# 10. QUALIDADE E TESTES
# ========================
story.append(h1("10. Qualidade de Código e Testes"))
story.append(hr())

story.append(h2("10.1 Padronização de Commits"))
story.append(body(
    "O backend utiliza <b>Husky</b> + <b>Commitlint</b> para garantir que todas as mensagens de commit "
    "sigam o padrão <b>Conventional Commits</b> (<i>@commitlint/config-conventional</i>). "
    "O hook <i>commit-msg</i> é ativado automaticamente após o <i>npm install</i> ("
    "<i>prepare: husky install</i>). Exemplos de commits válidos:"
))
story.append(mono(
"feat: adiciona endpoint de relatório por produto\n"
"fix: corrige timezone na integração de atendimentos\n"
"chore: atualiza dependência do prisma para 5.4.2\n"
"docs: documenta os endpoints da API de custos"
))
story.append(sp(8))

story.append(h2("10.2 Linting (Backend)"))
story.append(body(
    "O backend possui configuração de <b>ESLint</b> com o parser <i>@typescript-eslint/parser</i> "
    "e o plugin <i>@typescript-eslint/eslint-plugin</i> para garantir boas práticas de código TypeScript."
))
story.append(sp(8))

story.append(h2("10.3 Formatação (Frontend)"))
story.append(body(
    "O frontend utiliza <b>Prettier</b> com configuração definida em <i>.prettierrc.json</i> "
    "para manter a consistência de formatação do código JavaScript/React."
))
story.append(sp(8))

story.append(h2("10.4 Testes"))
story.append(body(
    "O frontend possui configuração de testes com <b>Jest</b> + <b>React Testing Library</b> "
    "(<i>jest.config.js</i> e <i>src/setupTests.js</i>). Existe um teste de componente para o "
    "componente <i>Table</i> (<i>src/components/table/table.spec.js</i>). Os testes são executados com:"
))
story.append(mono("npm test   # dentro de bi-sas-datahub-frontend/"))
story.append(body(
    "O backend não possui suíte de testes automatizados no momento. "
    "Os steps de testes nas pipelines CI/CD estão comentados, indicando que a área está planejada para expansão futura."
))
story.append(PageBreak())

# ========================
# 11. SEGURANÇA
# ========================
story.append(h1("11. Considerações de Segurança"))
story.append(hr())

story.append(h2("11.1 Autenticação e Autorização"))
story.append(bullet_list([
    "Os tokens JWT são gerados com a chave <i>JWT_SECRET</i> armazenada como secret no CI/CD e nunca exposta no código.",
    "As senhas de usuários são armazenadas com hash MD5 (via biblioteca <i>md5</i>). Recomenda-se migrar para bcrypt/argon2 para maior segurança.",
    "O controle de acesso por papel (role) é verificado no frontend por meio das permissões associadas ao token decodificado.",
]))
story.append(sp(6))

story.append(h2("11.2 Variáveis de Ambiente e Secrets"))
story.append(bullet_list([
    "Todas as credenciais (senhas de banco, chaves JWT, tokens externos) são gerenciadas como secrets no Gitea e injetadas como variáveis de ambiente durante o CI/CD.",
    "O arquivo <i>.env</i> está listado no <i>.gitignore</i> de ambos os projetos.",
    "Nenhuma credencial é hardcoded no código-fonte.",
]))
story.append(sp(6))

story.append(h2("11.3 CORS"))
story.append(body(
    "O backend utiliza o middleware <b>cors</b> do Express com a configuração padrão (<i>app.use(cors())</i>), "
    "o que permite requisições de qualquer origem. Em produção, recomenda-se configurar explicitamente "
    "a lista de origens permitidas para restringir o acesso."
))
story.append(sp(6))

story.append(h2("11.4 Validação de Entrada"))
story.append(body(
    "Os endpoints utilizam <b>Zod</b> e <b>Joi</b> para validar os dados de entrada antes de processá-los, "
    "prevenindo dados malformados. O middleware de erro global captura exceções e retorna respostas "
    "padronizadas sem expor detalhes do stack trace para o cliente em produção."
))
story.append(PageBreak())

# ========================
# 12. MANUTENÇÃO E OPERAÇÃO
# ========================
story.append(h1("12. Manutenção e Operação"))
story.append(hr())

story.append(h2("12.1 Gerenciamento do Banco de Dados"))
story.append(body(
    "As alterações no schema do banco de dados são gerenciadas exclusivamente via <b>Prisma Migrations</b>. "
    "Para criar uma nova migration após alterar o <i>schema.prisma</i>:"
))
story.append(mono(
"npx prisma migrate dev --name descricao_da_mudanca\n"
"# Em produção, as migrations são executadas automaticamente no npm run build"
))
story.append(body(
    "O histórico completo de migrations está em <i>bi-sas-datahub-backend/prisma/migrations/</i>, "
    "com mais de 70 migrations documentando a evolução do schema desde outubro de 2023."
))
story.append(sp(6))

story.append(h2("12.2 Monitoramento"))
story.append(body(
    "O backend possui integração com o <b>Elastic APM</b> (<i>elastic-apm-node</i>) para monitoramento "
    "de performance da aplicação, rastreamento de erros e métricas de requisições. "
    "O agente é configurado via variáveis <i>ELASTIC_APM_*</i> no ambiente."
))
story.append(sp(6))

story.append(h2("12.3 Logs de Integração"))
story.append(body(
    "O endpoint <b>GET /integrations/logs</b> retorna o histórico das execuções de integração, "
    "incluindo quantidade de registros processados com sucesso/erro e a duração de cada execução. "
    "Erros individuais de registro são gravados na tabela <i>integration_error_logs</i> com o "
    "ID do registro problemático, o processo e a mensagem de erro, facilitando reprocessamentos manuais."
))
story.append(sp(6))

story.append(h2("12.4 Serviço do Backend em Produção"))
story.append(body(
    "O backend é executado como um serviço <b>systemd</b> chamado <i>node</i> no servidor de produção. "
    "O deploy reinicia o serviço automaticamente com <i>sudo systemctl restart node</i>. "
    "Os arquivos da aplicação ficam em <i>/var/www/backend</i> e do frontend em <i>/var/www/frontend</i>, "
    "servido por um servidor web (nginx/Apache) configurado separadamente."
))
story.append(sp(6))

story.append(h2("12.5 Compatibilidade Mobile"))
story.append(body(
    "O frontend inclui o <b>Capacitor</b> (<i>@capacitor/core</i>, <i>@capacitor/android</i>) como dependência, "
    "indicando que a aplicação foi preparada (ou está planejada) para ser empacotada como aplicativo Android nativo "
    "usando a mesma base de código React da aplicação web."
))

# ------------------------------------------------------------------
# Build
# ------------------------------------------------------------------
doc = SimpleDocTemplate(
    OUTPUT,
    pagesize=A4,
    leftMargin=2.5*cm,
    rightMargin=2.5*cm,
    topMargin=2.5*cm,
    bottomMargin=2.5*cm,
    title="Documentação Técnica — BI SAS DataHub",
    author="Gerado automaticamente",
)

def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#888888"))
    canvas.drawString(2.5*cm, 1.5*cm, "BI SAS DataHub — Documentação Técnica")
    canvas.drawRightString(A4[0] - 2.5*cm, 1.5*cm, f"Página {doc.page}")
    canvas.restoreState()

doc.build(story, onFirstPage=footer, onLaterPages=footer)
print(f"PDF gerado com sucesso: {OUTPUT}")
