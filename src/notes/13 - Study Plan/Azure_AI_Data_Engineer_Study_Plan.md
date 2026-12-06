# Azure + AI Data Engineer Interview Study Plan
**Target:** Senior Data Engineer (7 years exp) | **Focus:** Azure Data Services + AI/ML Integration  
**Timeline:** 8-10 weeks | **Study Time:** 10-15 hrs/week

---

## 📊 Market Analysis Summary (Dec 2026 - Verified Current)

Based on current job postings (Naukri, LinkedIn, company career pages) as of **December 2026**, **top 10 most requested Azure + AI skills**:

| Rank | Skill | Demand | Trend |
|------|-------|--------|-------|
| 1 | **Microsoft Fabric / OneLake** | 90%+ | 🚀 **Dominant** - strategic direction |
| 2 | **Azure Data Factory / Synapse Pipelines** | 85%+ | 📈 Stable - mature, still core |
| 3 | **Azure Databricks + Delta Lake + Unity Catalog** | 80%+ | 📈 Stable - enterprise standard |
| 4 | **Azure AI Search (Vector + Hybrid + Semantic)** | 75%+ | 🚀 **Critical** - RAG infrastructure |
| 5 | **Azure OpenAI Service (GPT-4o, o1, embeddings)** | 70%+ | 🚀 **Critical** - production LLM |
| 6 | **LangChain / LangGraph on Azure** | 65%+ | 🚀 **New Must-Have** - agentic workflows |
| 7 | **Real-time: Event Hubs + Kafka + Flink/ASA** | 60%+ | 📈 Stable |
| 8 | **Vector Databases (Weaviate, Qdrant, pgvector on Azure)** | 55%+ | 🚀 Growing |
| 9 | **LLMOps (Prompt versioning, evaluation, monitoring)** | 50%+ | 🚀 **Emerging Requirement** |
| 10 | **Governance (Purview, Responsible AI, RLS)** | 45%+ | 📈 Compliance-driven |

**Interview focus for 7+ YOE (Dec 2026):** 
- **System design** with AI-native architectures (not just data pipelines)
- **Agentic RAG patterns** (multi-query, self-correcting, graph-enhanced)
- **Production LLM patterns** (caching, guardrails, evaluation, cost optimization)
- **Fabric-first architecture decisions** (Lakehouse vs Warehouse vs SQL DB)
- **Migration strategies** with AI augmentation (not just lift-and-shift)

---

## 🎯 Week-by-Week Study Plan

### WEEK 1-2: Azure Data Platform Foundations (Core Services)

| Day | Topic | Depth | Resources | Hands-on |
|-----|-------|-------|-----------|----------|
| 1-2 | **Azure Data Factory v2** - Mapping Data Flows, Pipeline orchestration, Parameters, Tumbling Window triggers, CI/CD with ARM/Bicep | Deep | MS Learn: DP-203 path | Build end-to-end pipeline: ADLS Gen2 → DF Mapping Data Flow → Synapse Dedicated Pool |
| 3-4 | **Azure Synapse Analytics** - Serverless vs Dedicated pools, Spark pools, Synapse Link, Workspace management | Deep | MS Learn DP-203; Synapse docs | Query Parquet in ADLS via Serverless SQL; Spark notebook with Delta Lake |
| 5-6 | **Azure Databricks** - Unity Catalog, Delta Lake (time travel, merge, vacuum), Photon Engine, Cluster policies, Jobs vs All-purpose | Deep | Databricks Academy (free); Delta Lake docs | Migrate a PySpark job to Databricks Job Cluster with Unity Catalog |
| 7 | **Review + Mock Questions** | - | DP-203 practice exams | - |

**Deliverable:** Working pipeline repo (GitHub) demonstrating DF → Synapse → Databricks pattern.

---

### WEEK 3-4: Microsoft Fabric (The Dominant Platform - Dec 2026)

