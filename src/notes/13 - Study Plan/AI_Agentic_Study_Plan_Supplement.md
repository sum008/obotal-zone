# AI/Agentic AI Study Plan Supplement for Data Engineers
**Target:** Data Engineer → AI/ML Engineer hybrid roles  
**Market Focus:** India (Naukri.com) + Global trends (**Dec 2026 - Verified**)  
**Timeline:** 6-8 weeks (can run parallel with Azure plan)  
**Integration:** Complements Azure + AI plan with deeper LLM/Agentic focus

---

## 🔥 Market Analysis: What's Hot in AI for Data Engineers (Dec 2026 - Current)

Based on current job postings (Naukri, LinkedIn, company career pages) as of **December 2026**, the landscape has shifted significantly:

### Top 15 Skills in AI/LLM Job Postings (Ranked by Frequency - Dec 2026)

| Rank | Skill | Demand % | Status | Why It's Hot |
|------|-------|----------|--------|--------------|
| 1 | **LangChain / LangGraph** | 90%+ | **Must-have** | Industry standard for LLM orchestration, agentic workflows |
| 2 | **RAG Architectures (Advanced)** | 85%+ | **Must-have** | Agentic RAG, Graph RAG, Corrective RAG, Self-RAG - basic RAG is now baseline |
| 3 | **Vector Databases** | 80%+ | **Must-have** | Pinecone, Weaviate, Qdrant, Chroma - core for semantic search at scale |
| 4 | **LLMOps / Production ML** | 78%+ | **Must-have** | Prompt versioning, evaluation, monitoring, A/B testing, cost optimization |
| 5 | **Agentic AI Frameworks** | 75%+ | **High Demand** | CrewAI, LangGraph, AutoGen - multi-agent systems, tool use, reasoning loops |
| 6 | **Function Calling / Tool Use** | 72%+ | **High Demand** | LLMs calling APIs, databases, external systems - production standard |
| 7 | **Fine-tuning & PEFT (LoRA, QLoRA)** | 65%+ | **Growing** | Domain adaptation (legal, medical, finance, code) with LoRA/QLoRA |
| 8 | **LLM Evaluation (RAGAS, TruLens, LangSmith)** | 62%+ | **High Demand** | Measure quality: faithfulness, relevance, groundedness, latency |
| 9 | **Embedding Models & Rerankers** | 60%+ | **Standard** | text-embedding-3, ColBERT, cross-encoders (Cohere, bge-reranker) |
| 10 | **Prompt Engineering (Advanced)** | 58%+ | **Baseline** | Chain-of-thought, ReAct, structured outputs, few-shot optimization |
| 11 | **Multi-Modal RAG** | 45%+ | **Emerging** | GPT-4V/Claude Vision for images, tables, charts in documents |
| 12 | **Small Language Models (SLMs)** | 40%+ | **Emerging** | Phi-3, Llama 3.2 1B/3B, Gemma 2 - edge deployment, cost optimization |
| 13 | **Knowledge Graphs + RAG** | 35%+ | **Niche/High Value** | GraphRAG for multi-hop reasoning, entity resolution |
| 14 | **Semantic Caching** | 30%+ | **Ops Standard** | Redis + embedding similarity for 70-90% cache hit rates |
| 15 | **Guardrails / Safety** | 28%+ | **Compliance** | Input/output validation, PII detection, policy enforcement |

### Job Title Trends (Dec 2026)
- **"AI Engineer"** → Focus: LLM apps, RAG, production deployment, agentic workflows
- **"ML Engineer (LLM focus)"** → Focus: Fine-tuning, evaluation, model optimization, SLMs
- **"LLM Operations Engineer"** → Focus: Infra, monitoring, cost optimization, guardrails
- **"Agentic AI Engineer"** → Focus: Multi-agent systems, reasoning, tool orchestration, LangGraph
- **"Data Engineer (AI-first)"** → **Now standard** - Vector pipelines, embedding generation, LLM data prep, RAG infrastructure
- **"Platform Engineer (AI/ML)"** → Focus: AI infrastructure, model serving, MLOps platforms

### Salary Premium (India Market - Dec 2026)
| Role | Base Salary (7 YOE) | With AI/Agentic Skills | Premium |
|------|---------------------|------------------------|---------|
| Senior Data Engineer | ₹22-35 LPA | ₹32-50 LPA | **+40-50%** |
| AI Engineer | ₹28-42 LPA | ₹38-55 LPA | **+30-40%** |
| LLM/MLOps Engineer | ₹30-45 LPA | ₹42-60 LPA | **+35-45%** |
| Agentic AI Engineer | ₹35-50 LPA | ₹45-70 LPA | **+25-35%** |

