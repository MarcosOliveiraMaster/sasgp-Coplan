# Documentação dos Indicadores — Página Inicial (Dashboard)

Repositório: bi-sas-datahub-frontend / bi-sas-datahub-backend
Seções analisadas: **Análise Mensal dos Atendimentos** e **Estoque por Ano**

---

## 1. Modelo de Dados Base

Todos os indicadores são calculados sobre a tabela **services_info** do banco de dados interno. Os campos relevantes para os indicadores da página inicial são:

| Campo | Tipo | Descrição |
|-------|------|-----------|
| data_atendimento | DateTime | Data e hora em que o atendimento foi **aberto/criado** |
| data_finalizacao_atendimento | DateTime | Data e hora em que o atendimento foi **concluído** |
| situacao_atendimento_id | Integer | **Status atual** do atendimento (chave de todos os filtros) |
| tempo_atendimento_int | Float | Duração do atendimento em **minutos** (campo derivado: tempo original em segundos ÷ 60) |
| atendimento_nota | Float | **Nota de avaliação** do cliente, de 1 a 5 |
| canal_atendimento | String | Canal de entrada: OS, Chat ou LIGACAO |
| produto | String | Nome do produto/sistema relacionado |

---

## 2. Status de Atendimento — Tabela de Referência

O campo `situacao_atendimento_id` controla o estado do atendimento e define como cada registro é contado nos indicadores.

| ID | Papel no sistema | Conta como "Finalizado"? | Excluído do "Acumulado"? |
|----|-----------------|:---:|:---:|
| 5  | Finalizado/Concluído | Sim | Não |
| 9  | Cancelado/Arquivado | Não | Sim |
| 10 | Encerrado | Sim | Sim |
| 12 | Encerrado (variante) | Sim | Sim |
| 14 | Encerrado (variante) | Sim | Sim |
| 19 | Concluído definitivo | Sim | Sim |
| demais | Em aberto/Em andamento | Não | Não |

> **Nota:** O status 9 é especial — representa atendimentos cancelados ou descartados. Ele é excluído do Acumulado (não aparece como pendente), mas também não entra na contagem de "Finalizados com sucesso", pois não representa uma conclusão regular do atendimento.

**Regra para Finalizados:** um atendimento é considerado finalizado quando seu status for 5, 10, 12, 14 ou 19.

**Regra para Acumulado:** um atendimento ainda está "na fila" quando seu status for qualquer valor diferente de 9, 10, 12, 14 e 19.

---

## 3. Seção: Análise Mensal dos Atendimentos

Esta seção exibe **6 cartões** em um carrossel, todos referentes aos **últimos 30 dias**, com comparativo ao período anterior (de 60 a 30 dias atrás). Não possui filtros — os valores são fixos e calculados automaticamente ao carregar a página.

---

### Indicador 1: Duração Média

**O que é:** Tempo médio, em minutos, que os atendimentos levam desde a abertura até a conclusão.

**Proposta no projeto:** Monitorar a eficiência operacional da equipe. Uma duração crescente pode indicar aumento na complexidade dos chamados ou gargalos no processo de resolução.

**Como é gerado:** O sistema calcula a média do campo `tempo_atendimento_int` para todos os atendimentos abertos nos últimos 30 dias. São excluídos os registros sem duração registrada e os atendimentos com duração superior a 210 minutos, que são considerados outliers (dados atípicos que distorceriam a média).

**Calculado a partir de outros indicadores?** Não. É um cálculo direto sobre os dados brutos.

**Comparativo de crescimento:** Sim. O badge exibido ao lado do valor compara a duração média dos últimos 30 dias com a do período anterior (entre 60 e 30 dias atrás), calculado como variação percentual.

---

### Indicador 2: Nota Média

**O que é:** Média das notas de avaliação dadas pelos clientes aos atendimentos, em uma escala de 1 a 5 estrelas.

**Proposta no projeto:** Medir a satisfação dos clientes. É o principal indicador de qualidade percebida do suporte prestado.

**Como é gerado:** O sistema calcula a média das notas (`atendimento_nota`) dos atendimentos abertos nos últimos 31 dias, ignorando registros sem nota e registros com nota igual a zero. O tooltip exibe também o percentual de atendimentos que foram avaliados em relação ao total histórico.

**Calculado a partir de outros indicadores?** Não. É um cálculo direto sobre os dados brutos.

**Comparativo de crescimento:** Sim. Compara a nota média dos últimos 30 dias com a do período anterior.

---

### Indicador 3: Atendimentos Mensais

