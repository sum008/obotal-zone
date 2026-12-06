# Technical Deep-Dive Cheat Sheets
**For Senior Data Engineer Interviews (7 YOE) - Updated Dec 2026**

---

## 1. SPARK PERFORMANCE TUNING (Must Know Cold)

### Memory Management
```
Executor Memory = Overhead (384MB+) + Storage + Execution
Storage Fraction (default 0.5) - cache/broadcast
Execution Fraction (default 0.5) - shuffles, joins, sorts

Key Configs:
spark.sql.adaptive.enabled=true           # AQE - runtime optimization
spark.sql.adaptive.coalescePartitions.enabled=true
spark.sql.adaptive.skewJoin.enabled=true
spark.sql.shuffle.partitions=200          # or 2-3x cores
```

### Join Strategies (Know When Each Applies)
| Join Type | Condition | Broadcast Threshold |
|-----------|-----------|---------------------|
| Broadcast Hash Join | Small table < 10MB (configurable) | `spark.sql.autoBroadcastJoinThreshold` |
| Sort Merge Join | Default for large tables | Sort + shuffle both sides |
| Shuffle Hash Join | No sort order, one side small | Hash partition + shuffle |
| Cartesian Product | No join condition | AVOID - O(N*M) |

### Skew Handling
```python
# 1. Salting (for known skew keys)
df_salted = df.withColumn("salt_key", concat(col("skew_col"), lit("_"), (rand() * 100).cast("int")))

# 2. AQE Skew Join (auto) - Spark 3.0+
spark.conf.set("spark.sql.adaptive.skewJoin.enabled", "true")

# 3. Broadcast the smaller side explicitly
from pyspark.sql.functions import broadcast
result = large_df.join(broadcast(small_df), "key")

# 4. Isolate skew keys → separate join → union
```

### Partitioning Best Practices
```python
# Target partition size: 128MB - 256MB
# For 100GB data → ~400-800 partitions

# Repartition by business key (not random)
df.repartition("customer_id", "event_date")  # for downstream joins

# Coalesce only for reducing partitions (no shuffle)
df.coalesce(10)  # narrow transformation
```

### Delta Lake Optimization
```sql
-- Z-Order (co-locate related columns)
OPTIMIZE table_name ZORDER BY (customer_id, event_date);

-- Liquid Clustering (Databricks Runtime 13.3+) - REPLACES Z-Order + Partition
ALTER TABLE table_name CLUSTER BY (customer_id, event_date);

-- Vacuum (retention default 7 days)
VACUUM table_name RETAIN 168 HOURS;  -- 7 days minimum

-- Table Properties for Performance
TBLPROPERTIES (
  'delta.minReaderVersion' = '2',
  'delta.minWriterVersion' = '5',        -- for deletion vectors
  'delta.enableDeletionVectors' = 'true',
  'delta.autoOptimize.optimizeWrite' = 'true',
  'delta.autoOptimize.autoCompact' = 'true'
)
```

---

## 2. AZURE DATA FACTORY - Mapping Data Flow vs Spark Notebook

| Criteria | Mapping Data Flow | Spark Notebook |
|----------|-------------------|----------------|
| **Skill Set** | Low-code, UI-based | PySpark/SQL code |
| **Complexity** | Simple-transforms, standard patterns | Complex logic, custom UDFs, ML |
| **Debugging** | Data preview at each step | Standard IDE debugging |
| **Performance** | Good for standard ETL | Full Spark control |
| **Maintenance** | Version-controlled JSON | Git + code review |
| **Cost** | DF compute (per hour) | Databricks/Synapse Spark pools |
| **CI/CD** | ARM/Bicep + Data Flow scripts | Standard code deployment |

**Interview Answer:** "I use Mapping Data Flow for standard ELT (filter, aggregate, join, surrogate keys) because business analysts can review logic. For complex transformations (sessionization, ML feature engineering, custom algorithms), I use Spark notebooks with proper unit tests."

---

## 3. SYNAPSE SERVERLESS vs DEDICATED vs FABRIC WAREHOUSE

| Feature | Synapse Serverless SQL | Synapse Dedicated Pool | Fabric Warehouse |
|---------|------------------------|------------------------|------------------|
| **Compute** | Auto-scale, per-query | Provisioned DWUs | Auto-scale, per-query |
| **Storage** | External (ADLS/Blob) | Internal + External | OneLake (internal) |
| **T-SQL Surface** | Subset (no DDL, limited DML) | Full T-SQL | Near-full T-SQL |
| **Concurrency** | High (thousands) | Limited by DWUs | High |
| **Best For** | Ad-hoc, exploration, ELT landing | Heavy BI, complex ETL, concurrency | Modern lakehouse, Fabric-native |
| **Cost Model** | $5/TB processed | $1.51/DWU/hr (provisioned) | Fabric Capacity Units (FCU) |
| **Migration Path** | → Fabric Warehouse (easy) | → Fabric Warehouse (schema compatible) | Native |