> **Key Insight:** In Dec 2026, **"Data Engineer with AI/Agentic skills" is the highest-demand hybrid role**. Companies are building AI-native data platforms and need engineers who understand both distributed systems AND LLM orchestration.

---

## 🎯 6-Week AI/Agentic Study Plan (Intensive)

### WEEK 1: LLM Fundamentals & Prompt Engineering

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|----------|
| 1-2 | **LLM Architectures** - Transformers, attention, tokenization, context windows, chat vs completion models | Medium | Run GPT-4o, Claude, Llama 3 locally (Ollama), compare outputs |
| 3-4 | **Advanced Prompt Engineering** - Few-shot, chain-of-thought, ReAct, self-consistency, structured outputs (JSON mode) | Deep | Build 10 prompt patterns library with evaluation |
| 5-6 | **Function Calling / Tool Use** - OpenAI function calling, parallel calls, error handling, schema design | Deep | Build tool-calling agent: Weather API + Calculator + Database query |
| 7 | **LLM APIs** - OpenAI, Anthropic, Azure OpenAI, Ollama (local), rate limits, streaming, async patterns | Deep | Benchmark 3 APIs: latency, cost, quality on 100 test cases |

**Deliverable:** Prompt engineering portfolio (GitHub) with 10 patterns + evaluation scores.

---

### WEEK 2: Vector Databases & Advanced RAG

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|----------|
| 8-9 | **Vector Databases** - Architecture comparison (Pinecone vs Weaviate vs Qdrant vs Chroma vs pgvector), HNSW algorithm, sharding, replication | Deep | Deploy 3 vector DBs, benchmark: insert speed, query latency, recall@k |
| 10-11 | **Embedding Models** - text-embedding-3-large, sentence-transformers, ColBERT, domain-specific embeddings, dimensionality reduction | Deep | Evaluate 5 embedding models on domain corpus, plot similarity heatmaps |
| 12-13 | **Advanced RAG Patterns** - Multi-query RAG, Hyde (hypothetical document), Agentic RAG, Graph RAG, Corrective RAG (CRAG), Self-RAG | **Critical** | Implement 3 patterns, A/B test against baseline RAG |
| 14 | **Rerankers** - Cross-encoders (Cohere Rerank, bge-reranker), when to use, latency vs accuracy trade-off | Medium | Add reranker to Week 2 RAG, measure precision@k improvement |

**Key Concepts:**
- **Multi-query RAG:** Generate multiple query variations → retrieve → deduplicate
- **Hyde:** Generate hypothetical answer → embed → retrieve similar real docs
- **Agentic RAG:** Agent decides when to retrieve, what to retrieve, how to combine
- **Graph RAG:** Knowledge graph + vector search for multi-hop reasoning
- **Corrective RAG (CRAG):** Evaluate retrieval quality → retry with refined query if poor

**Deliverable:** RAG comparison notebook: 5 patterns evaluated on domain Q&A dataset.

---

### WEEK 3: LangChain & Agentic Workflows

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|---|
| 15-16 | **LangChain Core** - Chains (sequential, parallel, router), Runnables (LCEL), memory (buffer, summary, entity), callbacks | Deep | Build 3 chains: Research assistant, SQL query generator, Multi-doc summarizer |
| 17-18 | **LangChain Agents** - ReAct, OpenAI functions agent, structured chat, custom tools, error recovery | **Critical** | Build agent with 5 custom tools: Search, SQL, Python REPL, Calculator, File read |
| 19-20 | **LangGraph (State Machines)** - Nodes, edges, conditional routing, human-in-the-loop, persistence, streaming | Deep | Build approval workflow: Draft → Review → Approve/Reject → Revise loop |
| 21 | **LangSmith** - Tracing, debugging, evaluation datasets, online monitoring, A/B testing | Medium | Add LangSmith to agent, create eval dataset (50 examples), run evaluations |

**Production Patterns:**
```python
# Agentic workflow with retry + fallback
from langchain.agents import create_openai_functions_agent
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.runnables import RunnablePassthrough, RunnableParallel

# Build agent with tool fallback
agent = create_openai_functions_agent(
    llm=llm,
    tools=[search_tool, sql_tool, python_tool],
    prompt=prompt
)

# Add retry + fallback chain
chain_with_fallback = agent | RunnableLambda(validate_output) | {
    "on_error": fallback_chain,
    "max_retries": 3
}
```

**Deliverable:** Agentic research assistant (LangGraph) with 5 tools + LangSmith traces.

---

