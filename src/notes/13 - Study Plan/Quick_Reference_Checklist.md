# Weekly Checklist - Azure + AI Data Engineer Prep

## 📅 This Week's Focus: ___________________

### Must-Do (Minimum Viable Progress)
- [ ] **Hands-on Lab** (2+ hrs): _________________________________
- [ ] **Read/Watch** (1 hr): _________________________________
- [ ] **Practice Questions** (30 min): _________________________________
- [ ] **GitHub Commit** (project progress): _________________________________

### Core Topics Tracker

#### Azure Data Platform
- [ ] ADF: Mapping Data Flows, Parameters, CI/CD
- [ ] Synapse: Serverless vs Dedicated, Spark Pools, Synapse Link
- [ ] Databricks: Unity Catalog, Delta Lake (Merge, Time Travel, Liquid Clustering), Photon
- [ ] Streaming: Event Hubs, Stream Analytics, Structured Streaming

#### Microsoft Fabric (HIGH PRIORITY)
- [ ] OneLake, Lakehouse vs Warehouse, Shortcuts
- [ ] Data Factory (Pipelines, Dataflows Gen2, Notebooks)
- [ ] Real-time Intelligence (Eventstream, KQL DB)
- [ ] Capacity planning (SKUs, smoothing, burst)

#### AI Integration (DIFFERENTIATOR)
- [ ] Azure OpenAI: Deployments, Auth (MI), Token management, Batch API
- [ ] AI Search: Vector index, Hybrid search, Semantic ranking, Integrated vectorization
- [ ] RAG Pattern: Chunking, Embedding model choice, Evaluation (RAGAS)
- [ ] Document Intelligence: Layout, Custom models, Async patterns
- [ ] MLOps: MLflow, Feature Store, Batch scoring pipelines

#### 🔥 AI/Agentic AI (HIGH MARKET DEMAND - India Dec 2026)
- [ ] **LangChain/LangGraph:** Chains, Agents, LCEL, State machines, LangSmith, Human-in-the-loop
- [ ] **Vector Databases:** Weaviate, Pinecone, Qdrant, Chroma, pgvector - HNSW, hybrid search, multi-modal
- [ ] **Advanced RAG:** Multi-query, Agentic RAG, Graph RAG, Corrective RAG (CRAG), Self-RAG, HyDE
- [ ] **CrewAI Multi-Agent:** Agents (role/goal/backstory), Tasks, Processes (sequential/hierarchical), Tools
- [ ] **Fine-tuning:** LoRA/QLoRA, PEFT, Instruction tuning, Distillation, GGUF, SLMs (Phi-3, Llama 3.2)
- [ ] **LLMOps:** Prompt versioning, A/B testing, RAGAS evaluation, Monitoring (LangSmith, OpenTelemetry, Grafana)
- [ ] **Production Patterns:** Semantic caching (80% hit rate), Rate limiting, Guardrails, Cost tracking, Model tiering
- [ ] **Agentic Patterns:** Router → Multi-retrieve → Rerank → Verify → Synthesize, Consensus agents, HITL escalation

#### 🔥 DSA for Data Engineer + AI (Product Companies - Dec 2026)

**TIER 1: Must Master (70%+ rounds)**
- [ ] **SQL (StrataScratch/DataLemur):** Window functions, Recursive CTEs, JSON, Time-series, MERGE/UPSERT
- [ ] **Python Algo (LeetCode):** Heap Top-K, Hash Map/Set, LRU Cache, Async patterns (generators, semaphore, retry)
- [ ] **Core Patterns:** Two pointers/Sliding window (sessionization), Merge intervals (SCD Type 2), Binary search (partition pruning)

**TIER 2: Senior Signal (40-50% rounds)**
- [ ] **Core DS:** Trie (prefix routing), Bloom Filter (concept), Union-Find (concept)
- [ ] **Algorithms:** Topological sort (DAG scheduling), K-way merge, Consistent hashing, Reservoir sampling
- [ ] **Distributed:** Join algorithms, Partitioning, Exactly-once, Backpressure

**TIER 3: AI-Specific (60%+ AI rounds)**
- [ ] **AI Structures:** Token counter/chunker, Semantic cache (LRU+vector), Rate limiter (token bucket), Agent state machine
- [ ] **Vector Search:** HNSW params (efConstruction/efSearch), Hybrid RRF, Cross-encoder reranking
- [ ] **Streaming:** Count-Min Sketch, HyperLogLog, Watermarks, Session windows

