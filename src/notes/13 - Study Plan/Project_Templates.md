# Portfolio Project Starters (Dec 2026 - AI-Native Focus)
**Copy these to GitHub and customize - each demonstrates a different skill area**

---

## PROJECT 1: AI-Enriched Lakehouse (Fabric + AI Search + AOAI + LangGraph)
**Story:** "Built end-to-end **Agentic RAG system** for unstructured document analytics with self-correction"

### Architecture (Dec 2026 - Agentic-First)
```
PDFs/Word/Images → Fabric OneLake (Raw)
    ↓
Document Intelligence (Layout + Tables + GPT-4V for images)
    ↓
Semantic Chunking (by heading) + Table/Image extraction
    ↓
Embeddings: text-embedding-3-large + CLIP for images
    ↓
AI Search Index (Vector + Hybrid BM25 + Semantic Ranker)
    ↓
**LangGraph Agentic RAG:**
  Query Router → Multi-Query Generator → Parallel Retrieval 
  → Cross-Encoder Rerank → Verification Agent → Synthesis
    ↓
AOAI GPT-4o/o1 Chat Completion with Citations
    ↓
Power BI / Fabric Dashboard + **Copilot for natural language queries**
```

### Key Differentiators for 2026
- **Agentic RAG** - not just retrieve, but route, refine, verify
- **Multi-modal** - handles tables, charts, images with GPT-4V
- **Self-correction** - if retrieval quality low, agent rewrites query and retries
- **Citation tracking** - every claim linked to source doc + page + confidence

### Repository Structure
```
ai-enriched-lakehouse/
├── README.md                 # Architecture diagram + decisions
├── infra/
│   ├── main.bicep           # Fabric workspace, AI Search, AOAI, Storage
│   ├── main.parameters.json
│   └── modules/
│       ├── fabric.bicep
│       ├── ai-search.bicep
│       └── aoai.bicep
├── pipelines/
│   ├── document_ingestion.ipynb    # PySpark: read → Doc Intel → chunk
│   ├── embedding_generation.ipynb  # Batch embeddings via AOAI
│   └── index_update.ipynb          # AI Search indexer / push API
├── rag/
│   ├── query_engine.py      # Hybrid search + semantic rank + AOAI
│   ├── evaluation.py        # RAGAS metrics (faithfulness, relevance)
│   └── api/
│       └── main.py          # FastAPI endpoint for chat
├── monitoring/
│   ├── cost_tracking.ipynb
│   └── quality_dashboard.pbix
├── .github/workflows/
│   ├── deploy-infra.yml
│   └── deploy-code.yml
└── tests/
    ├── test_chunking.py
    ├── test_embeddings.py
    └── test_rag_pipeline.py
```

### Key Code Snippets

**Document Intelligence + Chunking:**
```python
# pipelines/document_ingestion.ipynb
from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeDocumentRequest
from langchain.text_splitter import MarkdownHeaderTextSplitter

def process_document(blob_path: str) -> list[dict]:
    # 1. Analyze with Document Intelligence (Layout model)
    poller = doc_intel_client.begin_analyze_document(
        "prebuilt-layout",
        AnalyzeDocumentRequest(url_source=blob_sas_url),
        output_content_format="markdown"
    )
    result = poller.result()
    
    # 2. Semantic chunking by headers
    splitter = MarkdownHeaderTextSplitter(
        headers_to_split_on=[("#", "Header 1"), ("##", "Header 2"), ("###", "Header 3")]
    )
    chunks = splitter.split_text(result.content)
    
    # 3. Enrich with metadata
    return [{
        "content": chunk.page_content,
        "metadata": {
            "source": blob_path,
            "headers": chunk.metadata,
            "page_numbers": extract_page_numbers(chunk, result)
        }
    } for chunk in chunks]
```