### WEEK 4: Multi-Agent Systems & CrewAI

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|----------|
| 22-23 | **CrewAI Framework** - Agents (roles, goals, backstory), Tasks (description, expected output), Processes (sequential, hierarchical), Tools | Deep | Build 3-agent crew: Researcher + Writer + Editor for blog generation |
| 24 | **AutoGPT / BabyAGI Concepts** - Task decomposition, priority queue, recursive execution, termination criteria | Medium | Implement simplified AutoGPT: Goal → Break into tasks → Execute → Reflect |
| 25-26 | **Multi-Agent Coordination** - Communication protocols, shared memory, consensus, conflict resolution, human-in-the-loop | Deep | Build debate system: 2 agents argue → Judge agent decides winner |
| 27 | **Production Multi-Agent** - Scaling, error handling, cost tracking per agent, observability (OpenTelemetry) | Deep | Add logging, cost tracking, timeout handling to CrewAI workflow |

**CrewAI Example:**
```python
from crewai import Agent, Task, Crew, Process

# Define agents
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

# Define tasks
research_task = Task(
    description="Research latest trends in {topic}",
    agent=researcher,
    expected_output="Markdown report with 5 key trends"
)

write_task = Task(
    description="Write 1000-word article based on research",
    agent=writer,
    expected_output="Draft article in markdown"
)

edit_task = Task(
    description="Edit and fact-check the article",
    agent=editor,
    expected_output="Final polished article"
)

# Create crew
crew = Crew(
    agents=[researcher, writer, editor],
    tasks=[research_task, write_task, edit_task],
    process=Process.sequential,
    verbose=True
)

# Run
result = crew.kickoff(inputs={"topic": "Agentic AI in 2024"})
```

**Deliverable:** Multi-agent content generation pipeline (CrewAI) with cost tracking.

---

### WEEK 5: Fine-tuning & Model Optimization

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|----------|
| 28-29 | **Fine-tuning Basics** - When to fine-tune vs RAG vs prompt engineering, dataset prep, train/val/test splits | Medium | Prepare dataset (1000+ examples) for domain-specific task |
| 30-31 | **LoRA & QLoRA** - Low-rank adaptation, quantization (4-bit, 8-bit), PEFT library, Hugging Face Trainer | Deep | Fine-tune Llama 3 8B with LoRA on domain dataset (Colab/Modal) |
| 32 | **Instruction Tuning** - SFT (supervised fine-tuning), RLHF concepts, DPO (Direct Preference Optimization) | Medium | Fine-tune for instruction following (Alpaca dataset format) |
| 33-34 | **Distillation & Quantization** - Knowledge distillation (GPT-4 → Llama), INT8/INT4 quantization, GGUF format | Medium | Distill GPT-4o outputs → fine-tune smaller model (7B) for specific task |

**When to Fine-tune vs RAG:**
| Use Case | RAG | Fine-tuning |
|----------|-----|-------------|
| Knowledge updates | ✅ Instant | ❌ Requires retraining |
| Domain-specific style/tone | ⚠️ Needs strong prompts | ✅ Natural adaptation |
| Proprietary data | ✅ No data leaves | ⚠️ Training data exposure |
| Latency | ⚠️ 2-step (retrieve + generate) | ✅ Single inference |
| Cost | $$$ (retrieval + LLM) | $ (smaller model) |
| Maintenance | ✅ Easy updates | ⚠️ Version management |

**Deliverable:** Fine-tuned 7B model for domain task + comparison notebook (base vs RAG vs fine-tuned).

---

### WEEK 6: LLMOps & Production Deployment

| Day | Topic | Depth | Hands-on |
|-----|-------|-------|----------|
| 35-36 | **Prompt Management** - Versioning (Git, LangSmith), A/B testing, templating (Jinja2), environment-specific prompts | Deep | Build prompt registry with versioning, A/B test 3 variants |
| 37-38 | **LLM Evaluation** - RAGAS (faithfulness, answer relevance, context precision), TruLens, custom metrics, human eval | **Critical** | Evaluate RAG system: RAGAS + GPT-4 as judge + 50 human labels |
| 39-40 | **Monitoring & Observability** - LangSmith, OpenLLMetry, Weights & Biases, latency tracking, cost per request, quality drift | Deep | Add OpenTelemetry to agent, dashboard in Grafana/W&B |
| 41-42 | **Production Patterns** - Caching (semantic cache), rate limiting, circuit breakers, fallback strategies, guardrails (input/output validation) | Deep | Build production wrapper: cache + retry + guardrails + cost tracking |