**Key Insight:** Fabric Warehouse is the strategic direction. Serverless for exploration. Dedicated Pool for existing heavy workloads not yet migrated.

---

## 4. AZURE AI SEARCH - RAG ARCHITECTURE PATTERNS

### Index Schema (Vector + Hybrid)
```json
{
  "name": "rag-index",
  "fields": [
    {"name": "id", "type": "Edm.String", "key": true, "filterable": true},
    {"name": "content", "type": "Edm.String", "searchable": true, "analyzer": "en.lucene"},
    {"name": "content_vector", "type": "Collection(Edm.Single)", "searchable": true, "dimensions": 3072, "vectorSearchProfile": "my-profile"},
    {"name": "metadata", "type": "Edm.String", "filterable": true, "facetable": true},
    {"name": "source", "type": "Edm.String", "filterable": true},
    {"name": "chunk_index", "type": "Edm.Int32", "sortable": true}
  ],
  "vectorSearch": {
    "profiles": [{"name": "my-profile", "algorithm": "my-hnsw"}],
    "algorithms": [{"name": "my-hnsw", "kind": "hnsw", "hnswParameters": {"m": 4, "efConstruction": 400, "efSearch": 500, "metric": "cosine"}}]
  },
  "semantic": {
    "configurations": [{"name": "my-semantic", "prioritizedFields": {"titleField": {"fieldName": "metadata"}, "contentFields": [{"fieldName": "content"}], "keywordsFields": [{"fieldName": "source"}]} }],
  "defaultSemanticConfiguration": "my-semantic"
}
```

### Chunking Strategies
| Strategy | Chunk Size | Overlap | Best For |
|----------|------------|---------|----------|
| Fixed | 512-1024 tokens | 10-20% | General purpose |
| Semantic (by heading/section) | Variable | 0% | Structured docs (legal, technical) |
| Recursive (paragraph → sentence) | 256-512 | 50 tokens | Unstructured text |
| Agentic (LLM-based) | Variable | Dynamic | High-value, complex docs |

### Hybrid Search Query
```python
# Vector + Keyword + Semantic Re-ranking
results = search_client.search(
    search_text="user query",                    # keyword (BM25)
    vector_queries=[VectorizedQuery(vector=embedding, k_nearest_neighbors=50, fields="content_vector")],
    query_type=QueryType.SEMANTIC,              # semantic re-ranking
    semantic_configuration_name="my-semantic",
    select=["id", "content", "metadata", "source"],
    top=10
)
```

### Integrated Vectorization (Indexer-based)
```json
# Skillset with Azure OpenAI Embedding Skill
{
  "skills": [
    {
      "@odata.type": "#Microsoft.Skills.Text.AzureOpenAIEmbeddingSkill",
      "resourceUri": "https://<aoai>.openai.azure.com",
      "deploymentId": "text-embedding-3-large",
      "apiKey": "{{AOAI_KEY}}",
      "context": "/document",
      "inputs": [{"name": "text", "source": "/document/content"}],
      "outputs": [{"name": "embedding", "targetName": "content_vector"}]
    }
  ]
}
```

---

## 5. AZURE OPENAI - PRODUCTION PATTERNS

### Authentication (Managed Identity - Production Standard)
```python
from azure.identity import DefaultAzureCredential
from openai import AzureOpenAI

credential = DefaultAzureCredential()
token = credential.get_token("https://cognitiveservices.azure.com/.default")

client = AzureOpenAI(
    azure_endpoint="https://<resource>.openai.azure.com",
    azure_ad_token=token.token,
    api_version="2024-02-15-preview"
)
```

### Batch Inference at Scale (Cost Optimization)
```python
# Use Batch API for >1000 requests - 50% cost savings
from openai import AzureOpenAI
import jsonlines

# 1. Prepare JSONL file
with jsonlines.open("batch_input.jsonl", "w") as f:
    for i, record in enumerate(records):
        f.write({
            "custom_id": f"req-{i}",
            "method": "POST",
            "url": "/chat/completions",
            "body": {
                "model": "gpt-4o",
                "messages": [{"role": "user", "content": record["prompt"]}],
                "max_tokens": 500,
                "temperature": 0.1
            }
        })

# 2. Upload + Create Batch
batch_file = client.files.create(file=open("batch_input.jsonl", "rb"), purpose="batch")
batch_job = client.batches.create(
    input_file_id=batch_file.id,
    endpoint="/chat/completions",
    completion_window="24h"
)

# 3. Poll + Download Results
# Check status every 60s, download output_file_id when completed
```