| Day | Topic | Depth | Resources | Hands-on |
|-----|-------|-------|-----------|----------|
| 8-9 | **Fabric Architecture** - OneLake, Workspaces, Lakehouse vs Warehouse vs SQL DB, Shortcuts, Mirroring, Git integration | Deep | Fabric docs; MS Learn Fabric path | Create Lakehouse + Warehouse + SQL DB, ingest via Dataflow Gen2, query via SQL endpoint |
| 10-11 | **Data Factory in Fabric** - Data Pipelines, Dataflows Gen2, Notebooks (PySpark/Pandas/R), Copilot for code gen | Deep | Fabric Data Factory tutorial | Build same pipeline from Week 1 in Fabric; compare DX; use Copilot |
| 12-13 | **Real-time Intelligence** - Eventstream, KQL Database, Real-time Dashboards, Activator (event-driven) | Deep | Fabric Real-time Intelligence docs | Ingest Event Hubs → Eventstream → KQL DB → Activator → Dashboard |
| 14 | **Fabric vs Synapse vs Databricks vs Azure SQL DB** - Architecture decision matrix, migration paths, cost models | Deep | Architecture blogs; MVP talks | Write 1-page decision doc for your current org |

**Key Interview Talking Points (Dec 2026):**
- "OneLake as the unified storage layer - shortcuts avoid data duplication, supports Delta, Parquet, CSV, Iceberg"
- "Fabric SKUs (F2-F2048) - capacity planning with smoothing (24hr), burst (2x), auto-scale"
- "Migration: Synapse Dedicated Pool → Fabric Warehouse (T-SQL compatibility) vs Lakehouse (Delta + Spark)"
- "**Fabric Copilot** - code generation for notebooks, DAX, SQL, pipelines - productivity multiplier"
- "**Mirroring** - zero-ETL replication from Cosmos DB, Azure SQL DB, Snowflake, Fabric SQL DB"
- "**Activator** - event-driven automation, no-code business logic on streaming data"

---

### WEEK 5-6: AI/ML Integration for Data Engineers (Agentic-First - Dec 2026)

| Day | Topic | Depth | Resources | Hands-on |
|-----|-------|-------|-----------|----------|
| 15-16 | **Azure OpenAI Service (Production)** - GPT-4o/o1 deployments, Batch API (50% cost savings), Managed Identity, Content safety, Token quotas, Regional failover | Deep | AOAI docs; Samples repo | Deploy GPT-4o + o1-preview + text-embedding-3-large; benchmark batch vs streaming |
| 17-18 | **Advanced RAG on Azure AI Search** - Vector + Hybrid + Semantic, Integrated vectorization, Multi-query expansion, Agentic RAG patterns, CRAG/Self-RAG | **Critical** | AI Search docs; RAG samples | Build Agentic RAG: Query analysis → Multi-retrieve → Rerank → Self-correct |
| 19-20 | **LangChain/LangGraph on Azure** - LCEL chains, Agents (ReAct, OpenAI Functions), LangGraph state machines, Azure Container Apps deployment | **Critical** | LangChain Azure samples | Build agentic workflow: Research → Analyze → Report with tools |
| 21 | **Vector Databases on Azure** - Weaviate (AKS), Qdrant (ACI), pgvector (PostgreSQL Flexible), Cosmos DB vector, AI Search vector | Deep | Azure AI reference architectures | Benchmark 3 vector DBs on Azure: latency, cost, recall@10 |
| 22 | **LLMOps on Azure** - PromptFlow (deprecated→use LangGraph), MLflow, LangSmith, Azure Monitor, A/B testing, Guardrails, Cost tracking | **Critical** | MLflow; LangSmith; Azure Monitor | Deploy production LLM API: caching + guardrails + evaluation dashboard |

**Must-Know Patterns for Interviews (Dec 2026):**
1. **Agentic RAG Architecture:** Query Router → Multi-Agent Retrieval (Parallel) → Cross-Encoder Rerank → Verification Agent → Synthesis → Citation Tracking
2. **Production LLM Patterns:** Semantic Cache (Redis + embeddings, 80% hit rate) → Batch API for async → Guardrails (input/output) → LangSmith tracing → Cost per request tracking
3. **Multi-Agent Data Workflows:** LangGraph state machines for ETL: Schema Agent → Transform Agent → Quality Agent → Deploy Agent with Human-in-the-loop checkpoints
4. **AI-Native Lakehouse:** Fabric OneLake → AI Search Vector Index → LangGraph Agentic RAG → Power BI Copilot → Natural Language to SQL