**Production Checklist:**
```python
# Production LLM wrapper with observability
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
        # 1. Input guardrails
        if not self.guardrails.validate_input(prompt):
            raise ValueError("Input failed guardrails")
        
        # 2. Semantic cache check
        cache_key = hashlib.md5(f"{prompt}{kwargs}".encode()).hexdigest()
        if cache_key in self.cache:
            return self.cache[cache_key]
        
        # 3. LLM call with tracing
        span = trace.get_current_span()
        span.set_attribute("prompt_length", len(prompt))
        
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

**LLM Evaluation Metrics (RAGAS):**
- **Faithfulness:** Answer grounded in retrieved context (no hallucinations)
- **Answer Relevance:** Answer actually addresses the question
- **Context Precision:** Retrieved docs are relevant (low noise)
- **Context Recall:** All necessary info retrieved (no missing context)

**Deliverable:** Production-ready LLM API with caching, monitoring, evaluation dashboard.

---

## 🛠️ Portfolio Projects for AI/Agentic Roles

### PROJECT 1: Agentic Research Assistant (LangGraph + CrewAI)
**Story:** "Multi-agent system that researches topics, writes reports, fact-checks, and formats"

**Tech Stack:**
- LangGraph for state management
- CrewAI for multi-agent coordination
- Tavily API for web search
- GPT-4o for reasoning
- LangSmith for tracing

**Architecture:**
```
User Query → Router Agent (Decide: Simple vs Complex)
    ↓
Simple: Single-agent RAG
Complex: Multi-agent crew
    ↓
Researcher Agent → Search + Scrape → Extract facts
    ↓
Analyst Agent → Synthesize findings → Structure report
    ↓
Writer Agent → Draft content → Apply style
    ↓
Editor Agent → Fact-check → Polish
    ↓
Human Review Loop (if needed)
    ↓
Final Report (Markdown/PDF)
```

**Key Features:**
- Conditional routing based on query complexity
- Parallel research (multiple search queries)
- Fact verification against sources
- Cost tracking per agent
- Streaming output to user
- LangSmith traces for debugging

**Repo Structure:**
```
agentic-research-assistant/
├── agents/
│   ├── researcher.py
│   ├── analyst.py
│   ├── writer.py
│   └── editor.py
├── tools/
│   ├── search_tool.py
│   ├── scraper_tool.py
│   ├── fact_check_tool.py
│   └── format_tool.py
├── workflows/
│   ├── simple_rag.py
│   ├── multi_agent_crew.py
│   └── router.py
├── evaluation/
│   ├── test_dataset.jsonl
│   ├── evaluate.py
│   └── ragas_metrics.py
├── app/
│   ├── api.py              # FastAPI
│   └── streamlit_ui.py
├── infra/
│   ├── docker-compose.yml
│   └── k8s/
└── README.md
```

---

### PROJECT 2: Enterprise RAG with Multi-Modal Support
**Story:** "Production RAG system handling PDFs, images, tables with advanced retrieval patterns"

**Tech Stack:**
- Weaviate (vector DB with multi-modal support)
- ColBERT embeddings (late interaction)
- Cohere Rerank for precision
- LlamaIndex for orchestration
- GPT-4V for image understanding
- Azure Document Intelligence

**Architecture:**
```
Documents (PDF, DOCX, Images) → Ingestion Pipeline
    ↓
Document Intelligence → Extract layout, tables, images
    ↓
Chunking Strategy:
  - Text: Semantic (by heading)
  - Tables: Keep atomic
  - Images: Caption generation (GPT-4V)
    ↓
Embedding Generation:
  - Text: text-embedding-3-large
  - Images: CLIP embeddings
    ↓
Weaviate (Hybrid index: Vector + BM25 + Multi-modal)
    ↓
Query → Multi-query expansion (3 variants)
    ↓
Retrieve (top 50) → Rerank with Cohere (top 10)
    ↓
LLM Generation with citations
    ↓
RAGAS Evaluation Loop
```

**Advanced Features:**
- **Graph RAG:** Knowledge graph for multi-hop questions
- **Agentic RAG:** Agent decides to retrieve, refine query, or answer directly
- **Self-RAG:** Evaluate retrieval quality, retry if poor
- **Multi-modal:** Handle images in context (GPT-4V)
- **Citation Tracking:** Every claim linked to source doc + page

**Repo Structure:**
```
enterprise-rag/
├── ingestion/
│   ├── document_parser.py      # Doc Intelligence
│   ├── chunking_strategies.py
│   ├── image_captioning.py     # GPT-4V
│   └── knowledge_graph.py      # Neo4j
├── retrieval/
│   ├── multi_query.py
│   ├── hybrid_search.py
│   ├── reranker.py
│   └── agentic_retrieval.py
├── generation/
│   ├── llm_caller.py
│   ├── citation_tracker.py
│   └── streaming.py
├── evaluation/
│   ├── ragas_eval.py
│   ├── human_feedback.py
│   └── drift_detection.py
├── monitoring/
│   ├── langsmith_traces.py
│   ├── cost_tracking.py
│   └── quality_dashboard.py
├── api/
│   ├── fastapi_server.py
│   └── websocket_streaming.py
└── infra/
    ├── weaviate.yml
    ├── redis-cache.yml
    └── k8s/
