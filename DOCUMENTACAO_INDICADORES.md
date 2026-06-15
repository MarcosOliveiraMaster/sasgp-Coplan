# Documentação dos Indicadores — Página Inicial (Dashboard)

> Repositório: `bi-sas-datahub-frontend` / `bi-sas-datahub-backend`
> Seções analisadas: **Análise Mensal dos Atendimentos** e **Estoque por Ano**

---

## Sumário

1. [Modelo de Dados Base](#1-modelo-de-dados-base)
2. [Status de Atendimento — Tabela de Referência](#2-status-de-atendimento--tabela-de-referência)
3. [Seção: Análise Mensal dos Atendimentos](#3-seção-análise-mensal-dos-atendimentos)
   - [1. Duração Média](#indicador-1-duração-média)
   - [2. Nota Média](#indicador-2-nota-média)
   - [3. Atendimentos Mensais](#indicador-3-atendimentos-mensais)
   - [4. Finalizados Mensais](#indicador-4-finalizados-mensais)
   - [5. Estoque Mensal](#indicador-5-estoque-mensal)
   - [6. Total Acumulado](#indicador-6-total-acumulado)
   - [Taxa de Crescimento (GrowthRate)](#taxa-de-crescimento-growthrate)
4. [Seção: Estoque por Ano](#4-seção-estoque-por-ano)
   - [Novos](#série-1-novos)
   - [Finalizados](#série-2-finalizados)
   - [Estoque](#série-3-estoque)
   - [Acumulado](#série-4-acumulado)
5. [Diferença entre Estoque e Acumulado](#5-diferença-entre-estoque-e-acumulado)
6. [Filtros Disponíveis](#6-filtros-disponíveis)
7. [Fluxo de Dados — Arquitetura](#7-fluxo-de-dados--arquitetura)

---

## 1. Modelo de Dados Base

Todos os indicadores são calculados sobre a tabela `services_info` do banco de dados interno.

**Arquivo:** `bi-sas-datahub-backend/prisma/schema.prisma` (linhas 119–146)

```prisma
model ServicesInfo {
  id                         String    @id
  nomeAtendente              String?   @map("nome_atendente")
  dataAtendimento            DateTime? @map("data_atendimento")          // Data de abertura do atendimento
  dataFinalizacaoAtendimento DateTime? @map("data_finalizacao_atendimento") // Data de conclusão
  situacaoAtendimentoID      Int?      @map("situacao_atendimento_id")   // STATUS (chave de todos os filtros)
  tempoAtendimentoInt        Float?    @map("tempo_atendimento_int")     // Duração em MINUTOS
  atendimentoNota            Float?    @map("atendimento_nota")          // Nota (1–5)
  canalAtendimento           String?   @map("canal_atendimento")         // "OS", "Chat", "LIGACAO"
  produto                    String?                                     // Nome do produto/sistema
  produtoID                  Int?      @map("produto_id")

  @@map("services_info")
}
```

**Como o `tempoAtendimentoInt` é gerado:**

```typescript
// bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
// linha 374
tempoAtendimentoInt: Number(service.atendimento_online_tempo) / 60,
// O campo original vem em SEGUNDOS; divide por 60 para armazenar em MINUTOS.
```

---

## 2. Status de Atendimento — Tabela de Referência

O campo `situacao_atendimento_id` (INTEGER) controla o estado do atendimento.
Os IDs abaixo aparecem nos filtros do código:

| ID | Papel no sistema | Conta como "Finalizado"? | Excluído do "Acumulado"? |
|----|-----------------|:---:|:---:|
| 5  | Finalizado/Concluído | ✅ | ❌ |
| 9  | Cancelado/Arquivado | ❌ | ✅ |
| 10 | Encerrado | ✅ | ✅ |
| 12 | Encerrado (variante) | ✅ | ✅ |
| 14 | Encerrado (variante) | ✅ | ✅ |
| 19 | Concluído definitivo | ✅ | ✅ |
| demais | Em aberto/Em andamento | ❌ | ❌ |

> **Nota:** O status **9** é especial — é excluído do Acumulado (como se fosse finalizado), mas não é contabilizado nas consultas de "Finalizados" para fins de comparativo. Isso indica que representa atendimentos cancelados/descartados que não devem aparecer nem como pendentes nem como concluídos com sucesso.

**Referência no código:**

```sql
-- Finalizados (para contagem de finalizados e Estoque por período):
WHERE situacao_atendimento_id IN (5, 10, 12, 14, 19)

-- Excluídos do Acumulado (tudo que "saiu da fila"):
WHERE situacao_atendimento_id NOT IN (9, 10, 12, 14, 19)
```

---

## 3. Seção: Análise Mensal dos Atendimentos

**Localização no frontend:** `bi-sas-datahub-frontend/src/views/dashboard/index.js` — linha 164

**Endpoint backend:** `GET /indices/home`

**Use case:** `bi-sas-datahub-backend/src/app/useCases/HomeIndices/home-indices-use-case.ts`

Esta seção exibe **6 cartões** em um carrossel (Swiper), todos referentes aos **últimos 30 dias**, com comparativo ao período anterior (30–60 dias atrás).

---

### Indicador 1: Duração Média

**O que é:** Tempo médio, em minutos, que os atendimentos levam para serem concluídos.

**Proposta:** Monitorar a eficiência operacional da equipe de suporte. Uma duração crescente pode indicar aumento na complexidade dos atendimentos ou gargalos no processo.

**Campo de dados:** `dataDashboard.averageServiceTime`

**Regras de negócio:**
- Considera apenas os últimos **30 dias** (`data_atendimento >= current_date - 30 dias`)
- **Exclui** atendimentos com duração acima de **210 minutos** (outliers)
- **Exclui** atendimentos com `tempo_atendimento_int = null`
- **Não exclui** atendimentos por canal — mas atendimentos via ligação tipicamente não possuem `tempo_atendimento_int`

**SQL gerado:**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 33–44

SELECT AVG(tempo_atendimento_int) as avg
FROM services_info
WHERE tempo_atendimento_int IS NOT NULL
  AND tempo_atendimento_int <= 210
  AND data_atendimento >= (current_date - interval '30' day);
```

**Calculado a partir de outros indicadores?** Não. Cálculo direto do banco.

**GrowthBadge:** Sim. Compara com período anterior (60→30 dias atrás).

```sql
-- Período anterior (para crescimento):
SELECT AVG(tempo_atendimento_int) as avg
FROM services_info
WHERE tempo_atendimento_int <= 210
  AND data_atendimento BETWEEN now() - interval '60' day AND now() - interval '30' day;
```

---

### Indicador 2: Nota Média

**O que é:** Média das notas de avaliação dadas pelos clientes ao atendimento, em uma escala de **1 a 5 estrelas**.

**Proposta:** Medir a satisfação dos clientes com os atendimentos realizados. Indicador de qualidade percebida.

**Campo de dados:** `dataDashboard.last30DaysAverageRates`

**Regras de negócio:**
- Considera apenas atendimentos dos últimos **31 dias** (`data_atendimento >= current_date - 31 dias`)
- **Exclui** notas nulas (`atendimento_nota IS NOT NULL`)
- **Exclui** notas iguais a zero (`atendimento_nota > 0`)
- Exibe também o **percentual de atendimentos avaliados** (`servicesRatedPercent`)

**SQL gerado:**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 74–84

SELECT AVG(atendimento_nota)
FROM services_info
WHERE data_atendimento >= current_date - interval '31' day
  AND atendimento_nota IS NOT NULL
  AND atendimento_nota > 0;
```

**Percentual de avaliados (exibido no tooltip):**

```sql
-- linhas 63–71
SELECT (
  COUNT(CASE WHEN atendimento_nota IS NOT NULL AND atendimento_nota > 0 THEN 1 END)
  * 100.0 / COUNT(*)
) AS percent
FROM services_info;
-- Nota: sem filtro de data — considera todo o histórico
```

**Calculado a partir de outros indicadores?** Não. Cálculo direto do banco.

**GrowthBadge:** Sim. Compara com período anterior.

---

### Indicador 3: Atendimentos Mensais

**O que é:** Quantidade de atendimentos **abertos/criados** nos últimos 30 dias.

**Proposta:** Medir o volume de demanda recebida pela equipe no período. Base para cálculo do Estoque.

**Campo de dados:** `dataDashboard.last30DaysServicesQuantity`

**Regras de negócio:**
- Conta todos os registros com `data_atendimento >= current_date - 31 dias`
- **Não filtra** por status — conta independente do estado atual
- **Não filtra** por canal

**SQL gerado:**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 98–106

SELECT COUNT(*)
FROM services_info
WHERE data_atendimento >= current_date - interval '31' day;
```

**Calculado a partir de outros indicadores?** Não. Cálculo direto do banco.

**GrowthBadge:** Sim. Compara com período anterior.

---

### Indicador 4: Finalizados Mensais

**O que é:** Quantidade de atendimentos **concluídos** nos últimos 30 dias.

**Proposta:** Medir a capacidade de resolução da equipe. Em conjunto com "Atendimentos Mensais", determina se a equipe está dando vazão à demanda.

**Campo de dados:** `dataDashboard.last30DaysFinishedServicesQuantity`

**O que são atendimentos Finalizados?**

São atendimentos que possuem `data_finalizacao_atendimento` nos últimos 31 dias **E** cujo status (`situacao_atendimento_id`) pertence ao conjunto de estados finais:

| Status ID | Significado |
|-----------|------------|
| 5  | Finalizado |
| 10 | Encerrado  |
| 12 | Encerrado (variante) |
| 14 | Encerrado (variante) |
| 19 | Concluído definitivo |

**SQL gerado:**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 153–162

SELECT COUNT(*)
FROM services_info
WHERE data_finalizacao_atendimento >= current_date - interval '31' day
  AND situacao_atendimento_id IN (5, 10, 12, 14, 19);
```

> **Atenção:** Usa `data_finalizacao_atendimento` (data de conclusão), não `data_atendimento` (data de abertura). Isso significa que um atendimento aberto há 3 meses, mas finalizado ontem, **é contabilizado** aqui.

**Calculado a partir de outros indicadores?** Não. Cálculo direto do banco.

**GrowthBadge:** Sim. Compara com período anterior.

---

### Indicador 5: Estoque Mensal

**O que é:** Saldo de atendimentos **não finalizados** do período — o que "sobrou" sem resolução nos últimos 30 dias.

**Proposta:** Medir a pendência acumulada no período. Se positivo, indica que entraram mais atendimentos do que foram resolvidos. É o principal indicador de pressão operacional.

**Campo de dados:** `dataDashboard.last30DaysStock`

**É calculado a partir de outros indicadores? SIM.**

```
Estoque Mensal = Atendimentos Mensais − Finalizados (base de abertura)
```

Mais precisamente:

```typescript
// bi-sas-datahub-backend/src/app/useCases/HomeIndices/home-indices-use-case.ts
// linha 141 e 168

const last30DaysStock =
  Number(last30DaysServicesQuantity)           // Atendimentos abertos nos últimos 31 dias
  - Number(last30DaysFinishedServicesQuantityStock); // Finalizados que foram ABERTOS nos últimos 31 dias
```

**Diferença crítica entre `Finalizados Mensais` e `Finalizados para Estoque`:**

| | Finalizados Mensais | Finalizados para Estoque |
|-|---------------------|--------------------------|
| Data usada | `data_finalizacao_atendimento` | `data_atendimento` |
| Pergunta respondida | "Quantos foram concluídos nos últimos 30 dias?" | "Dos abertos nos últimos 30 dias, quantos já foram concluídos?" |

**SQL dos "Finalizados para Estoque" (denominador do cálculo):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 164–173

SELECT COUNT(1)
FROM services_info
WHERE situacao_atendimento_id IN (5, 10, 12, 14, 19)
  AND data_atendimento::date >= (current_date - interval '31 days')
  AND data_atendimento::date <= current_date;
-- Usa DATA DE ABERTURA para garantir que estamos comparando
-- atendimentos do mesmo período
```

**GrowthBadge:** Sim. Compara estoque atual com estoque do período anterior.

```typescript
// home-indices-use-case.ts — linha 142
const previous30DaysIntervalStock =
  Number(previous30DaysIntervalServicesQuantity ?? 0)
  - Number(previous30DaysIntervalFinishedServicesQuantity ?? 0);
```

---

### Indicador 6: Total Acumulado

**O que é:** Total de atendimentos **em aberto em todo o histórico**, sem filtro de data. Representa o "passivo" completo da equipe.

**Proposta:** Dar visibilidade ao tamanho da fila histórica pendente — o quanto de trabalho existe acumulado independentemente do período recente.

**Campo de dados:** `dataDashboard.totalAccumulatedServices`

**É calculado a partir de outros indicadores?** Não. Cálculo direto do banco, mas com lógica diferente.

**O que são atendimentos no Acumulado?**

Qualquer atendimento cujo status **não** seja um dos estados de "saída da fila":

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts
-- linhas 346–355

SELECT COUNT(*) AS quantity
FROM services_info
WHERE situacao_atendimento_id NOT IN (9, 10, 12, 14, 19);
-- Não tem filtro de data — considera TODO o histórico
```

**Diferença do Acumulado vs Finalizados:**
- Finalizados excluem status `9` mas incluem `5`
- Acumulado inclui status `5` como pendente (o que parece indicar que status 5 pode ser "em revisão" ou "aguardando")

**GrowthBadge:** **Não possui.** O campo `totalAccumulatedServices` não tem comparativo com período anterior.

---

### Taxa de Crescimento (GrowthRate)

Todos os indicadores com `GrowthBadge` (exceto Total Acumulado) calculam a variação percentual entre:
- **Período atual:** Últimos 30 dias
- **Período anterior:** Entre 60 e 30 dias atrás

**Fórmula:**

```typescript
// bi-sas-datahub-backend/src/app/useCases/HomeIndices/home-indices-use-case.ts
// linhas 12–15

private getGrowthRate(initialValue: number, finalValue: number): number {
  const growthRate = ((finalValue - initialValue) * 100.0 / initialValue).toFixed(1);
  return Number(growthRate);
}
```

**Aplicação:**

```typescript
// linhas 144–152
const stockGrowthRate            = this.getGrowthRate(previous30DaysIntervalStock, last30DaysStock);
const servicesQuantityGrowthRate = this.getGrowthRate(Number(previous30DaysIntervalServicesQuantity), Number(last30DaysServicesQuantity));
const averageServiceTimeGrowthRate = this.getGrowthRate(Number(previous30DaysIntervalAverageServiceTime), Number(averageServiceTime));
const averageRateGrowthRate      = this.getGrowthRate(Number(previous30DaysIntervalAverageRates), Number(last30DaysAverageRates));
const finishedServicesGrowthRate = this.getGrowthRate(Number(previous30DaysIntervalFinishedServicesQuantity), Number(last30DaysFinishedServicesQuantity));
```

---

## 4. Seção: Estoque por Ano

**Localização no frontend:** `bi-sas-datahub-frontend/src/components/stockByYear/stockByYear.js`

**Endpoint backend:** `GET /services/new_vs_finished?year=YYYY&channel=X&product=Y`

**Use case:** `bi-sas-datahub-backend/src/app/useCases/new-vs-finished-indice/new-vs-finished-use-case.ts`

Esta seção exibe um **gráfico misto** (colunas + linhas) com 4 séries de dados. O tooltip do gráfico descreve:

> "Total de atendimentos gerados comparado com total de atendimentos finalizados por período."

### Filtros disponíveis no gráfico:

| Filtro | Opções |
|--------|--------|
| Produto | Todos + lista dinâmica de produtos |
| Canal | Todos / OS / Chat / Ligação |
| Período | Semanal / Mensal / Últimos anos / Por ano (2022, 2023, 2024...) |

---

### Série 1: Novos

**O que é:** Quantidade de atendimentos **criados/abertos** no período selecionado.

**Proposta:** Mostrar o volume de entrada de demanda. Representa o fluxo de novos atendimentos chegando ao sistema.

**Tipo no gráfico:** Linha (`type: 'line'`)

**É calculado a partir de outros indicadores?** Não. Contagem direta.

**SQL (exemplo para visão mensal por ano):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts
-- linha 92 (getServicesQuantityByMonth)

SELECT COUNT(1) AS quantity,
       DATE_TRUNC('month', data_atendimento) AS date
FROM services_info
WHERE date_part('year', data_atendimento) = :year  -- ex: 2024
-- [+ filtros de canal e produto]
GROUP BY DATE_TRUNC('month', data_atendimento);
```

---

### Série 2: Finalizados

**O que é:** Quantidade de atendimentos **concluídos** no período, agrupados pela data de conclusão.

**Proposta:** Mostrar o fluxo de saída de atendimentos da fila. Em conjunto com "Novos", permite visualizar se a equipe está acompanhando a demanda.

**Tipo no gráfico:** Linha (`type: 'line'`)

**É calculado a partir de outros indicadores?** Não. Contagem direta com filtro de status.

**O que são atendimentos Finalizados aqui?**

Atendimentos com `situacao_atendimento_id IN (5, 10, 12, 14, 19)`, agrupados por `data_finalizacao_atendimento`.

**SQL (exemplo para visão mensal por ano):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts
-- linha 121 (getFinishedServicesQuantityByMonth)

SELECT COUNT(1) AS quantity,
       DATE_TRUNC('month', data_finalizacao_atendimento) AS date
FROM services_info
WHERE situacao_atendimento_id IN (5, 10, 12, 14, 19)
  AND date_part('year', data_finalizacao_atendimento) = :year  -- ex: 2024
-- [+ filtros de canal e produto]
GROUP BY DATE_TRUNC('month', data_finalizacao_atendimento);
```

---

### Série 3: Estoque

**O que é:** Saldo líquido do período — a diferença entre atendimentos criados e atendimentos finalizados (usando a **data de abertura** como referência).

**Proposta:** Mostrar o acúmulo ou redução de trabalho pendente em cada período. Um Estoque positivo indica que a equipe não está conseguindo zerar a fila naquele mês; negativo indicaria que resolveu mais do que entrou.

**Tipo no gráfico:** Coluna (`type: 'column'`)

**É calculado a partir de outros indicadores? SIM.**

```typescript
// bi-sas-datahub-backend/src/app/useCases/new-vs-finished-indice/new-vs-finished-use-case.ts
// linhas 94–100

const stockServicesQuantityByMonthByYear = servicesQuantityByMonth?.map((obj) => {
  // Para cada mês, busca quantos dos abertos naquele mês estão finalizados
  const finishedThisMonth = finishedServicesQuantityByMonthStock?.find(
    finished => new Date(finished.date).toISOString().split('T')[0]
             == new Date(obj.date).toISOString().split('T')[0]
  );

  const stock = obj.quantity - (finishedThisMonth?.quantity ?? 0);
  return { date: obj.date, quantity: stock };
});
```

**A base de "Finalizados para Estoque" (`finishedServicesQuantityByMonthStock`):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts
-- linha 151 (getFinishedServicesQuantityByMonthStock)

SELECT COUNT(1) AS quantity,
       DATE_TRUNC('month', data_atendimento) AS date  -- USA DATA DE ABERTURA
FROM services_info
WHERE situacao_atendimento_id IN (5, 10, 12, 14, 19)
  AND date_part('year', data_atendimento) = :year
-- [+ filtros de canal e produto]
GROUP BY DATE_TRUNC('month', data_atendimento);
```

> **Fórmula resumida:** `Estoque[mês] = Novos[mês] - FinalizadosAbertosNaquelesMês[mês]`

---

### Série 4: Acumulado

**O que é:** Total histórico de atendimentos **ainda pendentes** até cada ponto no tempo. É uma série cumulativa que representa o "passivo real" da fila em cada mês.

**Proposta:** Mostrar a evolução do backlog total ao longo do tempo. Diferente do Estoque (que é o delta do período), o Acumulado diz quantos atendimentos ao todo ainda estão em aberto naquele momento histórico.

**Tipo no gráfico:** Coluna (`type: 'column'`)

**É calculado a partir de outros indicadores?** Não diretamente — é uma query especializada.

**Lógica do cálculo:**

Para cada mês M no período, o Acumulado conta **todos** os atendimentos que:
1. Foram abertos **até** o mês M (`data_atendimento <= M`)
2. **Ainda não foram finalizados** (`situacao_atendimento_id NOT IN (9, 10, 12, 14, 19)`)

**SQL do Acumulado (por mês/ano):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts
-- linha 181 (getAccumulatedServicesQuantityByMonth)

SELECT COUNT(*)::integer AS quantity, m AS date
FROM services_info
LEFT JOIN (
  -- Gera uma linha para cada mês distinto do ano selecionado
  SELECT DISTINCT DATE_TRUNC('month', data_atendimento) AS m
  FROM services_info
  WHERE date_part('year', data_atendimento) = :year
) months ON m >= data_atendimento   -- Atendimentos abertos ATÉ o mês M
WHERE situacao_atendimento_id NOT IN (5, 10, 12, 14, 19)  -- Ainda não finalizados
  AND m IS NOT NULL
-- [+ filtros de canal e produto]
GROUP BY m;
```

**SQL do Acumulado (para períodos fixos: semanal, mensal, últimos anos):**

```sql
-- bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts
-- linha 582 (getAccumulatedServicesByFilter)

SELECT COUNT(*)::integer AS quantity, m AS date
FROM services_info
LEFT JOIN (
  SELECT DISTINCT DATE_TRUNC(:type, data_atendimento) AS m
  FROM services_info
  WHERE data_atendimento >= current_date - interval ':interval' :type
) months ON m >= data_atendimento
WHERE situacao_atendimento_id NOT IN (9, 10, 12, 14, 19)  -- Excluídos da fila
  AND m IS NOT NULL
GROUP BY m
ORDER BY m ASC;
```

> **Diferença de status entre `getAccumulatedServicesQuantityByMonth` e `getAccumulatedServicesByFilter`:**
> - Visão por ano usa `NOT IN (5, 10, 12, 14, 19)`
> - Visões periódicas (semanal/mensal/anos) usam `NOT IN (9, 10, 12, 14, 19)` 
> Isso significa que status 5 se comporta diferente dependendo do contexto — possível inconsistência a ser revisada.

---

## 5. Diferença entre Estoque e Acumulado

Esta é a distinção mais importante da seção "Estoque por Ano":

| | Estoque | Acumulado |
|-|---------|-----------|
| **O que mede** | Saldo do período (entrada − saída) | Fila pendente total até aquele ponto |
| **Perspectiva** | Fluxo (delta) | Estado (snapshot histórico) |
| **Fórmula** | `Novos[mês] − FinalizadosDoMesmo[mês]` | `∑ AbertosAté[mês] onde ainda pendente` |
| **Crescimento** | Pode ser negativo (bom sinal) | Representa o passivo real |
| **Pergunta** | "Quantos sobraram sem resolver neste mês?" | "Quantos ao total ainda estão em aberto?" |
| **Tipo no gráfico** | Coluna | Coluna |

**Exemplo prático:**

```
Janeiro: 100 novos, 80 finalizados → Estoque = 20
Fevereiro: 50 novos, 70 finalizados → Estoque = -20 (zerou 20 do estoque anterior + mais 20)

Acumulado Jan: 120 (inclui histórico anterior)
Acumulado Fev: 100 (120 + 50 novos - 70 finalizados)
```

---

## 6. Filtros Disponíveis

### Seção "Análise Mensal dos Atendimentos"
- **Sem filtros** — os 6 cartões são sempre calculados para os últimos 30 dias, sem possibilidade de filtrar por produto, canal ou período.

### Seção "Estoque por Ano"

```javascript
// bi-sas-datahub-frontend/src/components/stockByYear/stockByYear.js
// linha 54–56

const response = await api.get(
  `/services/new_vs_finished?year=${dateFilter}&${filtersColumnLineChart}`
);
```

| Filtro | Parâmetro na API | Valores |
|--------|-----------------|---------|
| Produto | `product` | ID numérico do produto |
| Canal | `channel` | `os`, `chat`, `ligacao` |
| Período | `year` + visão interna | `2024`, `Semanal`, `Mensal`, `Últimos anos` |

---

## 7. Fluxo de Dados — Arquitetura

```
Frontend (React)
└── views/dashboard/index.js
    ├── GET /indices/home
    │   └── HomeIndicesController
    │       └── HomeIndicesUseCase
    │           ├── ServicesInfoRepository
    │           │   ├── getAverageServiceTime(30)         → Duração Média
    │           │   ├── getLast30DaysAverageRates()       → Nota Média
    │           │   ├── getLast30DaysServicesQuantity()   → Atendimentos Mensais
    │           │   ├── getLast30DaysFinishedServicesQuantity()      → Finalizados Mensais
    │           │   ├── getLast30DaysFinishedServicesQuantityStock() → (base do Estoque Mensal)
    │           │   └── getTotalAccumulatedServices()     → Total Acumulado
    │           └── [cálculo no use-case]
    │               └── last30DaysStock = Mensais - FinalizadosStock → Estoque Mensal
    │
    └── components/stockByYear/stockByYear.js
        └── GET /services/new_vs_finished?year=&channel=&product=
            └── NewVsFinishedController
                └── NewVsFinishedUseCase
                    └── ServiceRepository
                        ├── getServicesQuantityByMonth()             → Novos
                        ├── getFinishedServicesQuantityByMonth()     → Finalizados (linha)
                        ├── [cálculo no use-case]
                        │   └── stockServicesQuantityByMonthByYear   → Estoque (coluna)
                        └── getAccumulatedServicesQuantityByMonth()  → Acumulado (coluna)
```

### Arquivos principais referenciados:

| Papel | Arquivo |
|-------|---------|
| Tela principal | `bi-sas-datahub-frontend/src/views/dashboard/index.js` |
| Gráfico Estoque por Ano | `bi-sas-datahub-frontend/src/components/stockByYear/stockByYear.js` |
| Use case — indicadores home | `bi-sas-datahub-backend/src/app/useCases/HomeIndices/home-indices-use-case.ts` |
| Use case — gráfico estoque | `bi-sas-datahub-backend/src/app/useCases/new-vs-finished-indice/new-vs-finished-use-case.ts` |
| Repositório — home (Prisma) | `bi-sas-datahub-backend/src/app/repositories/implementations/services-info-repository.ts` |
| Repositório — gráfico (Knex) | `bi-sas-datahub-backend/src/app/repositories/implementations/service-repository.ts` |
| Schema do banco | `bi-sas-datahub-backend/prisma/schema.prisma` |