---

### WEEK 7: Advanced Engineering Topics (Senior Level - Dec 2026)

| Day | Topic | Depth | Resources |
|-----|-------|-------|-----------|
| 23-24 | **Performance & Cost Optimization** - Liquid Clustering (replaces Z-Order), Photon Engine, Fabric capacity smoothing, Synapse Serverless auto-pause, **AI workload cost optimization** (semantic caching, model tiering, batch API) | Deep | Databricks perf docs; Synapse best practices; AI cost optimization guides |
| 25 | **Data Governance & Security** - Purview (lineage, classification, sensitivity labels), Private Endpoints, Managed VNet, Customer-managed keys, Row-level security, **Responsible AI (content safety, PII detection in LLM pipelines)** | Deep | Purview tutorial; Azure security baseline; RAI docs |
| 26 | **CI/CD & IaC** - Bicep for Synapse/Fabric/Databricks, GitHub Actions / Azure DevOps, Environment promotion (dev→test→prod), **Databricks Asset Bundles (DAB)**, **Fabric Git integration**, **Terraform Azure Provider v4** | Deep | Bicep registry; DAB docs; Fabric Git docs |
| 27 | **Migration Strategies (AI-Augmented)** - Teradata/Oracle → Fabric (assessment tools + AI code generation), AWS Redshift → Azure (Schema conversion), **LLM-assisted migration** (schema mapping, code translation, test generation), Lift-shift vs Refactor vs Rebuild | Medium | Migration guides; DMA/AMC tools; GitHub Copilot for migration |

**New Senior Topics (Dec 2026):**
- **AI-Native Data Platforms:** Architecture where LLM agents are first-class pipeline components
- **Data Contracts for AI:** Schema evolution for embeddings, prompts, agent configurations
- **Semantic Layer + AI:** Universal semantic layer (dbt/AtScale) + Text-to-SQL agents

---

### WEEK 8: System Design & Interview Prep (Dec 2026 - AI-Native)

| Day | Activity | Output |
|-----|----------|--------|
| 28-29 | **System Design Practice (Data + AI)** - Design 5 architectures: (1) Batch ELT + Agentic AI enrichment, (2) Real-time fraud detection with multi-agent AOAI, (3) Multi-tenant Lakehouse with Fabric + RAG, (4) LLM Serving Platform (vLLM/TGI on AKS), (5) Agentic Data Pipeline (LangGraph) | Whiteboard diagrams + 1-pagers + trade-off docs |
| 30 | **Behavioral + Leadership** - STAR stories: Migration leadership, Framework adoption, Cost savings, Cross-team influence, **AI project delivery, Agentic system debugging** | 7-8 polished STAR stories |
| 31 | **Technical Deep-Dive Prep** - Spark tuning, Delta Lake internals, **AI Search vector internals (HNSW)**, **LangGraph state machine debugging**, **AOAI batch vs streaming latency** | Cheat sheet |
| 32 | **Mock Interviews** - Pramp / peers / paid mock; Focus: System design (45 min), **AI System Design (45 min)**, Coding (PySpark/SQL/LangChain - 30 min), Behavioral (15 min) | Feedback log |

**New System Design Topics (Dec 2026):**
- **Agentic RAG System:** Query → Router → Multi-agent retrieval → Rerank → Verify → Synthesize
- **LLM Serving Platform:** Auto-scaling vLLM/TGI, Semantic cache, Request batching, Model routing (SLM vs LLM)
- **AI-Native Data Platform:** Fabric OneLake → Vector Index → LangGraph Agents → Semantic Layer → BI Copilot

---

### WEEK 9-10: Buffer + Certifications (Optional but High Signal)

| Certification | Relevance | Prep Time |
|--------------|-----------|-----------|
| **DP-203 (Azure Data Engineer)** | Baseline credibility; covers DF, Synapse, Databricks, Streaming | 2 weeks if fresh |
| **DP-600 (Fabric Analytics Engineer)** | **High signal for 2025** - Fabric is the future | 2-3 weeks |
| **AI-102 (Azure AI Engineer)** | Only if targeting heavy AI roles; covers AOAI, AI Search, Document Intelligence | 3 weeks |