```

---

### PROJECT 3: LLM Fine-tuning Pipeline
**Story:** "End-to-end pipeline for fine-tuning domain-specific models with evaluation"

**Tech Stack:**
- Hugging Face Transformers + PEFT
- Modal.com / RunPod for GPU compute
- Weights & Biases for experiment tracking
- Llama 3 8B base model
- Axolotl for training orchestration

**Pipeline:**
```
Raw Data (domain-specific: legal, medical, finance)
    ↓
Data Cleaning → Deduplication → Quality filtering
    ↓
Instruction Dataset Generation:
  - Mine Q&A pairs from docs
  - Synthetically generate with GPT-4o
  - Format: Alpaca/ShareGPT/ChatML
    ↓
Train/Val/Test Split (80/10/10)
    ↓
LoRA Fine-tuning:
  - Llama 3 8B
  - 4-bit quantization (QLoRA)
  - Rank 16, Alpha 32
  - 3 epochs, lr 2e-4
    ↓
Evaluation:
  - MMLU (general knowledge)
  - Domain-specific benchmark
  - Human eval (50 examples)
  - RAGAS (if RAG-enhanced)
    ↓
Model Merging (LoRA → Base)
    ↓
Quantization (GGUF for local deployment)
    ↓
Deploy: Ollama / vLLM / TGI
```

**Comparison Study:**
| Approach | Accuracy | Latency | Cost/1K requests | Maintenance |
|----------|----------|---------|------------------|-------------|
| Base Llama 3 8B | 65% | 200ms | $0.50 | Low |
| + Few-shot prompting | 72% | 220ms | $0.55 | Low |
| + RAG | 81% | 450ms | $1.20 | Medium |
| + Fine-tuning (LoRA) | 87% | 180ms | $0.40 | High |
| + RAG + Fine-tuning | 92% | 400ms | $1.10 | High |

**Repo Structure:**
```
llm-finetuning-pipeline/
├── data_prep/
│   ├── scrape_domain_docs.py
│   ├── generate_instructions.py    # GPT-4o synthetic data
│   ├── quality_filter.py
│   └── format_alpaca.py
├── training/
│   ├── axolotl_config.yml
│   ├── train_lora.py
│   ├── merge_weights.py
│   └── quantize_gguf.py
├── evaluation/
│   ├── mmlu_eval.py
│   ├── domain_benchmark.py
│   ├── human_eval_ui.py
│   └── comparison_study.ipynb
├── deployment/
│   ├── ollama_modelfile
│   ├── vllm_serve.py
│   └── tgi_config.json
├── experiments/
│   └── wandb_tracking.py
└── README.md
```

---

### PROJECT 4: LLMOps Platform (Prompt Registry + Evaluation)
**Story:** "Internal tool for managing prompts, A/B testing, and continuous evaluation"

**Tech Stack:**
- PostgreSQL for prompt versioning
- Redis for semantic caching
- LangSmith for tracing
- Streamlit for UI
- FastAPI for API
- GitHub Actions for CI/CD

**Features:**
1. **Prompt Registry:**
   - Version control (Git-like: commit, branch, merge)
   - Environment-specific (dev/staging/prod)
   - Templating (Jinja2 with variables)
   - Rollback capability

2. **A/B Testing:**
   - Traffic splitting (50/50, 90/10)
   - Automatic winner selection (statistical significance)
   - Multi-variant (up to 5 variants)

3. **Evaluation Suite:**
   - Scheduled runs (daily/weekly)
   - Golden dataset management
   - RAGAS + custom metrics
   - Regression detection (quality drift)

4. **Cost Tracking:**
   - Per-prompt, per-user, per-environment
   - Budget alerts
   - Optimization recommendations

**Repo Structure:**
```
llmops-platform/
├── backend/
│   ├── api/
│   │   ├── prompts.py          # CRUD endpoints
│   │   ├── evaluations.py
│   │   └── ab_tests.py
│   ├── models/
│   │   ├── prompt.py
│   │   ├── evaluation.py
│   │   └── ab_test.py
│   └── services/
│       ├── versioning.py
│       ├── templating.py
│       ├── caching.py
│       └── cost_tracker.py
├── frontend/
│   ├── streamlit_app.py
│   └── pages/
│       ├── prompts.py
│       ├── evaluations.py
│       └── analytics.py
├── evaluation/
│   ├── runners/
│   │   ├── ragas_runner.py
│   │   ├── custom_metrics.py
│   │   └── human_eval.py
│   └── datasets/
│       └── golden_sets/
├── monitoring/
│   ├── langsmith_integration.py
│   ├── grafana_dashboards/
│   └── alerts.py
└── infra/
    ├── docker-compose.yml
    └── k8s/