### Cost Tracking (Per-Request)
```python
# response.usage gives prompt_tokens, completion_tokens, total_tokens
# Pricing (approx): GPT-4o $2.50/1M input, $10/1M output
# text-embedding-3-large $0.13/1M tokens

cost = (usage.prompt_tokens * 2.50 + usage.completion_tokens * 10.0) / 1_000_000
```

### Error Handling & Retry
```python
from tenacity import retry, stop_after_attempt, wait_exponential_jitter

@retry(
    wait=wait_exponential_jitter(initial=1, max=60),
    stop=stop_after_attempt(3),
    retry=retry_if_exception_type((RateLimitError, APIConnectionError, InternalServerError))
)
def call_aoai_with_retry(messages, **kwargs):
    return client.chat.completions.create(messages=messages, **kwargs)
```

---

## 6. MICROSOFT FABRIC - KEY ARCHITECTURE DECISIONS

### Capacity Planning (SKU Selection)
| SKU | CU (Capacity Units) | Use Case |
|-----|---------------------|----------|
| F2 | 2 | Dev/Test, small POC |
| F8 | 8 | Small team, light prod |
| F16 | 16 | Medium team, regular prod |
| F32 | 32 | Large team, heavy prod |
| F64 | 64 | Enterprise, multi-workspace |
| F128-F2048 | 128-2048 | Massive scale |

**Smoothing:** Fabric smooths usage over 24hr window. Burst up to 2x SKU for short periods.

### Lakehouse vs Warehouse Decision
```
USE LAKEHOUSE WHEN:
✓ Data science/ML workloads (PySpark, Pandas)
✓ Unstructured/semi-structured data (images, documents, logs)
✓ Need Delta Lake features (time travel, ACID, MERGE)
✓ Streaming ingestion (Eventstream, Structured Streaming)
✓ Polyglot workloads (SQL + Python + R)

USE WAREHOUSE WHEN:
✓ Traditional BI / SQL-heavy workloads
✓ T-SQL compatibility critical (stored procs, functions)
✓ High-concurrency reporting (Power BI Direct Lake)
✓ Team is SQL-first, minimal Spark skills
✓ Need cross-database queries, security at column-level
```

### OneLake Shortcuts (Zero-Copy Integration)
```python
# Create shortcut to external storage (ADLS Gen2, S3, GCS)
# No data movement - metadata pointer only

from notebookutils import mssparkutils

mssparkutils.fs.createShortcut(
    targetPath="abfss://container@storage.dfs.core.windows.net/path",
    shortcutPath="Files/external_data",
    shortcutName="adls_shortcut"
)

# Query directly via Spark SQL
spark.sql("SELECT * FROM Files.external_data.adls_shortcut")
```

---

## 7. CI/CD PATTERNS - BICEP FOR SYNAPSE/FABRIC/DATABRICKS

### Synapse Workspace (Bicep)
```bicep
resource workspace 'Microsoft.Synapse/workspaces@2021-06-01' = {
  name: workspaceName
  location: location
  identity: { type: 'SystemAssigned' }
  properties: {
    defaultDataLakeStorage: {
      accountUrl: 'https://${storageAccount}.dfs.core.windows.net'
      filesystem: 'synapse'
    }
    sqlAdministratorLogin: sqlAdmin
    sqlAdministratorLoginPassword: sqlPassword
    managedResourceGroupName: 'synapse-rg-${workspaceName}'
    workspaceRepositoryConfiguration: {
      type: 'GitHub'
      accountName: gitHubOrg
      repositoryName: repoName
      branchName: 'main'
      rootFolder: '/synapse'
      lastCommitId: ''
    }
  }
}
```

### Databricks Asset Bundles (DAB) - Modern Deployment
```yaml
# databricks.yml
bundle:
  name: data-engineering-pipeline
  uuid: {{uuid()}}

targets:
  dev:
    workspace:
      host: https://dbc-xxxx.cloud.databricks.com
    mode: development
  prod:
    workspace:
      host: https://dbc-xxxx.cloud.databricks.com
    mode: production

resources:
  jobs:
    daily-etl:
      name: Daily ETL - {{bundle.target}}
      tasks:
        - task_key: ingest
          job_cluster_key: shared-cluster
          notebook_task:
            notebook_path: ../notebooks/01_ingest
      job_clusters:
        - job_cluster_key: shared-cluster
          new_cluster:
            spark_version: 14.3.x-scala2.12
            node_type_id: Standard_DS3_v2
            num_workers: 2
```