**Hybrid RAG Query:**
```python
# rag/query_engine.py
from azure.search.documents import SearchClient
from azure.search.documents.models import VectorizedQuery, QueryType
from openai import AzureOpenAI

class RAGEngine:
    def __init__(self, search_client: SearchClient, aoai_client: AzureOpenAI):
        self.search = search_client
        self.aoai = aoai_client
    
    def query(self, question: str, top_k: int = 5) -> dict:
        # 1. Generate embedding
        embedding = self.aoai.embeddings.create(
            model="text-embedding-3-large",
            input=question
        ).data[0].embedding
        
        # 2. Hybrid search (vector + keyword + semantic)
        results = self.search.search(
            search_text=question,
            vector_queries=[VectorizedQuery(vector=embedding, k_nearest_neighbors=50, fields="content_vector")],
            query_type=QueryType.SEMANTIC,
            semantic_configuration_name="default",
            select=["id", "content", "metadata", "source"],
            top=top_k
        )
        
        # 3. Build context
        context = "\n\n".join([f"[Source: {r['source']}]\n{r['content']}" for r in results])
        
        # 4. Generate answer
        response = self.aoai.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": "Answer using only the provided context. Cite sources."},
                {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"}
            ],
            temperature=0.1,
            max_tokens=1000
        )
        
        return {
            "answer": response.choices[0].message.content,
            "sources": [{"source": r["source"], "score": r["@search.score"]} for r in results],
            "tokens_used": response.usage.total_tokens
        }
```

---

## PROJECT 2: Real-time Agentic Fraud Detection Pipeline
**Story:** "Sub-second **multi-agent AI scoring** on streaming transactions with human-in-the-loop escalation"

### Architecture (Dec 2026 - Agentic Streaming)
```
Kafka/Event Hubs (Transactions)
    ↓
Flink / Spark Structured Streaming (Feature Engineering)
    ↓
Windowed Aggregations → Feature Store (Feast/Delta)
    ↓
**LangGraph Multi-Agent Scoring:**
  Router Agent → Specialist Agents (Velocity, Pattern, Network, Geo)
  → Consensus Agent → Confidence Scorer
    ↓
High Confidence (>0.9): Auto-decision (Approve/Block)
Medium Confidence (0.5-0.9): Queue for Review Agent
Low Confidence (<0.5): Escalate to Human Analyst
    ↓
Delta Lake (Scored Events) + Feature Store Update
    ↓
Activator / Logic Apps → Real-time Dashboard + Alerts
```

### Key Differentiators for 2026
- **Multi-agent consensus** instead of single model
- **Human-in-the-loop** with Activator for medium-confidence cases
- **Feature store integration** for real-time feature freshness
- **Explainable decisions** - each agent provides reasoning trace

### Key Code Snippets

**Structured Streaming with Batch Scoring:**
```python
# streaming/fraud_job.py
from pyspark.sql import SparkSession
from pyspark.sql.functions import *
from pyspark.sql.types import *

spark = SparkSession.builder \
    .appName("FraudDetectionStreaming") \
    .config("spark.sql.streaming.checkpointLocation", "/mnt/checkpoints/fraud") \
    .getOrCreate()

# 1. Read from Event Hubs
transactions = spark.readStream \
    .format("eventhubs") \
    .option("eventhubs.connectionString", eh_conn_str) \
    .option("eventhubs.consumerGroup", "$Default") \
    .load()

# 2. Parse JSON
schema = StructType([
    StructField("transaction_id", StringType()),
    StructField("customer_id", StringType()),
    StructField("amount", DoubleType()),
    StructField("merchant_category", StringType()),
    StructField("timestamp", TimestampType()),
    StructField("location", StringType())
])

parsed = transactions.select(from_json(col("body").cast("string"), schema).alias("data")).select("data.*")

# 3. Feature Engineering - Windowed Aggregations
windowed = parsed \
    .withWatermark("timestamp", "10 minutes") \
    .groupBy("customer_id", window("timestamp", "5 minutes", "1 minute")) \
    .agg(
        count("*").alias("txn_count_5m"),
        sum("amount").alias("total_amount_5m"),
        avg("amount").alias("avg_amount_5m"),
        countDistinct("merchant_category").alias("unique_merchants_5m"),
        countDistinct("location").alias("unique_locations_5m")
    )

# 4. Batch Scoring UDF (Vectorized for performance)
@pandas_udf(StructType([
    StructField("fraud_score", DoubleType()),
    StructField("risk_level", StringType()),
    StructField("model_version", StringType())
]))
def score_batch(pdf: pd.DataFrame) -> pd.DataFrame:
    # Call AOAI Batch API or local model
    features = pdf[["txn_count_5m", "total_amount_5m", "avg_amount_5m", "unique_merchants_5m", "unique_locations_5m"]]
    scores = model.predict_proba(features)[:, 1]  # or AOAI batch call
    
    return pd.DataFrame({
        "fraud_score": scores,
        "risk_level": pd.cut(scores, bins=[0, 0.3, 0.7, 1.0], labels=["LOW", "MEDIUM", "HIGH"]),
        "model_version": "v1.2.0"
    })

scored = windowed.join(score_batch(windowed.select("txn_count_5m", "total_amount_5m", "avg_amount_5m", "unique_merchants_5m", "unique_locations_5m")), how="left")

# 5. Write to Delta (Silver) with partitioning
scored.writeStream \
    .format("delta") \
    .option("checkpointLocation", "/mnt/checkpoints/fraud/silver") \
    .partitionBy("window.start") \
    .outputMode("append") \
    .start("/mnt/delta/silver/fraud_scored")

spark.streams.awaitAnyTermination()
```