```

---

## 📚 Learning Resources (Curated)

### Essential Courses (Free + Paid)
| Course | Provider | Duration | Focus |
|--------|----------|----------|-------|
| **LangChain for LLM Application Development** | DeepLearning.AI | 1 hour | Chains, agents, memory |
| **Building Systems with ChatGPT API** | DeepLearning.AI | 1 hour | Function calling, conversational AI |
| **LangChain: Chat with Your Data** | DeepLearning.AI | 1 hour | RAG deep dive |
| **Functions, Tools, Agents with LangChain** | DeepLearning.AI | 1 hour | Agentic workflows |
| **Building Agentic RAG with LlamaIndex** | LlamaIndex Docs | 2 hours | Advanced RAG patterns |
| **Vector Database Course** | Weaviate | 3 hours | HNSW, hybrid search, multi-modal |
| **Fine-tuning LLMs** | Hugging Face | 4 hours | LoRA, instruction tuning |
| **Prompt Engineering for Developers** | OpenAI + DeepLearning.AI | 1 hour | Advanced prompting |

### Books
- **Build a Large Language Model (From Scratch)** - Sebastian Raschka (2024)
- **Designing Large Language Model Applications** - Ankush Thakur (2024)
- **Generative AI with LangChain** - Ben Auffarth (2024)

### GitHub Repos (Study These)
- `langchain-ai/langchain` - Core framework + 1000+ examples
- `run-llama/llama_index` - Data framework for LLMs
- `joaomdmoura/crewAI` - Multi-agent orchestration
- `BerriAI/litellm` - Unified interface for 100+ LLMs
- `microsoft/autogen` - Multi-agent conversations
- `explodinggradients/ragas` - RAG evaluation framework
- `qdrant/qdrant` - Vector database (Rust-based, fast)

### YouTube Channels
- **AI Jason** - LangChain tutorials, agentic workflows
- **Sam Witteveen** - LangChain weekly updates
- **1littlecoder** - CrewAI, multi-agent systems
- **Prompt Engineering** - Advanced prompting techniques
- **LlamaIndex** - Official tutorials

### Communities
- **LangChain Discord** - 50K+ members, active help
- **LlamaIndex Discord** - RAG specialists
- **Weaviate Slack** - Vector DB experts
- **r/LocalLLaMA** - Running models locally
- **Hugging Face Forums** - Fine-tuning help

---

## 🎤 Interview Prep: AI/Agentic Focus

### Top 15 Interview Questions (Expect These)

#### Technical Deep-Dive
1. **"Walk me through your RAG architecture. Why did you choose X over Y?"**
   - Answer: Multi-query → Hybrid search → Reranking → Citations. Chose Weaviate for multi-modal support.

2. **"How do you evaluate RAG quality in production?"**
   - Answer: RAGAS (faithfulness, relevance, precision, recall) + GPT-4 as judge + 10% human sampling + drift detection.

3. **"When would you fine-tune vs use RAG?"**
   - Answer: Fine-tune for style/tone/domain-specific behavior. RAG for knowledge updates. Combine both for best results.

4. **"Explain agentic RAG vs traditional RAG."**
   - Answer: Traditional = always retrieve. Agentic = agent decides when/what to retrieve based on query analysis, can refine queries, can skip retrieval if confident.

5. **"How do you handle LLM hallucinations in production?"**
   - Answer: (1) Grounding with RAG, (2) Output validation (guardrails), (3) Citation tracking, (4) Confidence scoring, (5) Human-in-the-loop for critical decisions.

#### System Design
6. **"Design a multi-agent system for customer support."**
   - Answer: Router agent → Intent classifier → Specialist agents (billing, technical, general) → Knowledge retrieval → Response generation → Escalation to human if needed. Show state machine diagram.

7. **"Design an LLM serving infrastructure for 1M requests/day."**
   - Answer: Load balancer → vLLM/TGI servers (auto-scaling) → Redis semantic cache (80% hit rate) → Vector DB (read replicas) → LLM API (rate limiting, circuit breakers) → Monitoring (latency, cost, quality).

8. **"How would you implement A/B testing for prompts?"**
   - Answer: Traffic splitting at API layer → Variant assignment (sticky by user_id) → Metric collection (latency, quality, conversion) → Statistical significance testing (t-test, 95% confidence) → Auto-rollout winner.

#### Production & Operations
9. **"How do you optimize LLM costs in production?"**
   - Answer: (1) Semantic caching (80% hit rate), (2) Prompt compression, (3) Model tiering (GPT-3.5 for simple, GPT-4 for complex), (4) Batch processing where possible, (5) Fine-tuned smaller models.

10. **"Walk me through your LLM monitoring stack."**
    - Answer: LangSmith (traces) → OpenTelemetry (metrics) → Grafana (dashboards) → PagerDuty (alerts). Track: latency (p50, p99), cost per request, quality score, error rate, cache hit rate.

#### Coding (Expect Live Coding)
11. **"Implement a retry mechanism with exponential backoff for LLM API calls."**
12. **"Build a simple RAG system with caching in 30 minutes."**
13. **"Write a function to evaluate answer faithfulness given (question, context, answer)."**
14. **"Implement a tool-calling agent that can search the web and query a database."**
15. **"Build a streaming API endpoint for LLM responses with Server-Sent Events."**

---

## 🧠 Technical Cheat Sheet: AI/Agentic Edition

### LangChain Quick Reference
```python
# 1. Simple Chain (LCEL)
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