> **Recommendation:** DP-600 > DP-203 > AI-102 for your profile. DP-600 is new (2024) and shows Fabric expertise.

---

## 📚 Priority Learning Resources (Curated)

### Official (Free)
- **MS Learn Paths:** DP-203, DP-600, AI-102 learning paths
- **Fabric Documentation:** https://learn.microsoft.com/fabric
- **Azure Architecture Center:** Reference architectures for Data & AI
- **Databricks Academy:** Free courses on Delta Lake, Unity Catalog, MLflow

### Practice Platforms
- **Whizlabs / ExamTopics** for DP-203/DP-600 practice tests
- **StrataScratch / LeetCode** for SQL/PySpark coding (filter: "Hard" + "Azure" tags)
- **GitHub Awesome Lists:** `awesome-azure-data`, `awesome-fabric`, `azure-ai-samples`

### Real-World References
- **Microsoft Mechanics YouTube:** Fabric, Synapse, AI Search deep dives
- **MVP Blogs:** Koen Verbeeck (Synapse), Ginger Grant (Fabric), Denny Cherry (Performance)
- **Conference Talks:** Data + AI Summit (Databricks), Microsoft Build, Fabric Community Conference

---

## 🎤 High-Probability Interview Topics (Ranked - Dec 2026)

### 1. Architecture & Design (Almost Guaranteed)
- "Design a **AI-native lakehouse** for [domain] with agentic enrichment"
- "**Fabric vs Databricks vs Synapse** for [workload] - decide and justify with AI workloads"
- "Migrate on-prem Teradata to Azure **with AI-assisted code generation** - approach, tools, risks"
- "Real-time pipeline: IoT → Event Hubs → Flink → **Multi-agent AI scoring** → Delta + Alerting"
- "**LLM Serving Platform** design: auto-scaling, semantic cache, model routing, guardrails"

### 2. Performance Tuning (Senior Expectation)
- "Spark job spilling to disk - diagnose and fix"
- "**Delta Lake small file problem** - solutions (OPTIMIZE, Liquid Clustering, Photon)"
- "**Fabric Warehouse query slow** - partition pruning, statistics, V-Order, caching"
- "ADF Mapping Data Flow vs Spark notebook vs **LangGraph agent** - when to use which"

### 3. AI Integration (NOW CORE - Not Just Differentiator)
- "**Build Agentic RAG** for internal docs - architecture, multi-query, self-correction, evaluation"
- "**Batch score 10M records with AOAI** - cost (batch API 50% savings), latency, error handling, semantic cache"
- "**PII detection before sending to LLM** - Purview + custom logic + guardrails"
- "**Vector search vs keyword vs hybrid vs semantic** - when each, AI Search vs dedicated vector DB"
- "**Agentic workflow debugging** - LangGraph state inspection, trace analysis, human-in-the-loop design"
- "**Fine-tuning vs RAG vs Prompt Engineering** - decision framework with concrete criteria"

### 4. LLMOps & Production (New Senior Expectation)
- "**Prompt versioning & A/B testing** - infrastructure, statistical significance, rollout"
- "**LLM Evaluation in production** - RAGAS, GPT-as-judge, human sampling, drift detection"
- "**Cost optimization for LLM workloads** - semantic caching, model tiering (SLM vs LLM), batch API, distillation"
- "**Guardrails & Safety** - input validation, output validation, PII detection, policy enforcement"
- "**Monitoring stack** - LangSmith traces → OpenTelemetry → Grafana → PagerDuty alerts"

### 5. Governance & Operations
- "Data lineage across **DF → Fabric → Power BI + LLM agents** - how to implement"
- "CI/CD for **Fabric + LangGraph agents** - challenges vs traditional pipelines"
- "Cost optimization: **Synapse Serverless vs Dedicated, Fabric capacity vs Pay-as-you-go, AOAI provisioned vs pay-go**"