**TIER 4: System Design Coding (30-45 min builds)**
- [ ] RAG pipeline, Agent with tools, Semantic cache, Batch LLM processor, Streaming SSE

#### Senior-Level Engineering
- [ ] Performance: Partition pruning, Z-Order, Liquid Clustering, Skew handling
- [ ] Governance: Purview lineage, Classification, Private endpoints, RLS
- [ ] CI/CD: Bicep, GitHub Actions, Databricks Asset Bundles, Fabric deployment
- [ ] Migration: Assessment tools, Schema conversion, Dual-write patterns

### Interview Readiness (Dec 2026 - 5-6 Rounds)
- [ ] **Data System Design 1**: AI-Native Lakehouse (Fabric + Agentic RAG)
- [ ] **Data System Design 2**: Real-time Multi-Agent Fraud Detection
- [ ] **Data System Design 3**: LLM Serving Platform (vLLM + Semantic Cache)
- [ ] **AI System Design 1**: Agentic RAG Architecture (Router → Multi-retrieve → Rerank → Verify)
- [ ] **AI System Design 2**: Multi-Agent Customer Support / LLM Evaluation Stack
- [ ] **STAR Stories** (7-8 polished): Migration, Framework, Cost, AI Delivery, Agentic Debugging, Leadership, Conflict, Failure
- [ ] **Data Coding Ready**: PySpark tuning, Complex SQL, Python async patterns
- [ ] **AI Coding Ready**: LangGraph agent with tools, RAG in 30 min, Semantic cache, Streaming SSE
- [ ] **Mock Interviews** completed: ____/4 (Data + AI mix)

### Portfolio Projects (Build 3-4 Fully)
**Azure-Native AI Projects:**
- [ ] Project 1: Agentic RAG Lakehouse (Fabric + AI Search + LangGraph)
- [ ] Project 2: Multi-Agent Fraud Pipeline (Event Hubs + Flink + CrewAI)
- [ ] Project 3: AI-Assisted Migration (LLM Code Gen + Semantic Validation)
- [ ] Project 4: Cost Observatory (Data + LLM Unified FinOps)

**AI-Deep Projects:**
- [ ] Project 5: Agentic Research Assistant (LangGraph + CrewAI + Tavily)
- [ ] Project 6: Enterprise Multi-Modal RAG (Weaviate + GPT-4V + ColBERT)
- [ ] Project 7: LLM Fine-tuning Pipeline (LoRA + Modal + W&B)
- [ ] Project 8: LLMOps Platform (Prompt Registry + A/B Testing + Eval)

> **Recommended Combo:** #1 + #5 + #6 = DE + AI Hybrid Profile

---

## 🎯 This Week's Top 3 Questions to Master

1. ____________________________________________________________
2. ____________________________________________________________
3. ____________________________________________________________

## 📝 Notes / Blockers / Insights

______________________________________________________________
______________________________________________________________
______________________________________________________________

---

## 🔄 Weekly Review (Sunday)

**Completed:** _________________________________________________
**Struggled with:** ____________________________________________
**Next week priority:** _________________________________________
**Confidence (1-10):** Azure ___  Fabric ___  AI/Agentic ___  Data System Design ___  AI System Design ___

---

## 📌 DSA Daily/Weekly Rituals (Integrated)

### Daily (30 min DSA + 30 min Main)
- [ ] **DSA: 1 LeetCode** (rotate: Mon-SQL, Tue-Python, Wed-AI, Thu-SQL, Fri-Python, Sat-AI, Sun-Mock)
- [ ] **DSA: Anki review** (SQL patterns, Algorithm templates, Vector search params)
- [ ] **Read 1 tech blog** (Distributed systems / LLM serving / Vector search)

### Weekly (Sunday - 30 min DSA + 30 min Main)
- [ ] **Timed Mock (90 min):** 1 SQL Hard + 1 Python DE + 1 AI Coding
- [ ] **System Design Coding:** Build 1 component (RAG / Agent / Semantic Cache / Batch Processor)
- [ ] **Update Anki** with new patterns from mock
- [ ] **Push practice code** to GitHub (private DSA repo)

### Interview Week (Daily DSA)
- [ ] **Morning:** 1 timed coding problem (rotate SQL/Python/AI) - 30 min
- [ ] **Evening:** Cheat sheet review (DSA_Prep_Plan Interview Day Cheat Sheet) - 15 min
- [ ] **Night before:** Key Numbers + SQL Patterns + AI Data Structures review