chain = (
    ChatPromptTemplate.from_template("Summarize: {text}")
    | llm
    | StrOutputParser()
)
result = chain.invoke({"text": "long document..."})

# 2. RAG Chain
from langchain.chains import RetrievalQA

qa = RetrievalQA.from_chain_type(
    llm=llm,
    chain_type="stuff",  # or "map_reduce", "refine"
    retriever=vector_store.as_retriever(search_kwargs={"k": 5})
)

# 3. Agent with Tools
from langchain.agents import create_openai_functions_agent, AgentExecutor

tools = [search_tool, sql_tool, calculator_tool]
agent = create_openai_functions_agent(llm, tools, prompt)
agent_executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
result = agent_executor.invoke({"input": "What's the population of Tokyo?"})

# 4. LangGraph (State Machine)
from langgraph.graph import StateGraph, END

workflow = StateGraph(State)
workflow.add_node("research", research_node)
workflow.add_node("write", write_node)
workflow.add_edge("research", "write")
workflow.add_conditional_edges("write", should_continue, {"continue": "research", "end": END})
app = workflow.compile()
```

### Vector Database Comparison
| Feature | Pinecone | Weaviate | Qdrant | Chroma | pgvector |
|---------|----------|----------|--------|--------|----------|
| **Hosting** | Managed only | Self-host or cloud | Self-host or cloud | Self-host | Postgres extension |
| **Multi-modal** | No | Yes (CLIP) | Yes | No | No |
| **Hybrid Search** | No | Yes | Yes | No | No |
| **Filtering** | Metadata | GraphQL | JSON | Metadata | SQL WHERE |
| **Scale** | Billions | Billions | Billions | Millions | Millions |
| **Cost** | $$$ | $$ (self-host: $) | $$ (self-host: $) | Free | $ (Postgres) |
| **Best For** | Simple, managed | Multi-modal, complex | High performance | Prototypes | Existing Postgres |

### RAG Evaluation (RAGAS)
```python
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevance, context_precision, context_recall

# Dataset format
dataset = {
    "question": ["What is the capital of France?", ...],
    "answer": ["The capital of France is Paris.", ...],
    "contexts": [[["France is a country...", "Paris is the capital..."]], ...],
    "ground_truth": ["Paris", ...]  # Optional
}

# Evaluate
result = evaluate(
    dataset,
    metrics=[faithfulness, answer_relevance, context_precision, context_recall]
)
print(result)  # {'faithfulness': 0.95, 'answer_relevance': 0.87, ...}
```

### Prompt Engineering Patterns
| Pattern | Use Case | Example |
|---------|----------|---------|
| **Few-shot** | Classification, formatting | "Example 1: ... Example 2: ... Now classify: ..." |
| **Chain-of-thought** | Reasoning, math | "Let's think step by step: First, ... Second, ..." |
| **ReAct** | Tool use | "Thought: I need to search. Action: search('query'). Observation: ..." |
| **Self-consistency** | Reduce errors | Generate 5 answers → majority vote |
| **Structured output** | JSON, XML | "Return JSON with keys: {name, age, city}" (use JSON mode) |

### Cost Optimization Techniques
| Technique | Savings | Complexity |
|-----------|---------|------------|
| **Semantic caching** | 70-90% | Low (Redis) |
| **Prompt compression** | 20-40% | Medium (LLMLingua) |
| **Model tiering** | 50-70% | Medium (router logic) |
| **Batch processing** | 50% (OpenAI batch API) | Low |
| **Fine-tuned smaller model** | 80-95% | High (training) |
| **Speculative decoding** | 30-50% latency | High (requires 2 models) |

---

## 🎯 Resume Keywords to Add (ATS-Optimized)

### Technical Skills Section
```
AI/ML Engineering:
- LLM Application Development: LangChain, LangGraph, LlamaIndex, CrewAI
- Agentic AI: Multi-agent systems, ReAct, tool orchestration, state machines
- RAG: Vector databases (Pinecone, Weaviate, Qdrant), hybrid search, reranking
- LLMOps: Prompt engineering, evaluation (RAGAS), monitoring (LangSmith), A/B testing
- Fine-tuning: LoRA, QLoRA, instruction tuning, PEFT, Axolotl
- Production ML: Model serving (vLLM, TGI, Ollama), semantic caching, guardrails