---

## PROJECT 3: AI-Assisted Migration Framework (Template-Driven + LLM Code Gen)
**Story:** "Automated 85% of Teradata → Fabric migration using **LLM-assisted code generation** and config-driven approach"

### Architecture (Dec 2026 - AI-Augmented Migration)
```
Excel/YAML Config (Table mappings, transformations, business rules)
    ↓
**LLM-Assisted Code Generation Layer:**
  - Schema Mapper Agent (Teradata DDL → Fabric DDL)
  - Transform Generator Agent (Business logic → PySpark/SQL)
  - Test Generator Agent (Unit tests + Data quality checks)
  - Documentation Agent (README + Data dictionary)
    ↓
Human Review Checkpoint (GitHub PR)
    ↓
Databricks Jobs / Fabric Pipelines (Deployed via DAB/Bicep)
    ↓
**AI-Powered Validation Suite:**
  - Row counts + Checksums + Statistical profiling
  - **LLM-based semantic validation** (business rule verification)
  - Anomaly detection on migrated data
    ↓
Cutover Automation (Dual-write → Switch → Decommission)
```

### Key Differentiators for 2026
- **LLM agents generate migration code** - not just templates, but intelligent translation
- **Semantic validation** - LLM verifies business logic correctness, not just row counts
- **Human-in-the-loop** - GitHub PR review for generated code
- **Iterative refinement** - failed validations feed back to generator agents

### Repository Structure
```
migration-framework/
├── README.md
├── config/
│   ├── tables.xlsx              # Master configuration
│   ├── environments/
│   │   ├── dev.yaml
│   │   ├── test.yaml
│   │   └── prod.yaml
│   └── templates/
│       ├── ingestion.j2         # Jinja2 template for ingestion notebook
│       ├── transformation.j2
│       └── validation.j2
├── framework/
│   ├── __init__.py
│   ├── config_loader.py         # Parse Excel/YAML
│   ├── template_renderer.py     # Jinja2 rendering
│   ├── pipeline_generator.py    # Generate DAGs/Notebooks
│   ├── validators.py            # Data quality checks
│   └── deployer.py              # Deploy to Databricks/Fabric
├── generated/                   # Output (gitignored)
│   ├── notebooks/
│   ├── dags/
│   └── deployment/
├── tests/
│   ├── test_config_loader.py
│   ├── test_templates.py
│   └── test_end_to_end.py
├── cli/
│   └── migrate.py               # CLI entry point
├── .github/workflows/
│   ├── validate-config.yml
│   └── deploy-generated.yml
└── docs/
    ├── config_guide.md
    ├── template_guide.md
    └── runbook.md
```

### Key Code Snippets