**O que é:** Quantidade total de atendimentos **abertos/criados** nos últimos 30 dias, independentemente do status atual.

**Proposta no projeto:** Medir o volume de demanda recebida pela equipe no período. Serve de base para o cálculo do Estoque Mensal.

**Como é gerado:** Contagem simples de todos os registros em que a data de abertura (`data_atendimento`) está dentro dos últimos 31 dias. Não aplica nenhum filtro de status nem de canal.

**Calculado a partir de outros indicadores?** Não. Contagem direta.

**Comparativo de crescimento:** Sim. Compara o volume do mês atual com o do mês anterior.

---

### Indicador 4: Finalizados Mensais

**O que é:** Quantidade de atendimentos **concluídos** nos últimos 30 dias.

**Proposta no projeto:** Medir a capacidade de resolução da equipe. Em conjunto com "Atendimentos Mensais", permite avaliar se a equipe está conseguindo dar vazão à demanda recebida.

**O que são atendimentos Finalizados?** São atendimentos cuja **data de conclusão** (`data_finalizacao_atendimento`) está dentro dos últimos 31 dias **e** cujo status (`situacao_atendimento_id`) pertence ao conjunto de estados finais: 5, 10, 12, 14 ou 19.

| Status ID | Significado |
|-----------|------------|
| 5  | Finalizado |
| 10 | Encerrado  |
| 12 | Encerrado (variante) |
| 14 | Encerrado (variante) |
| 19 | Concluído definitivo |

**Como é gerado:** Contagem de atendimentos que satisfazem ambas as condições acima.

> **Atenção:** Este indicador usa a **data de conclusão** como referência, não a data de abertura. Isso significa que um atendimento aberto há 3 meses e finalizado ontem é contabilizado aqui.

**Calculado a partir de outros indicadores?** Não. Contagem direta com filtros de data e status.

**Comparativo de crescimento:** Sim. Compara o total de finalizados do mês atual com o do período anterior.

---

### Indicador 5: Estoque Mensal

**O que é:** Saldo de atendimentos **não resolvidos** dentre os abertos nos últimos 30 dias. Representa o que "sobrou sem resolução" no período.

**Proposta no projeto:** Medir a pressão operacional do período. Um valor positivo indica que mais atendimentos entraram do que foram resolvidos; um valor negativo ou zero indica que a equipe zerou ou reduziu a pendência.

**Como é gerado:** É calculado subtraindo, do total de atendimentos abertos nos últimos 31 dias, a quantidade de atendimentos que foram **abertos nesse mesmo período e já estão finalizados**.

A diferença em relação ao indicador "Finalizados Mensais" está na **data usada como base**:

| | Finalizados Mensais | Base do Estoque Mensal |
|-|---------------------|------------------------|
| Data de referência | Data de conclusão | Data de abertura |
| Pergunta respondida | Quantos foram concluídos nos últimos 30 dias? | Dos abertos nos últimos 30 dias, quantos já foram concluídos? |

Dessa forma, o Estoque garante que a comparação é feita entre atendimentos do **mesmo período de entrada**, tornando o saldo mais fiel à realidade operacional do mês.

**Calculado a partir de outros indicadores? Sim.**

> Estoque Mensal = Atendimentos Mensais − Finalizados abertos no mesmo período

**Comparativo de crescimento:** Sim. Compara o estoque do mês atual com o do período anterior (ambos calculados com a mesma lógica de data de abertura).

---

### Indicador 6: Total Acumulado

**O que é:** Total de atendimentos **ainda em aberto em todo o histórico**, sem qualquer filtro de data. Representa o "passivo" completo da equipe desde o início dos registros.

**Proposta no projeto:** Dar visibilidade à fila histórica pendente — o quanto de trabalho acumulado existe independentemente do período recente.

**Como é gerado:** Contagem de todos os atendimentos cujo status não é nenhum dos estados de encerramento (9, 10, 12, 14 ou 19), sem filtro de data. Inclui atendimentos de qualquer época ainda sem resolução.

**Calculado a partir de outros indicadores?** Não. Contagem direta sobre todo o histórico.

**Comparativo de crescimento:** Não possui. Este indicador não exibe o badge de variação percentual.

---

### Taxa de Crescimento (GrowthRate)

Todos os cartões — exceto o Total Acumulado — exibem um badge colorido indicando a variação percentual do indicador. Essa variação compara:

- **Período atual:** Últimos 30 dias (contados da data atual)
- **Período anterior:** Os 30 dias imediatamente anteriores (entre 60 e 30 dias atrás)