### GitHub Actions Workflow
```yaml
# .github/workflows/deploy.yml
name: Deploy to Azure
on:
  push:
    branches: [main]
  workflow_dispatch:

jobs:
  deploy-synapse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: azure/login@v1
        with:
          creds: ${{ secrets.AZURE_CREDENTIALS }}
      - name: Deploy Synapse Bicep
        uses: azure/arm-deploy@v1
        with:
          resourceGroupName: rg-synapse-prod
          template: ./infra/synapse.bicep
          parameters: ./infra/synapse.prod.parameters.json

  deploy-databricks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: databricks/setup-cli@main
      - name: Deploy Bundle
        run: |
          databricks bundle deploy -t prod
        env:
          DATABRICKS_HOST: ${{ secrets.DATABRICKS_HOST }}
          DATABRICKS_TOKEN: ${{ secrets.DATABRICKS_TOKEN }}
```

---

## 8. PURVIEW GOVERNANCE - LINEAGE & CLASSIFICATION

### Automated Lineage (Synapse/Fabric/Databricks)
```python
# Purview Atlas REST API - Custom lineage for non-native sources
import requests
from azure.identity import DefaultAzureCredential

credential = DefaultAzureCredential()
token = credential.get_token("https://purview.azure.net/.default")

headers = {"Authorization": f"Bearer {token.token}", "Content-Type": "application/json"}

# Create process entity (transformation)
process = {
  "typeName": "Process",
  "attributes": {
    "name": "daily_customer_etl",
    "qualifiedName": "synapse://workspace/daily_customer_etl",
    "description": "Daily customer aggregation pipeline",
    "inputs": [{"typeName": "DataSet", "uniqueAttributes": {"qualifiedName": "adls://raw/customers"}}],
    "outputs": [{"typeName": "DataSet", "uniqueAttributes": {"qualifiedName": "synapse://warehouse/customers_mart"}}],
    "userDescription": "Aggregates raw customer events to daily grain"
  }
}

requests.post(f"https://{purview_account}.purview.azure.com/catalog/api/atlas/v2/entity/bulk",
              headers=headers, json={"entities": [process]})
```

### Sensitivity Labels (Auto-Classification)
```python
# Scan rule set for PII detection
scan_ruleset = {
  "name": "PII Detection Rules",
  "description": "Detect SSN, Credit Card, Email in all columns",
  "rules": [
    {"name": "SSN", "pattern": "\\d{3}-\\d{2}-\\d{4}", "columnTypes": ["string"]},
    {"name": "CreditCard", "pattern": "\\d{4}[- ]?\\d{4}[- ]?\\d{4}[- ]?\\d{4}", "columnTypes": ["string"]},
    {"name": "Email", "pattern": "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", "columnTypes": ["string"]}
  ]
}
```

---

## 9. MIGRATION PATTERNS - TERADATA/REDSHIFT → AZURE

### Assessment Tools
| Source | Tool | Output |
|--------|------|--------|
| Teradata | Azure Database Migration Service (DMS) + Schema Conversion | DDL scripts, compatibility % |
| Oracle | DMS + SQLines/ora2pg | Converted DDL |
| Redshift | AWS SCT + Manual review | Schema + data validation |
| Netezza | Custom scripts + DMS | DDL + data profile |

### Dual-Write Pattern (Zero-Downtime)
```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Source DB  │────▶│  CDC/Stream  │────▶│  Target DB  │
│ (Teradata)  │     │ (Debezium/   │     │ (Synapse/   │
│             │     │  GoldenGate) │     │  Fabric)    │
└─────────────┘     └──────────────┘     └─────────────┘
                           │
                    ┌──────▼──────┐
                    │ Validation  │
                    │ (Row counts,│
                    │  checksums) │
                    └─────────────┘
```