**Config-Driven Pipeline Generation:**
```python
# framework/pipeline_generator.py
from jinja2 import Environment, FileSystemLoader
from pathlib import Path
import pandas as pd

class PipelineGenerator:
    def __init__(self, config_path: str, template_dir: str):
        self.config = pd.read_excel(config_path, sheet_name=None)
        self.env = Environment(loader=FileSystemLoader(template_dir))
    
    def generate_all(self, output_dir: Path, env: str):
        tables = self.config["tables"]
        env_config = self._load_env_config(env)
        
        for _, table in tables.iterrows():
            if not table["active"]:
                continue
            
            context = {
                "table": table.to_dict(),
                "env": env_config,
                "source_system": table["source_system"],
                "target_schema": table["target_schema"],
                "partition_column": table.get("partition_column"),
                "incremental_column": table.get("incremental_column"),
                "transformations": self._parse_transformations(table["transformations"])
            }
            
            # Generate ingestion notebook
            self._render_template("ingestion.j2", context, output_dir / "notebooks" / f"01_ingest_{table['target_table']}.py")
            
            # Generate transformation notebook
            self._render_template("transformation.j2", context, output_dir / "notebooks" / f"02_transform_{table['target_table']}.py")
            
            # Generate validation notebook
            self._render_template("validation.j2", context, output_dir / "notebooks" / f"03_validate_{table['target_table']}.py")
        
        # Generate orchestrator (Airflow DAG / Fabric Pipeline / Databricks Job)
        self._generate_orchestrator(tables, output_dir, env)
    
    def _render_template(self, template_name: str, context: dict, output_path: Path):
        template = self.env.get_template(template_name)
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(template.render(**context))
```

**Validation Framework:**
```python
# framework/validators.py
from pyspark.sql import DataFrame
from typing import Dict, List
import hashlib

class MigrationValidator:
    def __init__(self, source_jdbc: str, target_path: str):
        self.source_jdbc = source_jdbc
        self.target_path = target_path
    
    def validate_table(self, table_name: str, key_columns: List[str]) -> Dict:
        """Comprehensive validation: counts, checksums, sampling"""
        
        source_df = self._read_source(table_name)
        target_df = self._read_target(table_name)
        
        results = {
            "table": table_name,
            "source_count": source_df.count(),
            "target_count": target_df.count(),
            "count_match": False,
            "checksum_match": False,
            "sample_mismatches": [],
            "null_diffs": {}
        }
        
        # 1. Row count
        results["count_match"] = results["source_count"] == results["target_count"]
        
        # 2. Checksum (MD5 of all columns concatenated)
        source_checksum = self._compute_checksum(source_df)
        target_checksum = self._compute_checksum(target_df)
        results["checksum_match"] = source_checksum == target_checksum
        
        # 3. Null profile comparison
        for col in source_df.columns:
            source_nulls = source_df.filter(col(col).isNull()).count()
            target_nulls = target_df.filter(col(col).isNull()).count()
            if source_nulls != target_nulls:
                results["null_diffs"][col] = {"source": source_nulls, "target": target_nulls}
        
        # 4. Sample comparison (1000 rows by key)
        if key_columns:
            mismatches = self._compare_samples(source_df, target_df, key_columns)
            results["sample_mismatches"] = mismatches[:10]  # Limit output
        
        return results
    
    def _compute_checksum(self, df: DataFrame) -> str:
        # Efficient checksum using Spark
        concat_col = concat_ws("|", *[col(c) for c in df.columns])
        checksum_df = df.select(md5(concat_col).alias("row_hash")) \
                       .groupBy() \
                       .agg(sum("row_hash").alias("total_hash"))
        return checksum_df.collect()[0]["total_hash"]
```

---

## PROJECT 4: Cost Observatory (FinOps for Data + AI)
**Story:** "Built real-time cost attribution across 50+ pipelines **and LLM workloads**, reduced total spend 35%"

### Architecture (Dec 2026 - Including LLM Costs)
```
Azure Cost Management API / Log Analytics
    ↓
Purview (Lineage + Classification + **AI Model Registry**)
    ↓
Databricks/Synapse/Fabric Job Metrics + **AOAI/API Cost Logs**
    ↓
**LLM Cost Tracker:** Token counting, Model routing costs, Cache hit rates
    ↓
Delta Lake (Unified Cost Fact Table: Data + AI)
    ↓
Power BI Dashboard (Per-team, per-pipeline, **per-model, per-agent**, anomaly detection)
    ↓
**Optimization Agent:** Recommends model tiering, caching, batching
```

### Key Differentiators for 2026
- **Unified cost view** - Data pipelines + LLM API calls in single dashboard
- **Per-agent cost tracking** - Multi-agent systems show cost per agent
- **Optimization agent** - LLM analyzes patterns and recommends savings
- **Budget guardrails** - Auto-throttle expensive agents when budget exceeded