**Como é calculada:** A variação é calculada como a diferença entre o valor atual e o valor anterior, dividida pelo valor anterior, expressa em percentual com uma casa decimal. Um badge verde indica crescimento positivo; vermelho indica queda.

---

## 4. Seção: Estoque por Ano

Esta seção exibe um **gráfico misto** (colunas e linhas) com 4 séries de dados. Diferente da seção anterior, permite filtragem por produto, canal de atendimento e período.

**Filtros disponíveis:**

| Filtro | Opções |
|--------|--------|
| Produto | Todos ou um produto específico |
| Canal | Todos / OS / Chat / Ligação |
| Período | Semanal / Mensal / Últimos anos / Por ano (ex.: 2022, 2023, 2024) |

---

### Série 1: Novos

**O que é:** Quantidade de atendimentos **criados/abertos** no período selecionado, agrupados por dia, mês ou ano conforme o filtro aplicado.

**Proposta no projeto:** Mostrar o volume de entrada de demanda ao longo do tempo. Representa o fluxo de novos atendimentos chegando ao sistema.

**Tipo no gráfico:** Linha.

**Como é gerado:** Contagem de atendimentos agrupados pelo período da data de abertura (`data_atendimento`). Quando um ano específico é selecionado, os dados são agrupados mês a mês. Nos demais modos (Semanal, Mensal, Últimos anos), o agrupamento segue a granularidade do período.

**Calculado a partir de outros indicadores?** Não. Contagem direta por período.

---

### Série 2: Finalizados

**O que é:** Quantidade de atendimentos **concluídos** no período, agrupados pela data de conclusão.

**Proposta no projeto:** Mostrar o fluxo de saída de atendimentos da fila ao longo do tempo. Em conjunto com "Novos", permite visualizar se a equipe está acompanhando ou ficando para trás na demanda.

**Tipo no gráfico:** Linha.

**O que são atendimentos Finalizados aqui?** Atendimentos com status 5, 10, 12, 14 ou 19, agrupados pela data de conclusão (`data_finalizacao_atendimento`).

**Como é gerado:** Contagem de atendimentos finalizados, agrupados pelo período da data de conclusão. A data usada como referência é a de conclusão, e não a de abertura.

**Calculado a partir de outros indicadores?** Não. Contagem direta com filtro de status.

---

### Série 3: Estoque

**O que é:** Saldo líquido do período — diferença entre atendimentos criados e atendimentos finalizados, usando a **data de abertura** como referência para ambos.

**Proposta no projeto:** Mostrar se em cada período a equipe gerou mais pendências ou reduziu a fila. Um valor positivo indica acúmulo; zero ou negativo indica que a equipe conseguiu absorver ou até zerar a demanda.

**Tipo no gráfico:** Coluna.

**Como é gerado:** Para cada ponto no tempo (mês, semana ou ano), o sistema calcula a diferença entre o total de atendimentos abertos naquele período e a quantidade de atendimentos que foram **abertos naquele mesmo período e já estão com status finalizado**. Isso significa que a série Estoque e a série Novos compartilham a mesma base de data (data de abertura), garantindo comparação entre atendimentos do mesmo período.

**Calculado a partir de outros indicadores? Sim.**

> Estoque[período] = Novos[período] − Finalizados abertos naquele mesmo período

---

### Série 4: Acumulado

**O que é:** Total de atendimentos **ainda pendentes** até cada ponto no tempo — uma visão cumulativa e histórica da fila.

**Proposta no projeto:** Mostrar a evolução do backlog total da equipe mês a mês. Diferente do Estoque (que é o saldo do período), o Acumulado diz quantos atendimentos ao todo ainda estão em aberto até aquele momento, incluindo atendimentos antigos não resolvidos.

**Tipo no gráfico:** Coluna.

**Como é gerado:** Para cada mês M do período selecionado, o sistema conta todos os atendimentos que satisfazem duas condições simultaneamente: foram abertos **até** o mês M (independentemente de quando foram abertos) e ainda **não estão finalizados** (status diferente de 9, 10, 12, 14 e 19). O resultado é uma curva que sobe sempre que a equipe acumula mais do que resolve, e desce quando passa a resolver mais do que entra.

**Calculado a partir de outros indicadores?** Não diretamente. É uma consulta especializada que percorre todo o histórico para cada ponto no tempo.

---

## 5. Diferença entre Estoque e Acumulado

Esta é a distinção mais importante da seção "Estoque por Ano":