### PySpark Migration Script Template
```python
def migrate_table(source_jdbc, target_path, table_name, partition_col=None):
    """Generic table migration with optimization"""
    
    # Read with partitioning for large tables
    if partition_col:
        df = spark.read \
            .format("jdbc") \
            .option("url", source_jdbc) \
            .option("dbtable", table_name) \
            .option("partitionColumn", partition_col) \
            .option("lowerBound", 0) \
            .option("upperBound", 1000000) \
            .option("numPartitions", 16) \
            .load()
    else:
        df = spark.read.jdbc(source_jdbc, table_name)
    
    # Type mapping fixes
    df = fix_data_types(df, source_system="teradata")
    
    # Write to Delta with optimization
    df.write \
        .format("delta") \
        .mode("overwrite") \
        .option("overwriteSchema", "true") \
        .partitionBy("event_date") \  # if applicable
        .option("delta.autoOptimize.optimizeWrite", "true") \
        .save(f"{target_path}/{table_name}")
    
    # Validate
    validate_migration(source_jdbc, target_path, table_name)
```

---

## 10. BEHAVIORAL - STAR STORIES TEMPLATE

### Story 1: Large-Scale Migration (Teradata → Redshift/Synapse)
- **S:** United Airlines migration, 500+ tables, 50TB, zero-downtime requirement
- **T:** Lead engineer for 2 workstreams, responsible for pipeline reliability & timeline
- **A:** Built Excel-driven automation (2-3hr → 30min), implemented checkpointing/caching/bucketed joins, dual-write validation
- **R:** Completed 3 weeks early, zero data loss, 40% cost reduction vs on-prem

### Story 2: Framework Adoption (Autosys → Airflow)
- **S:** S&P Global, 200+ scheduled jobs, teams struggling with Airflow adoption
- **T:** Design centralized framework enabling self-service pipeline onboarding
- **A:** JSON-driven DAG generation, GitHub Actions CI/CD, comprehensive docs + training sessions
- **R:** 15 teams onboarded in 2 months, 80% reduction in DAG development time

### Story 3: Cost Optimization
- **S:** Databricks costs growing 30% QoQ, no visibility per workload
- **T:** Implement chargeback model and optimization program
- **A:** Built cost observability (Purview + Log Analytics), identified idle clusters, enabled Photon + auto-termination, right-sized pools
- **R:** 35% cost reduction ($200k/yr), teams now own their budgets

### Story 4: AI Integration (RAG Implementation)
- **S:** Internal knowledge base scattered across Confluence, SharePoint, PDFs
- **T:** Build RAG system for 500+ engineers to query technical docs
- **A:** Doc Intelligence → AI Search (hybrid) → AOAI GPT-4o, evaluation with RAGAS, feedback loop
- **R:** 85% answer accuracy, 200+ daily active users, reduced Slack questions by 40%

### Story 5: Cross-Team Influence (Standards Adoption)
- **S:** 5 teams using different pipeline patterns, inconsistent quality
- **T:** Establish org-wide data engineering standards
- **A:** Created RFC process, built shared libraries (logging, config, testing), pair-programmed adoption
- **R:** 100% adoption in 6 months, incident rate dropped 60%

### Story 6: Technical Failure & Recovery
- **S:** Spark job silently produced wrong aggregates for 3 days (join skew)
- **T:** Root cause, fix, prevent recurrence
- **A:** Implemented AQE skew join, added data quality checks (Great Expectations), built alerting on row count anomalies
- **R:** Zero recurrence in 18 months, pattern adopted org-wide

---

## 11. QUICK REFERENCE - KEY NUMBERS TO MEMORIZE

| Metric | Value | Context |
|--------|-------|---------|
| **Delta Lake** | 128MB-1GB | Target file size after OPTIMIZE |
| **Spark Shuffle Partitions** | 2-3x cores | Default 200, tune for data size |
| **Broadcast Threshold** | 10MB (default) | `spark.sql.autoBroadcastJoinThreshold` |
| **AOAI Token Limits** | 128k (GPT-4o), 4k (embeddings) | Context window / output |
| **AI Search Vector Dims** | 1536 (ada-002), 3072 (3-large) | Match embedding model |
| **Fabric SKU Smoothing** | 24-hour window | Burst up to 2x |
| **Synapse Serverless** | $5/TB scanned | Pay per query |
| **DP-203 Pass** | ~700/1000 | ~2-3 weeks prep |
| **DP-600 Pass** | ~700/1000 | ~3-4 weeks prep (newer) |

---

## 12. QUESTIONS TO ASK INTERVIEWER (Shows Seniority)

1. "What's your current lakehouse architecture - Fabric, Synapse, Databricks, or hybrid?"
2. "How do you handle schema evolution and data contracts between producers/consumers?"
3. "What's your AI/ML integration strategy - batch scoring, real-time, RAG?"
4. "How do you manage cost attribution across teams/workloads?"
5. "What's the biggest data quality challenge you're facing today?"
6. "How does the team handle on-call / incident response for pipeline failures?"
7. "What's the migration roadmap for legacy systems (if any)?"
8. "How do you evaluate new Azure services (Fabric, AI Search updates) before adoption?"

