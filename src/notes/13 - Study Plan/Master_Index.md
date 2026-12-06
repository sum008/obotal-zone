# Master Index: Azure + AI Data Engineer Interview Prep
**Obsidian Vault:** `DE & AI Learnings/Engineering Docs`  
**Tags:** `#interview-prep #azure #fabric #ai-engineering #data-engineering #agentic-ai`  
**Created:** 2026-12-03  
**Target Role:** Senior Data Engineer / AI Engineer Hybrid (7 YOE)

---

## 📚 Core Documents

| Document | Purpose | Status |
|----------|---------|--------|
| [[Azure_AI_Data_Engineer_Study_Plan]] | 8-10 week roadmap with **Dec 2026 market analysis** | 📋 Planning |
| [[AI_Agentic_Study_Plan_Supplement]] | **🔥 NEW (Dec 2026):** 6-week LLM/Agentic AI deep dive | 🚀 High Priority |
| [[DSA_Prep_Plan]] | **🔥 NEW (Dec 2026):** DSA for DE + AI - SQL, Python, DS/Algo, AI-specific patterns | 🚀 High Priority |
| [[Quick_Reference_Checklist]] | Weekly tracker (print + fill) | 🔄 Active |
| [[README_STUDY_PLAN]] | Quick start, advantages, interview strategy | 📖 Reference |
| [[Technical_Deep_Dive_Cheat_Sheets]] | 15 cheat sheets (Spark, Delta, AI Search, AOAI, Fabric, **LangGraph, Vector DBs, RAGAS, LLMOps**) | 🧠 Memorize |
| [[Project_Templates]] | 8 portfolio projects (4 Azure + 4 AI/Agentic) with code | 🛠 Building |

> **🔥 HOT UPDATE (Dec 2026):** Added AI/Agentic supplement covering LangGraph, CrewAI, Vector DBs, Advanced RAG, Fine-tuning, LLMOps - the **#1 skill gap** in India market right now. All plans updated for **Dec 2026 job market**.

---

## 🗓️ 8-Week Timeline (Canvas-Ready - Dec 2026)

```mermaid
gantt
    title Azure + Agentic AI Interview Prep Timeline (Dec 2026)
    dateFormat  YYYY-MM-DD
    axisFormat  %W
    todayMarker stroke-width:3,stroke:red

    section Foundation (Parallel)
    Azure Data Platform (ADF, Synapse, Databricks)     :w1, 2026-12-03, 14d
    LLM Fundamentals + Prompt Engineering              :w1a, 2026-12-03, 14d
    Microsoft Fabric (Lakehouse, DF, Real-time)        :w3, after w1, 14d
    Vector DBs + Advanced RAG                          :w3a, after w1a, 14d

    section AI-Native Integration (Parallel)
    Azure OpenAI + AI Search Agentic RAG               :w5, after w3, 14d
    LangGraph + Agentic Workflows                      :w5a, after w3a, 14d

    section Senior Engineering (Parallel)
    Performance, Governance, CI/CD, Migration          :w7, after w5, 7d
    CrewAI Multi-Agent + LLMOps                        :w7a, after w5a, 7d

    section Interview Ready
    Data System Design + STAR Stories                  :w8, after w7, 7d
    AI System Design + Mock Interviews                 :w8a, after w7a, 7d
    Buffer + DP-600 + AI-102 Certs                     :w9, after w8, 14d
```

### Parallel Track Summary (8 Weeks)
| Week | Azure Data Platform | AI/Agentic AI | Combined Project |
|------|---------------------|---------------|------------------|
| 1-2 | ADF, Synapse, Databricks | LLM Fundamentals, Prompt Engineering | RAG on Azure OpenAI |
| 3-4 | Fabric (Lakehouse, DF, RT) | Vector DBs, Advanced RAG | Weaviate on Azure + Fabric ingestion |
| 5-6 | Azure OpenAI, AI Search | LangGraph, Agentic Workflows | **Agentic RAG on Azure** |
| 7 | Performance, CI/CD, Migration | CrewAI Multi-Agent, LLMOps | Multi-agent ETL on Container Apps |
| 8 | Data System Design, Mock Interviews | AI System Design, Fine-tuning | Fine-tune on Azure ML, deploy vLLM |