### Key Metrics to Track
| Dimension | Metrics |
|-----------|---------|
| **Pipeline** | Duration, DBU hours, data processed, cost per run |
| **Team/Project** | Total cost, trend, budget vs actual |
| **Workload Type** | ETL vs ML vs BI vs Ad-hoc |
| **Time** | Hourly, daily, monthly rollups |
| **Anomalies** | Cost spike detection (>2σ), idle clusters, over-provisioned pools |

### Sample Query (Cost per Pipeline)
```sql
-- Delta table: cost_events
SELECT 
    pipeline_name,
    team,
    workload_type,
    DATE_TRUNC('day', start_time) as run_date,
    SUM(dbu_hours * dbu_rate_usd) as compute_cost_usd,
    SUM(data_processed_gb * storage_rate_usd) as storage_cost_usd,
    AVG(duration_minutes) as avg_duration_min,
    COUNT(*) as run_count
FROM cost_events
WHERE start_time >= DATE_SUB(CURRENT_DATE(), 30)
GROUP BY pipeline_name, team, workload_type, DATE_TRUNC('day', start_time)
ORDER BY run_date DESC, compute_cost_usd DESC
```

---

## DEPLOYMENT CHECKLIST (For Each Project)

- [ ] **README** with architecture diagram (Mermaid/draw.io)
- [ ] **Bicep/ARM** for all Azure resources
- [ ] **GitHub Actions** for CI/CD (lint → test → deploy)
- [ ] **Unit tests** for core logic (>80% coverage)
- [ ] **Integration test** (deploy to dev, run smoke test)
- [ ] **Documentation**: Runbook, troubleshooting, scaling guide
- [ ] **Cost estimate** (monthly $ for prod-scale)
- [ ] **Security**: Managed Identity, Private Endpoints, Purview scanning
- [ ] **Monitoring**: Alerts for failures, SLA breaches, cost anomalies

---

## HOW TO PRESENT IN INTERVIEWS

### 30-Second Elevator Pitch per Project
> "I built an **AI-Enriched Lakehouse** on Microsoft Fabric that ingests unstructured documents, uses Document Intelligence for layout-aware extraction, generates embeddings via Azure OpenAI, and serves a RAG chatbot through AI Search with hybrid vector/keyword search. The pipeline processes 10K+ documents daily with 95%+ answer accuracy measured via RAGAS. Key challenge was optimizing chunking strategy for technical docs - solved by semantic header-based chunking which improved retrieval precision by 23%."

### Technical Deep-Dive Talking Points (2-3 min each)
1. **Architecture Decision:** "Why Fabric over Synapse/Databricks? OneLake shortcuts eliminated data copies..."
2. **Scale Challenge:** "Processing 10K docs/day - used batch embedding API (50% cost savings) + AI Search indexer..."
3. **Quality Assurance:** "Implemented RAGAS evaluation pipeline - faithfulness, answer relevance, context precision..."
4. **Cost Optimization:** "Monitored per-document cost, switched to text-embedding-3-small for low-value docs..."
5. **Production Hardening:** "Circuit breakers for AOAI rate limits, PII detection via Purview before indexing..."

---

## GITHUB REPO SETUP (One-Time)

```bash
# Create repo with template
gh repo create azure-ai-lakehouse --public --description "AI-Enriched Lakehouse on Fabric + AOAI + AI Search"

# Branch protection
gh api repos/:owner/:repo/branches/main/protection \
  --method PUT \
  -f required_status_checks='{"strict":true,"contexts":["lint","test","deploy-dev"]}' \
  -f enforce_admins=true \
  -f required_pull_request_reviews='{"required_approving_review_count":1}'

# Environments
gh api repos/:owner/:repo/environments/dev --method PUT -f wait_timer=0
gh api repos/:owner/:repo/environments/prod --method PUT -f wait_timer=0 -f reviewers='[{"type":"User","id":<YOUR_ID>}]'

# Secrets (set in GitHub UI or CLI)
gh secret set AZURE_CREDENTIALS --body "$(cat azure-creds.json)"
gh secret set DATABRICKS_TOKEN --body "dapi..."
gh secret set AOAI_KEY --body "..."
```

---

*Pick 2-3 projects, build them fully, deploy to dev. Quality > Quantity.*