---

## 13. AI/AGENTIC AI CHEAT SHEETS (Dec 2026 - Must Know)

### LangChain/LangGraph Quick Reference
```python
# 1. LCEL Chain (LangChain Expression Language)
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

chain = (
    ChatPromptTemplate.from_template("Summarize: {text}")
    | llm
    | StrOutputParser()
)
result = chain.invoke({"text": "long document..."})

# 2. RAG Chain with Retrieval
from langchain.chains import RetrievalQA

qa = RetrievalQA.from_chain_type(
    llm=llm,
    chain_type="stuff",  # or "map_reduce", "refine"
    retriever=vector_store.as_retriever(search_kwargs={"k": 5})
)

# 3. Agent with Tools (ReAct / OpenAI Functions)
from langchain.agents import create_openai_functions_agent, AgentExecutor

tools = [search_tool, sql_tool, calculator_tool]
agent = create_openai_functions_agent(llm, tools, prompt)
agent_executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
result = agent_executor.invoke({"input": "What's the population of Tokyo?"})

# 4. LangGraph (State Machine for Multi-Agent)
from langgraph.graph import StateGraph, END
from typing import TypedDict, List

class AgentState(TypedDict):
    query: str
    retrieved_docs: List[str]
    answer: str
    iterations: int

def retrieve(state: AgentState):
    docs = retriever.get_relevant_documents(state["query"])
    return {"retrieved_docs": docs, "iterations": state["iterations"] + 1}

def should_continue(state: AgentState):
    if state["iterations"] > 3:
        return "generate"
    # Verify quality, decide to re-retrieve or generate
    return "retrieve" if needs_more_docs else "generate"

workflow = StateGraph(AgentState)
workflow.add_node("retrieve", retrieve)
workflow.add_node("generate", generate_answer)
workflow.add_conditional_edges("retrieve", should_continue, {"retrieve": "retrieve", "generate": "generate"})
workflow.set_entry_point("retrieve")
app = workflow.compile()
```

### Vector Database Comparison (Dec 2026)
| Feature | Pinecone | Weaviate | Qdrant | Chroma | pgvector |
|---------|----------|----------|--------|--------|----------|
| **Hosting** | Managed only | Self-host or cloud | Self-host or cloud | Self-host | Postgres extension |
| **Multi-modal** | No | Yes (CLIP, custom) | Yes | No | No |
| **Hybrid Search** | No | Yes (BM25 + Vector) | Yes | No | No (needs pg_trgm) |
| **Filtering** | Metadata | GraphQL/JSON | JSON | Metadata | SQL WHERE |
| **Scale** | Billions | Billions | Billions | Millions | Millions |
| **Cost** | $$$ | $$ (self-host: $) | $$ (self-host: $) | Free | $ (Postgres) |
| **Best For** | Simple, managed | Multi-modal, complex | High performance | Prototypes | Existing Postgres |
| **Agentic Features** | Basic | Generative Feedback Loops | Query Planning | Basic | Manual |

### RAG Evaluation (RAGAS - Production Standard)
```python
from ragas import evaluate
from ragas.metrics import (
    faithfulness, 
    answer_relevancy, 
    context_precision, 
    context_recall,
    context_entity_recall  # For entity-heavy domains
)

# Dataset format
dataset = {
    "question": ["What is the capital of France?", ...],
    "answer": ["The capital of France is Paris.", ...],
    "contexts": [[["France is a country...", "Paris is the capital..."]], ...],
    "ground_truth": ["Paris", ...]  # Optional but recommended
}

# Evaluate
result = evaluate(
    dataset,
    metrics=[
        faithfulness,           # No hallucination (0-1)
        answer_relevancy,       # Answers the question (0-1)
        context_precision,      # Retrieved docs relevant (0-1)
        context_recall,         # All needed context retrieved (0-1)
        context_entity_recall   # Entities in ground truth found in context (0-1)
    ]
)
print(result)  
# Target: faithfulness > 0.9, answer_relevancy > 0.85, context_precision > 0.8
```

### Advanced RAG Patterns (Dec 2026 - Expected Knowledge)