---

## 🎯 Weekly Focus Areas (Linked to Checklist)

### Week 1-2: Azure Data Platform Core + DSA Foundation
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-1-2-Azure-Data-Platform-Foundations-Core-Services|Study Plan Section]]
- **DSA:** [[DSA_Prep_Plan#Week-1-2-SQL-Mastery--Python-Patterns-Parallel-with-Azure-Week-1-2|SQL Window Functions, Recursive CTEs, Python Generators/Async]]
- **Key Topics:** ADF Mapping Data Flows, Synapse Serverless vs Dedicated, Databricks Unity Catalog, Delta Lake
- **Hands-on:** Build pipeline repo (GitHub) → ADF → Synapse → Databricks
- **Cheat Sheets:** [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Spark Tuning]], [[Technical_Deep_Dive_Cheat_Sheets#2-azure-data-factory---mapping-data-flow-vs-spark-notebook|ADF vs Spark]], [[Technical_Deep_Dive_Cheat_Sheets#3-synapse-serverless-vs-dedicated-vs-fabric-warehouse|Synapse vs Fabric]], [[DSA_Prep_Plan#1-SQL---Advanced-Critical-for-DE|SQL Patterns]], [[DSA_Prep_Plan#2-Python---Data-Engineering-Patterns|Python Patterns]]

### Week 3-4: Microsoft Fabric (High Priority) + Core DS/Algo
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-3-4-Microsoft-Fabric-The-New-Hotness|Study Plan Section]]
- **DSA:** [[DSA_Prep_Plan#Week-3-4-Core-DSAlgo--Distributed-Concepts-Parallel-with-Fabric-Week-3-4|Heap, Binary Search, Graph/Topo Sort, Streaming Algorithms, Consistent Hashing]]
- **Key Topics:** OneLake, Lakehouse vs Warehouse, Shortcuts, Data Factory in Fabric, Real-time Intelligence
- **Hands-on:** Rebuild Week 1 pipeline in Fabric; create decision doc
- **Cheat Sheets:** [[Technical_Deep_Dive_Cheat_Sheets#6-microsoft-fabric---key-architecture-decisions|Fabric Decisions]], [[Technical_Deep_Dive_Cheat_Sheets#7-cicd-patterns---bicep-for-synapsefabricdatabricks|Bicep for Fabric]], [[DSA_Prep_Plan#3-Core-Data-Structures-Implementation--Application|Core DS]], [[DSA_Prep_Plan#4-Algorithms---Practical-Variants|Algorithms]], [[DSA_Prep_Plan#5-Distributed-Systems-Algorithms-Senior-DE-Expectation|Distributed Algorithms]]

### Week 5-6: AI/ML Integration (NOW CORE - Dec 2026) + AI-Specific DS
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-5-6-AIML-Integration-for-Data-Engineers-Agentic-First---Dec-2026|Study Plan Section]]
- **🔥 ENHANCED:** [[AI_Agentic_Study_Plan_Supplement#WEEK-2-Vector-Databases--Advanced-RAG|Agentic AI Supplement - Advanced RAG]]
- **DSA:** [[DSA_Prep_Plan#Week-5-6-AI-Specific-DS--RAG-Implementation-Parallel-with-AI-Week-5-6|Token Counter, Semantic Cache, Rate Limiter, Agent State Machine, Vector Search]]
- **Key Topics:** Azure OpenAI (GPT-4o/o1) deployments, AI Search Agentic RAG, Document Intelligence + GPT-4V, LangGraph agents, Vector DBs on Azure
- **NEW:** Multi-query expansion, Agentic RAG (CRAG/Self-RAG), LangGraph state machines, Multi-agent scoring
- **Hands-on:** Build Agentic RAG: Query Router → Multi-Agent Retrieval → Rerank → Verify → Synthesize
- **Cheat Sheets:** [[Technical_Deep_Dive_Cheat_Sheets#4-azure-ai-search---rag-architecture-patterns|AI Search RAG]], [[Technical_Deep_Dive_Cheat_Sheets#5-azure-openai---production-patterns|AOAI Patterns]], [[Technical_Deep_Dive_Cheat_Sheets#13-aiagentic-ai-cheat-sheets-dec-2026-must-know|Agentic AI Cheat Sheet]], [[DSA_Prep_Plan#8-LLMAI-Data-Structures|AI Data Structures]], [[DSA_Prep_Plan#9-Vector-Search-Fundamentals|Vector Search]]

### Week 7: Senior Engineering Topics + System Design Coding
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-7-Advanced-Engineering-Topics-Senior-Level|Study Plan Section]]
- **DSA:** [[DSA_Prep_Plan#Week-7-System-Design-Coding--Mock-Interviews-Parallel-with-AI-Week-7|LLM Serving Platform, Multi-Agent Fraud, Real-time Feature Store, Mock Interviews]]
- **Key Topics:** Performance tuning (Liquid Clustering, Photon), Purview governance, Bicep/DAB CI/CD, Migration patterns
- **Cheat Sheets:** [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Spark Tuning]], [[Technical_Deep_Dive_Cheat_Sheets#8-purview-governance---lineage--classification|Purview]], [[Technical_Deep_Dive_Cheat_Sheets#9-migration-patterns---teradataredshift--azure|Migration]], [[DSA_Prep_Plan#10-System-Design-Coding-Often-combined-with-design-round|System Design Coding]]

### Week 8: Interview Mastery + DSA Polish
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-8-System-Design--Interview-Prep|Study Plan Section]]
- **DSA:** [[DSA_Prep_Plan#Week-8-Polish--Company-Specific-Interview-Week|Company-specific prep, Light review, Cheat sheet review]]
- **System Designs:** [[Project_Templates#PROJECT-1-AI-Enriched-Lakehouse-Fabric--AI-Search--AOAI|AI Lakehouse]], [[Project_Templates#PROJECT-2-Real-time-Fraud-Detection-Pipeline|Real-time Fraud]], [[Project_Templates#PROJECT-3-Migration-Framework-Template-Driven|Migration Framework]]
- **STAR Stories:** [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|6 Polished Stories]]
- **Mock Interviews:** Schedule 3 (Pramp/peers/paid)

### Week 9-10: Buffer + Certification
- [[Azure_AI_Data_Engineer_Study_Plan#WEEK-9-10-Buffer--Certifications-Optional-but-High-Signal|Study Plan Section]]
- **Priority:** DP-600 (Fabric) > DP-203 (Azure DE) > AI-102 (AI Engineer)

---

## 🛠 Portfolio Projects (Build 2-3 Fully)

### Azure Data Platform Projects
| Project | Tech Stack | Interview Story | Repo Template |
|---------|------------|-----------------|---------------|
| **1. AI-Enriched Lakehouse** | Fabric + AI Search + AOAI + Doc Intelligence | "RAG for 10K docs/day, 95% accuracy" | [[Project_Templates#PROJECT-1-AI-Enriched-Lakehouse-Fabric--AI-Search--AOAI|Template]] |
| **2. Real-time Fraud Pipeline** | Event Hubs + Flink/Spark Streaming + Delta + AOAI | "Sub-second scoring, exactly-once" | [[Project_Templates#PROJECT-2-Real-time-Fraud-Detection-Pipeline|Template]] |
| **3. Migration Framework** | PySpark + ADF + Bicep + DAB + Excel Config | "80% automation, 15 teams onboarded" | [[Project_Templates#PROJECT-3-Migration-Framework-Template-Driven|Template]] |
| **4. Cost Observatory** | Purview + Log Analytics + Delta + Power BI | "35% cost reduction, per-pipeline chargeback" | [[Project_Templates#PROJECT-4-Cost-Observatory-FinOps-for-Data|Template]] |

### 🔥 AI/Agentic Projects (High Market Demand)
| Project | Tech Stack | Interview Story | Repo Template |
|---------|------------|-----------------|---------------|
| **5. Agentic Research Assistant** | LangGraph + CrewAI + GPT-4o + Tavily | "Multi-agent system: research → analyze → write → fact-check" | [[AI_Agentic_Study_Plan_Supplement#PROJECT-1-Agentic-Research-Assistant-LangGraph--CrewAI|Template]] |
| **6. Enterprise RAG (Multi-Modal)** | Weaviate + ColBERT + Cohere Rerank + GPT-4V | "Handle PDFs, images, tables with agentic retrieval" | [[AI_Agentic_Study_Plan_Supplement#PROJECT-2-Enterprise-RAG-with-Multi-Modal-Support|Template]] |
| **7. LLM Fine-tuning Pipeline** | Hugging Face + LoRA + Modal + W&B | "Fine-tune Llama 3 8B, compare vs RAG" | [[AI_Agentic_Study_Plan_Supplement#PROJECT-3-LLM-Fine-tuning-Pipeline|Template]] |
| **8. LLMOps Platform** | FastAPI + Redis + LangSmith + Streamlit | "Prompt versioning, A/B testing, evaluation suite" | [[AI_Agentic_Study_Plan_Supplement#PROJECT-4-LLMOps-Platform-Prompt-Registry--Evaluation|Template]] |

**Deployment Checklist per Project:** [[Project_Templates#DEPLOYMENT-CHECKLIST-FOR-EACH-PROJECT|View]]

> **Recommended Combo for Maximum Impact:**  
> Build Projects **#1 (AI Lakehouse)** + **#5 (Agentic Assistant)** + **#6 (Enterprise RAG)** = Data Engineer + AI Engineer hybrid profile

---

## 🧠 Technical Cheat Sheet Quick Links

| Area | Key Sections |
|------|--------------|
| **Spark/Delta** | [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Tuning]], [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Delta Optimization]], [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Skew Handling]] |
| **Azure Data Factory** | [[Technical_Deep_Dive_Cheat_Sheets#2-azure-data-factory---mapping-data-flow-vs-spark-notebook|MDF vs Notebook]] |
| **Synapse/Fabric** | [[Technical_Deep_Dive_Cheat_Sheets#3-synapse-serverless-vs-dedicated-vs-fabric-warehouse|Architecture Decision]], [[Technical_Deep_Dive_Cheat_Sheets#6-microsoft-fabric---key-architecture-decisions|Fabric Decisions]] |
| **AI Search/RAG** | [[Technical_Deep_Dive_Cheat_Sheets#4-azure-ai-search---rag-architecture-patterns|Index Schema]], [[Technical_Deep_Dive_Cheat_Sheets#4-azure-ai-search---rag-architecture-patterns|Chunking]], [[Technical_Deep_Dive_Cheat_Sheets#4-azure-ai-search---rag-architecture-patterns|Hybrid Query]] |
| **Azure OpenAI** | [[Technical_Deep_Dive_Cheat_Sheets#5-azure-openai---production-patterns|Auth (MI)]], [[Technical_Deep_Dive_Cheat_Sheets#5-azure-openai---production-patterns|Batch API]], [[Technical_Deep_Dive_Cheat_Sheets#5-azure-openai---production-patterns|Retry Logic]] |
| **CI/CD** | [[Technical_Deep_Dive_Cheat_Sheets#7-cicd-patterns---bicep-for-synapsefabricdatabricks|Bicep]], [[Technical_Deep_Dive_Cheat_Sheets#7-cicd-patterns---bicep-for-synapsefabricdatabricks|DAB]], [[Technical_Deep_Dive_Cheat_Sheets#7-cicd-patterns---bicep-for-synapsefabricdatabricks|GitHub Actions]] |
| **Governance** | [[Technical_Deep_Dive_Cheat_Sheets#8-purview-governance---lineage--classification|Lineage]], [[Technical_Deep_Dive_Cheat_Sheets#8-purview-governance---lineage--classification|Sensitivity Labels]] |
| **Migration** | [[Technical_Deep_Dive_Cheat_Sheets#9-migration-patterns---teradataredshift--azure|Assessment Tools]], [[Technical_Deep_Dive_Cheat_Sheets#9-migration-patterns---teradataredshift--azure|Dual-Write]], [[Technical_Deep_Dive_Cheat_Sheets#9-migration-patterns---teradataredshift--azure|PySpark Template]] |
| **Behavioral** | [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|6 STAR Stories]], [[Technical_Deep_Dive_Cheat_Sheets#11-quick-reference---key-numbers-to-memorize|Key Numbers]], [[Technical_Deep_Dive_Cheat_Sheets#12-questions-to-ask-interviewer-shows-seniority|Questions to Ask]] |
| **DSA: SQL** | [[DSA_Prep_Plan#1-SQL---Advanced-Critical-for-DE|Window, Recursive CTE, JSON, Time-Series, MERGE]] |
| **DSA: Python** | [[DSA_Prep_Plan#2-Python---Data-Engineering-Patterns|Generators, Async, Decorators, Multiprocessing]] |
| **DSA: Core DS/Algo** | [[DSA_Prep_Plan#3-Core-Data-Structures-Implementation--Application|Heap, Trie, Bloom, LRU, Union-Find]], [[DSA_Prep_Plan#4-Algorithms---Practical-Variants|Two Pointers, Binary Search, Topo Sort, K-way Merge]] |
| **DSA: Distributed** | [[DSA_Prep_Plan#5-Distributed-Systems-Algorithms-Senior-DE-Expectation|MapReduce, Join Algos, Partitioning, Consensus]] |
| **DSA: AI-Specific** | [[DSA_Prep_Plan#8-LLMAI-Data-Structures|Token Counter, Semantic Cache, Rate Limiter]], [[DSA_Prep_Plan#9-Vector-Search-Fundamentals|HNSW, Hybrid, Reranking]] |
| **DSA: System Design Coding** | [[DSA_Prep_Plan#10-System-Design-Coding-Often-combined-with-design-round|RAG, Agent, Semantic Cache, Batch Processor, SSE]] |

### 🔥 AI/Agentic AI Cheat Sheets (NEW)
| Area | Key Sections |
|------|--------------|
| **LangChain & Agents** | [[AI_Agentic_Study_Plan_Supplement#LangChain-Quick-Reference|Chains, Agents, LCEL, LangGraph]] |
| **Vector Databases** | [[AI_Agentic_Study_Plan_Supplement#Vector-Database-Comparison|Pinecone, Weaviate, Qdrant, Chroma]] |
| **RAG Evaluation** | [[AI_Agentic_Study_Plan_Supplement#RAG-Evaluation-RAGAS|RAGAS: Faithfulness, Relevance, Precision, Recall]] |
| **Prompt Engineering** | [[AI_Agentic_Study_Plan_Supplement#Prompt-Engineering-Patterns|Few-shot, CoT, ReAct, Structured Output]] |
| **Cost Optimization** | [[AI_Agentic_Study_Plan_Supplement#Cost-Optimization-Techniques|Caching, Tiering, Batch, Fine-tuning]] |

---

## 🔗 Cross-References to Your Existing Notes

### Link these in your vault for context:
- `[[PySpark Performance Tuning]]` ←→ [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Cheat Sheet]]
- `[[Airflow Best Practices]]` ←→ [[Azure_AI_Data_Engineer_Study_Plan#WEEK-1-2-Azure-Data-Platform-Foundations-Core-Services|Week 1-2]]
- `[[Databricks Unity Catalog]]` ←→ [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Delta Lake Optimization]]
- `[[AWS Glue vs Azure Data Factory]]` ←→ [[Azure_AI_Data_Engineer_Study_Plan#Market-Analysis-Summary-Nov-2024|Market Analysis]]
- `[[Teradata Migration War Stories]]` ←→ [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|STAR Story 1]]
- `[[CI/CD with GitHub Actions]]` ←→ [[Technical_Deep_Dive_Cheat_Sheets#7-cicd-patterns---bicep-for-synapsefabricdatabricks|Bicep/DAB Patterns]]

---

## 📌 Daily/Weekly Rituals (Add to Daily Notes)

### Daily (30 min)
- [ ] Review 1 cheat sheet section
- [ ] 1 LeetCode Hard (SQL/PySpark) - Azure tagged
- [ ] Commit to portfolio project

### Weekly (Sunday - 30 min)
- [ ] Fill [[Quick_Reference_Checklist]] for next week
- [ ] Update [[Master_Index]] progress
- [ ] Push project updates to GitHub
- [ ] LinkedIn post (monthly) - "Building X, learned Y"

### Interview Week
- [ ] Morning: System design walkthrough (15 min)
- [ ] Evening: STAR story rehearsal (10 min each)
- [ ] Night before: Review [[Technical_Deep_Dive_Cheat_Sheets#11-quick-reference---key-numbers-to-memorize|Key Numbers]]

---

## 🎤 Interview Round Mapping

| Round | Prepare With | Time Investment |
|-------|--------------|-----------------|
| Recruiter Screen | [[README_STUDY_PLAN#Interview-Strategy-for-7-YOE|Strategy]], 30-sec pitch | 30 min |
| Technical Phone | [[Technical_Deep_Dive_Cheat_Sheets#1-spark-performance-tuning-must-know-cold|Spark]], [[Technical_Deep_Dive_Cheat_Sheets#3-synapse-serverless-vs-dedicated-vs-fabric-warehouse|Synapse/Fabric]], Coding | 4 hrs |
| **AI Technical Screen (NEW)** | [[AI_Agentic_Study_Plan_Supplement#Interview-Prep-AIAgentic-Focus|Agentic AI Questions]], RAG, Vector DBs | 3 hrs |
| System Design | [[Project_Templates#PROJECT-1-AI-Enriched-Lakehouse-Fabric--AI-Search--AOAI|Project 1]], [[Project_Templates#PROJECT-2-Real-time-Fraud-Detection-Pipeline|Project 2]], [[Project_Templates#PROJECT-3-Migration-Framework-Template-Driven|Project 3]] | 6 hrs |
| **AI System Design (NEW)** | [[AI_Agentic_Study_Plan_Supplement#PROJECT-1-Agentic-Research-Assistant-LangGraph--CrewAI|Agentic Architecture]], Multi-agent design | 3 hrs |
| Architecture Review | Your projects + [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|STAR Stories]] | 3 hrs |
| Behavioral | [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|6 Stories]] | 2 hrs |
| Hiring Manager | [[README_STUDY_PLAN#Your-Profile-Advantages-Lead-With-These|Advantages]], Questions [[Technical_Deep_Dive_Cheat_Sheets#12-questions-to-ask-interviewer-shows-seniority|to Ask]] | 1 hr |

### AI/Agentic Specific Interview Prep
- **Top 15 Questions:** [[AI_Agentic_Study_Plan_Supplement#Interview-Prep-AIAgentic-Focus|View Here]]
- **Coding Challenges:** Live RAG, Agent with tools, Streaming API, Retry logic
- **System Design:** Multi-agent customer support, LLM serving infra, A/B testing prompts

---

## 📊 Progress Dashboard

```dataview
TABLE status, priority
FROM "DE & AI Learnings/Engineering Docs"
WHERE contains(tags, "interview-prep")
SORT priority DESC
```

> **Note:** Add `status::` and `priority::` frontmatter to each note for this to work.

---

## 🚀 Quick Commands (Obsidian Command Palette)

- `Quick Reference Checklist` → Open [[Quick_Reference_Checklist]]
- `This Week's Focus` → Search `week:N` in vault
- `System Design Practice` → Open [[Project_Templates]] → Pick project
- `STAR Story Rehearsal` → Open [[Technical_Deep_Dive_Cheat_Sheets#10-behavioral---star-stories-template|STAR Stories]]
- `Key Numbers Review` → Open [[Technical_Deep_Dive_Cheat_Sheets#11-quick-reference---key-numbers-to-memorize|Key Numbers]]

---

## 🔥 AI/Agentic Integration with Azure Plan

### Combined Timeline (Parallel Tracks)

| Week | Azure Data Platform | AI/Agentic AI | Combined Project |
|------|---------------------|---------------|------------------|
| 1-2 | ADF, Synapse, Databricks | LLM Fundamentals, Prompt Engineering | Build RAG on Azure OpenAI |
| 3-4 | Fabric (Lakehouse, DF, RT) | Vector DBs, Advanced RAG | Deploy Weaviate on Azure + Fabric ingestion |
| 5-6 | Azure OpenAI, AI Search | LangChain, Agentic Workflows | Agentic RAG with LangGraph on Azure |
| 7 | Performance, CI/CD, Migration | CrewAI Multi-Agent | Multi-agent ETL on Container Apps |
| 8 | System Design, Mock Interviews | Fine-tuning, LLMOps | Fine-tune on Azure ML, deploy vLLM |

### Resume Positioning (Hybrid Profile - Dec 2026 India Market)
**Title Options:**
- **Senior Data Engineer (AI/ML Platform Focus)** - if staying DE-heavy
- **AI Engineer - Data Platforms** - if pivoting toward AI
- **ML Engineer (LLM Operations)** - if going deep on LLMOps
- **Agentic AI Engineer** - emerging high-value role

**Salary Premium (India - Dec 2026):**
| Role | Base Range | With AI/Agentic | Premium |
|------|------------|-----------------|---------|
| Senior Data Engineer | ₹22-35 LPA | ₹32-50 LPA | **+40-50%** |
| AI Engineer | ₹28-42 LPA | ₹38-55 LPA | **+30-40%** |
| LLM/MLOps Engineer | ₹30-45 LPA | ₹42-60 LPA | **+35-45%** |
| Agentic AI Engineer | ₹35-50 LPA | ₹45-70 LPA | **+25-35%** |

> **Key Insight:** In Dec 2026, **"Data Engineer with AI/Agentic skills" is the highest-demand hybrid role**. Companies are building AI-native data platforms and need engineers who understand both distributed systems AND LLM orchestration.

### Cross-References to Existing Notes
- `[[PySpark Performance Tuning]]` ←→ [[AI_Agentic_Study_Plan_Supplement#Cost-Optimization-Techniques|LLM Cost Optimization]]
- `[[Airflow Best Practices]]` ←→ [[AI_Agentic_Study_Plan_Supplement#PROJECT-1-Agentic-Research-Assistant-LangGraph--CrewAI|Agentic Orchestration]]
- `[[Databricks Unity Catalog]]` ←→ [[AI_Agentic_Study_Plan_Supplement#PROJECT-2-Enterprise-RAG-with-Multi-Modal-Support|Vector Index Governance]]
- `[[AWS Glue vs Azure Data Factory]]` ←→ [[AI_Agentic_Study_Plan_Supplement#Market-Analysis-Whats-Hot-in-AI-for-Data-Engineers-Dec-2024|AI Skill Market]]

---

## 📅 Next Actions (Update Weekly)

- [ ] **This Week:** _________________________________________
- [ ] **Blocker:** ___________________________________________
- [ ] **Next Week Priority:** ________________________________
- [ ] **Confidence (1-10):** Azure ___  Fabric ___  AI ___  Agentic ___  System Design ___

---

*Master Index v2.0 | Updated Dec 2024 with AI/Agentic supplement | Update every Sunday | Link from your main `Data Engineering` MOC*