| | Estoque | Acumulado |
|-|---------|-----------|
| **O que mede** | Saldo do período (entrada − saída) | Fila pendente total até aquele ponto |
| **Perspectiva** | Fluxo (delta do período) | Estado histórico (snapshot) |
| **Referência temporal** | Apenas o período selecionado | Todo o histórico até aquele mês |
| **Pode ser negativo?** | Sim (bom sinal — a equipe resolveu mais do que entrou) | Não (sempre é uma contagem absoluta) |
| **Pergunta respondida** | "Quantos sobraram sem resolver neste mês?" | "Quantos ao total ainda estão em aberto?" |
| **Tipo no gráfico** | Coluna | Coluna |

**Exemplo prático:**

Supondo que antes de 2024 já havia 960 atendimentos pendentes:

- Janeiro/2024: 210 novos, 190 finalizados → Estoque = 20 | Acumulado = 980
- Fevereiro/2024: 195 novos, 170 finalizados → Estoque = 25 | Acumulado = 1.005
- Março/2024: 280 novos, 250 finalizados → Estoque = 30 | Acumulado = 1.035

O Estoque mostra o resultado de cada mês isoladamente. O Acumulado mostra o peso total da fila crescendo ao longo do tempo.

---

## 6. Filtros Disponíveis

### Seção "Análise Mensal dos Atendimentos"

Não possui filtros. Os 6 cartões são sempre calculados para os últimos 30 dias e o comparativo é sempre com os 30 dias imediatamente anteriores. Os valores são carregados automaticamente ao acessar a página.

### Seção "Estoque por Ano"

O gráfico aceita três filtros combinados, aplicados simultaneamente:

| Filtro | Parâmetro | Valores possíveis |
|--------|-----------|------------------|
| Produto | product | Todos ou ID de um produto específico |
| Canal | channel | Todos, OS, Chat ou Ligação |
| Período | year | Semanal, Mensal, Últimos anos ou um ano específico (ex.: 2024) |

Quando nenhum filtro é aplicado, o gráfico exibe todos os canais, todos os produtos e o ano configurado como padrão (atualmente 2024).

---

## 7. Fluxo de Dados — Arquitetura

### Seção "Análise Mensal dos Atendimentos"

Ao carregar a página inicial, o frontend faz uma única requisição ao endpoint `GET /indices/home`. O backend executa todas as consultas em paralelo e retorna um objeto consolidado com todos os valores dos 6 cartões. Os valores de crescimento são calculados no próprio backend antes de serem enviados ao frontend.

| Indicador | Fonte dos dados |
|-----------|----------------|
| Duração Média | Média do campo `tempo_atendimento_int` (≤ 210 min, últimos 30 dias) |
| Nota Média | Média do campo `atendimento_nota` (notas > 0, últimos 31 dias) |
| Atendimentos Mensais | Contagem por `data_atendimento` (últimos 31 dias) |
| Finalizados Mensais | Contagem por `data_finalizacao_atendimento` + status finalizado |
| Estoque Mensal | Calculado: Atendimentos Mensais − Finalizados por data de abertura |
| Total Acumulado | Contagem histórica com status NOT IN (9, 10, 12, 14, 19) |

### Seção "Estoque por Ano"

O componente StockByYear faz requisições ao endpoint `GET /services/new_vs_finished`, passando os parâmetros de filtro selecionados. O backend retorna séries temporais para cada uma das 4 curvas. A série Estoque é calculada no backend combinando os dados de Novos e Finalizados (pela data de abertura).

| Série | Fonte dos dados |
|-------|----------------|
| Novos | Contagem por `data_atendimento`, agrupada pelo período |
| Finalizados | Contagem por `data_finalizacao_atendimento` + status finalizado |
| Estoque | Calculado: Novos − Finalizados abertos no mesmo período |
| Acumulado | Consulta cumulativa: abertos até cada mês com status pendente |

### Arquivos principais:

| Papel | Arquivo |
|-------|---------|
| Tela principal | bi-sas-datahub-frontend/src/views/dashboard/index.js |
| Gráfico Estoque por Ano | bi-sas-datahub-frontend/src/components/stockByYear/stockByYear.js |
| Use case — indicadores home | bi-sas-datahub-backend/src/app/useCases/HomeIndices/home-indices-use-case.ts |
| Use case — gráfico estoque | bi-sas-datahub-backend/src/app/useCases/new-vs-finished-indice/new-vs-finished-use-case.ts |
| Repositório — home | bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts |
| Repositório — gráfico | bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts |
| Schema do banco | bi-sas-datahub-backend/prisma/schema.prisma |