| Pattern | When to Use | Complexity | Key Components |
|---------|-------------|------------|----------------|
| **Basic RAG** | Simple Q&A, static docs | Low | Retrieve → Generate |
| **Multi-Query RAG** | Ambiguous queries, broad topics | Medium | Query expansion → Parallel retrieve → Dedupe |
| **Agentic RAG** | Complex reasoning, tool needed | High | Agent decides when/what to retrieve |
| **Corrective RAG (CRAG)** | Noisy retrieval, quality varies | High | Evaluate retrieval → Rewrite query if poor |
| **Self-RAG** | Need self-correction loops | High | Critique → Revise → Verify loop |
| **Graph RAG** | Multi-hop reasoning, entities | High | Knowledge Graph + Vector search |
| **HyDE** | No labeled queries, zero-shot | Medium | Hypothetical answer → Embed → Retrieve |

### Prompt Engineering Patterns (Production)
| Pattern | Use Case | Example |
|---------|----------|---------|
| **Few-shot** | Classification, formatting | "Example 1: ... Example 2: ... Now classify: ..." |
| **Chain-of-thought** | Reasoning, math | "Let's think step by step: First, ... Second, ..." |
| **ReAct** | Tool use | "Thought: I need to search. Action: search('query'). Observation: ..." |
| **Self-consistency** | Reduce errors | Generate 5 answers → majority vote |
| **Structured output** | JSON, XML | "Return JSON with keys: {name, age, city}" (use JSON mode) |
| **Function calling** | API integration | Schema-defined tools with parallel execution |

### Cost Optimization Techniques (Dec 2026)
| Technique | Savings | Complexity | Implementation |
|-----------|---------|------------|----------------|
| **Semantic caching** | 70-90% | Low | Redis + embedding similarity (cosine > 0.95) |
| **Prompt compression** | 20-40% | Medium | LLMLingua, selective context |
| **Model tiering** | 50-70% | Medium | Router: SLM (Phi-3) for simple → LLM (GPT-4o) for complex |
| **Batch API** | 50% (OpenAI) | Low | Async batch endpoint, 24hr window |
| **Fine-tuned SLM** | 80-95% | High | LoRA on Phi-3/Llama 3.2 for domain task |
| **Speculative decoding** | 30-50% latency | High | Small draft model + large verifier |
| **RAG-only (no LLM)** | 95%+ | Medium | Embedding similarity + reranker for classification |

### LLMOps Production Checklist
```python
# Production LLM wrapper - copy-paste ready
from functools import lru_cache
import hashlib
from tenacity import retry, stop_after_attempt, wait_exponential
from opentelemetry import trace

tracer = trace.get_tracer(__name__)

class ProductionLLM:
    def __init__(self, llm, cache_ttl=3600):
        self.llm = llm
        self.cache = {}
        self.cost_tracker = CostTracker()
        self.guardrails = Guardrails()
    
    @tracer.start_as_current_span("llm_call")
    @retry(wait=wait_exponential(min=1, max=60), stop=stop_after_attempt(3))
    def __call__(self, prompt: str, **kwargs) -> str:
        # 1. Input guardrails (PII, policy, injection)
        if not self.guardrails.validate_input(prompt):
            raise ValueError("Input failed guardrails")
        
        # 2. Semantic cache check
        cache_key = hashlib.md5(f"{prompt}{kwargs}".encode()).hexdigest()
        if cache_key in self.cache:
            self.cost_tracker.log_cache_hit()
            return self.cache[cache_key]
        
        # 3. LLM call with tracing
        span = trace.get_current_span()
        span.set_attribute("prompt_length", len(prompt))
        span.set_attribute("model", kwargs.get("model", "unknown"))
        
        response = self.llm(prompt, **kwargs)
        
        # 4. Output guardrails
        if not self.guardrails.validate_output(response):
            raise ValueError("Output failed guardrails")
        
        # 5. Cost tracking
        self.cost_tracker.log(prompt, response, kwargs.get("model"))
        
        # 6. Cache result
        self.cache[cache_key] = response
        
        span.set_attribute("response_length", len(response))
        return response
```

### Multi-Agent Patterns (CrewAI / LangGraph)
```python
# CrewAI - Role-based agents
from crewai import Agent, Task, Crew, Process

researcher = Agent(
    role="Market Researcher",
    goal="Find latest trends in {topic}",
    backstory="Expert analyst with 10 years experience",
    tools=[search_tool, scraper_tool],
    verbose=True
)

writer = Agent(
    role="Content Writer",
    goal="Write engaging article about {topic}",
    backstory="Award-winning journalist",
    tools=[],
    verbose=True
)

editor = Agent(
    role="Editor",
    goal="Polish and fact-check the article",
    backstory="Senior editor at top publication",
    tools=[fact_check_tool],
    verbose=True
)

crew = Crew(
    agents=[researcher, writer, editor],
    tasks=[research_task, write_task, edit_task],
    process=Process.sequential,  # or Process.hierarchical
    verbose=True
)

result = crew.kickoff(inputs={"topic": "Agentic AI in 2026"})
```