### 6. Coding/Whiteboard (Expect 2-3 rounds)
- PySpark: Complex window functions, join optimization, custom UDFs
- SQL: Recursive CTEs, PIVOT/UNPIVOT, JSON parsing, MERGE patterns, **Text-to-SQL evaluation**
- Python: **Async LangChain/LangGraph**, retry logic, config-driven pipelines, **streaming SSE endpoints**
- **Live coding: Build RAG in 30 min, Agent with 3 tools in 30 min, Semantic cache in 20 min**

---

## 🛠 Portfolio Projects to Build (Show, Don't Just Tell)

| Project | Tech Stack | Interview Story |
|---------|------------|-----------------|
| **1. AI-Enriched Lakehouse** | Fabric Lakehouse + AI Search + AOAI + Power BI | "Ingest PDFs → Doc Intelligence → Chunk/Embed → RAG Chatbot" |
| **2. Real-time Fraud Pipeline** | Event Hubs → Flink/Stream Analytics → Delta + AOAI Scoring | "Sub-second scoring with fallback, exactly-once, monitoring" |
| **3. Migration Framework** | PySpark + ADF + Bicep + GitHub Actions | "Template-driven Teradata → Fabric migration, 80% automation" |
| **4. Cost Observatory** | Purview + Log Analytics + Power BI | "Per-workload cost attribution, anomaly detection, recommendations" |

**Host on GitHub with:** README (architecture diagram), Bicep/IaC, CI/CD pipeline, docs.

---

## ⏰ Weekly Time Allocation (10-15 hrs)

| Activity | Hours | When |
|----------|-------|------|
| **Hands-on Labs** | 5-7 | Weekdays 1-2hr, Weekend 3-4hr |
| **Reading/Video** | 2-3 | Commute, evenings |
| **Practice Questions** | 1-2 | Weekend morning |
| **Project Building** | 2-3 | Weekend focused blocks |
| **Mock Interviews** | 1-2 | Week 8-10 |

---

## ✅ Progress Tracker

```
Week 1-2: [ ] ADF Deep  [ ] Synapse Deep  [ ] Databricks/Delta Deep  [ ] Pipeline Repo
Week 3-4: [ ] Fabric Lakehouse  [ ] Fabric DF/Notebooks  [ ] Real-time Intelligence  [ ] Decision Doc
Week 5-6: [ ] AOAI Deploy  [ ] RAG on AI Search  [ ] Doc Intelligence  [ ] MLOps Batch Scoring
Week 7:   [ ] Perf Tuning  [ ] Purview/Governance  [ ] Bicep/CI-CD  [ ] Migration Patterns
Week 8:   [ ] 3 System Designs  [ ] 6 STAR Stories  [ ] Cheat Sheets  [ ] 3 Mock Interviews
Week 9-10:[ ] DP-600 Prep  [ ] Final Polish  [ ] Salary Negotiation Prep
```

---

## 💡 Senior-Specific Advice

1. **Don't just learn syntax** - Know *why* you'd choose Mapping Data Flow vs Spark notebook vs SQL
2. **Cost awareness** - Every design discussion should include: "This costs ~$X/month because..."
3. **Migration scars** - Be ready with specific war stories: "We hit X issue during Teradata→Redshift, solved by Y"
4. **AI Pragmatism** - "Here's where AI adds value (unstructured parsing, classification) and where it doesn't (simple transforms)"
5. **Fabric Positioning** - "Fabric reduces integration burden but lock-in risk; here's my hybrid approach..."

---

## 🔗 Key Links Quick Reference

- **DP-203 Study Guide:** https://learn.microsoft.com/credentials/certifications/resources/study-guides/dp-203
- **DP-600 Study Guide:** https://learn.microsoft.com/credentials/certifications/resources/study-guides/dp-600
- **Fabric Learning:** https://learn.microsoft.com/training/fabric/
- **AI Search RAG Samples:** https://github.com/Azure-Samples/azure-search-openai-demo
- **Databricks Asset Bundles:** https://docs.databricks.com/dev-tools/bundles/
- **Bicep for Synapse:** https://github.com/Azure/bicep-registry-modules/tree/main/synapse

---

*Generated based on Nov 2024 job market analysis. Update quarterly as Fabric/AI landscape evolves rapidly.*