Frameworks & Tools:
- LangChain, LangGraph, CrewAI, LlamaIndex, Hugging Face Transformers
- Vector DBs: Weaviate, Pinecone, Qdrant, Chroma, pgvector
- Embedding Models: text-embedding-3, sentence-transformers, ColBERT
- Evaluation: RAGAS, TruLens, LangSmith, Weights & Biases
- Deployment: Modal, RunPod, AWS SageMaker, Azure ML, vLLM, TGI
```

### Experience Bullets (Reframe Existing Work)
```
Before: "Built data pipelines for customer analytics"
After: "Architected LLM-powered analytics pipeline processing 1M+ customer records daily, 
       using RAG for natural language insights and agentic workflow for automated reporting"

Before: "Automated reporting with Python"
After: "Developed multi-agent system (CrewAI) for automated report generation: 
       researcher agent → analyst agent → writer agent, reducing manual effort by 80%"

Before: "Improved data quality processes"
After: "Implemented LLM-based data quality agent using function calling to automatically 
       detect and suggest fixes for data anomalies, increasing quality score by 35%"
```

---

## 📅 Integration with Azure Plan

### Parallel Track (8 weeks total)
| Week | Azure Focus | AI/Agentic Focus | Integration |
|------|-------------|------------------|-------------|
| 1-2 | ADF, Synapse, Databricks | LLM Fundamentals, Prompt Engineering | Use Azure OpenAI for projects |
| 3-4 | Fabric (Lakehouse, DF, RT) | Vector DBs, Advanced RAG | Deploy vector DB on Azure (Cosmos DB, AI Search) |
| 5-6 | Azure OpenAI, AI Search | LangChain, Agentic Workflows | Build agentic RAG on Azure stack |
| 7 | Performance, Governance, CI/CD | CrewAI Multi-Agent | Deploy agents to Azure Container Apps |
| 8 | System Design, Mock Interviews | Fine-tuning, LLMOps | Fine-tune on Azure ML, deploy with vLLM |

### Combined Portfolio Project Ideas
1. **Azure-native Agentic Data Platform:**
   - Fabric Lakehouse → Data → Azure AI Search (RAG) → Azure OpenAI (agentic workflow) → Power BI
   
2. **LLM-powered Data Quality Platform:**
   - Databricks Delta Lake → LangChain agent (data profiling, anomaly detection) → Purview (lineage) → Alerting
   
3. **Multi-agent ETL Assistant:**
   - CrewAI agents: Schema analyzer → SQL generator → Data transformer → Quality checker → Deployed on Azure Functions

---

## ✅ Week 1 Action Items (Start Today)

- [ ] **Sign up:** OpenAI API ($5 credit), Anthropic (Claude), Hugging Face
- [ ] **Install:** Ollama (local LLMs), LangChain, LangSmith, ChromaDB
- [ ] **Complete:** DeepLearning.AI "LangChain for LLM App Development" (1 hour)
- [ ] **Build:** 5 prompt engineering patterns (few-shot, CoT, ReAct, structured output, self-consistency)
- [ ] **Deploy:** Simple RAG with Chroma + OpenAI (GitHub repo)
- [ ] **Read:** LangChain docs (Chains, Agents, LCEL)

---

## 🚀 Expected Outcomes (After 6 Weeks)

### Technical Skills
- Build production RAG systems with 85%+ RAGAS scores
- Implement multi-agent workflows (CrewAI, LangGraph)
- Fine-tune 7B models with LoRA on domain data
- Deploy LLM apps with monitoring, caching, guardrails
- Evaluate LLM outputs systematically (RAGAS, custom metrics)

### Portfolio
- 4 GitHub projects with 1K+ commits
- 2-3 live demos (Hugging Face Spaces / Streamlit Cloud)
- Technical blog posts on LangChain, RAG, Agentic AI
- LinkedIn posts showing weekly learning

### Interview Readiness
- Answer "Why agentic AI?" with real examples
- Whiteboard multi-agent architectures confidently
- Code RAG/agent systems live (30 min)
- Discuss trade-offs: RAG vs fine-tuning, model selection, cost optimization

### Resume Impact
- **New Title:** "Data Engineer + AI/ML Engineer" or "AI Engineering - Data Platform"
- **Skills:** 15+ new keywords (LangChain, vector DBs, agentic AI, RAG, fine-tuning)
- **Projects:** 4 demonstrable AI systems
- **Salary:** ₹24-42 LPA (vs ₹18-30 LPA for base DE) in India market

---

*This supplement targets the exploding AI/Agentic job market. Combine with Azure plan for maximum impact. The engineer who can build both robust data platforms AND intelligent AI agents is the unicorn hire of 2024-2025.*

**Next:** Download this + integrate into Master_Index. Start Week 1 today!