```python
# LangGraph - State machine for complex workflows
from langgraph.graph import StateGraph, END
from langgraph.checkpoint import MemorySaver

# With persistence (survives restarts)
app = workflow.compile(checkpointer=MemorySaver())

# Stream execution with human-in-the-loop
for chunk in app.stream({"query": "user question"}, config={"configurable": {"thread_id": "123"}}):
    if "human_review" in chunk:
        # Pause for human approval
        approval = get_human_approval(chunk["human_review"])
        chunk = app.invoke(Command(resume=approval), config)
```

### Fine-tuning Quick Reference (LoRA/QLoRA)
```python
# QLoRA with PEFT + Hugging Face Trainer
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from trl import SFTTrainer

# 4-bit quantization config
bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.float16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.2-3B-Instruct",
    quantization_config=bnb_config,
    device_map="auto"
)

model = prepare_model_for_kbit_training(model)

# LoRA config
lora_config = LoraConfig(
    r=16,                    # Rank
    lora_alpha=32,           # Alpha
    target_modules=["q_proj", "v_proj", "k_proj", "o_proj"],
    lora_dropout=0.05,
    bias="none",
    task_type="CAUSAL_LM",
)

model = get_peft_model(model, lora_config)

# Train
trainer = SFTTrainer(
    model=model,
    train_dataset=train_dataset,
    dataset_text_field="text",
    max_seq_length=2048,
    tokenizer=tokenizer,
    args=TrainingArguments(
        output_dir="./output",
        per_device_train_batch_size=4,
        gradient_accumulation_steps=4,
        learning_rate=2e-4,
        num_train_epochs=3,
        fp16=True,
        logging_steps=10,
    ),
)

trainer.train()
```

---

## 14. UPDATED KEY NUMBERS TO MEMORIZE (Dec 2026)

| Metric | Value | Context |
|--------|-------|---------|
| **Delta Lake** | 128MB-1GB | Target file size after OPTIMIZE |
| **Spark Shuffle Partitions** | 2-3x cores | Default 200, tune for data size |
| **Broadcast Threshold** | 10MB (default) | `spark.sql.autoBroadcastJoinThreshold` |
| **AOAI Token Limits** | 128k (GPT-4o), 200k (o1) | Context window / output |
| **AI Search Vector Dims** | 1536 (ada-002), 3072 (3-large) | Match embedding model |
| **Fabric SKU Smoothing** | 24-hour window | Burst up to 2x |
| **Synapse Serverless** | $5/TB scanned | Pay per query |
| **AOAI Batch API** | 50% discount | 24hr completion window |
| **Semantic Cache Hit Rate** | 70-90% | Typical for repetitive queries |
| **LoRA Rank (r)** | 8-64 | 16-32 typical for domain adaptation |
| **QLoRA Bits** | 4-bit (nf4) | Standard for consumer GPUs |
| **RAGAS Faithfulness Target** | > 0.9 | Production threshold |
| **DP-203 Pass** | ~700/1000 | ~2-3 weeks prep |
| **DP-600 Pass** | ~700/1000 | ~3-4 weeks prep |
| **AI-102 Pass** | ~700/1000 | ~3-4 weeks prep |

---

## 15. QUESTIONS TO ASK INTERVIEWER (Shows Seniority - Dec 2026)

1. "What's your current **AI-native lakehouse architecture** - Fabric, Databricks, or hybrid with agentic workflows?"
2. "How do you handle **schema evolution for embeddings, prompts, and agent configurations**?"
3. "What's your **LLM evaluation strategy** - RAGAS, GPT-as-judge, human sampling, drift detection?"
4. "How do you manage **cost attribution across data pipelines AND LLM workloads**?"
5. "What's your **guardrails/safety implementation** for LLM inputs and outputs?"
6. "How does the team handle **on-call for agentic system failures** - LangGraph state debugging?"
7. "What's the **migration roadmap for legacy systems with AI-assisted code generation**?"
8. "How do you evaluate **new Azure AI services (Fabric Copilot, AI Search updates, new models)** before adoption?"
9. "What's your **model routing strategy** - SLM vs LLM, when to use each?"
10. "How do you handle **multi-agent consensus and human-in-the-loop escalation**?"

---

*Print this, memorize the tables, practice the STAR stories aloud. Good luck!*