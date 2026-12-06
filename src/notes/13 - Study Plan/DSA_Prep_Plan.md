# DSA Preparation Plan for Data Engineer + AI Engineer (Product Companies - Dec 2026)

**Target:** Senior Data Engineer / AI Engineer Hybrid (7 YOE)  
**Focus:** Product-based companies (Microsoft, Amazon, Google, Databricks, Snowflake, AI startups)  
**Timeline:** 8 weeks (integrated with Azure + AI plan)  
**Interview Rounds:** 2-3 coding rounds (Data + AI specific)

---

## 📊 Market Analysis: What Product Companies Actually Ask (Dec 2026)

### Data Engineer Coding Rounds (2 rounds typically)

| Company Type | Focus Areas | Question Style |
|--------------|-------------|----------------|
| **Big Tech (MSFT, AMZN, GOOG)** | SQL (Hard), PySpark optimization, Distributed systems concepts | LeetCode Hard + Design discussion |
| **Data Platform (Databricks, Snowflake, Confluent)** | Query optimization, Storage engines, Streaming algorithms | Real production problems |
| **AI-Native Startups** | LLM serving, Vector search, RAG pipelines, Async Python | Build working prototype in 45 min |

### AI Engineer Coding Rounds (1-2 rounds)

| Focus | Question Types | Time |
|-------|----------------|------|
| **LLM Integration** | Build RAG pipeline, Agent with tools, Streaming SSE | 30-45 min |
| **Vector Search** | Implement HNSW basics, Hybrid search, Reranking | 30 min |
| **Production Patterns** | Semantic cache, Rate limiter, Retry with backoff | 20-30 min |
| **Data Processing** | Async batch processing, Token counting, Chunking strategies | 20 min |

---

## 🎯 Prioritized DSA Topics (Ranked by Interview Frequency)

### TIER 1: MUST MASTER (Appears in 80%+ of interviews)

#### 1. SQL - Advanced (Critical for DE)
| Topic | Specific Patterns | Practice Resources |
|-------|-------------------|-------------------|
| **Window Functions** | ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, NTILE, frame clauses (RANGE/ROWS) | **StrataScratch** (Microsoft/Amazon tagged), **DataLemur** (Window section), **Mode Analytics Tutorial**, **LeetCode Database** (tag: window) |
| **Recursive CTEs** | Hierarchical data, org charts, bill of materials, graph path finding | **StrataScratch** (recursive tag), **PostgreSQL WITH RECURSIVE docs**, **DataLemur**, **LeetCode Database** (602) |
| **Complex Joins** | Self-joins, lateral joins/CROSS APPLY, semi/anti joins, join optimization (broadcast vs shuffle) | **StrataScratch** (join questions), **LeetCode Database** (join tag), **Spark join internals** |
| **Time-Series** | Gap filling (generate_series), interpolation, sessionization, tumbling/hopping/session windows | **StrataScratch** (time-series), **Real telemetry datasets**, **DataLemur**, **Snowflake/PostgreSQL time functions** |
| **JSON/XML Parsing** | PostgreSQL: jsonb_path_query, jsonb_each, jsonb_array_elements; Snowflake: PARSE_JSON, FLATTEN; Spark: from_json | **StrataScratch** (JSON tag), **Cloud log samples** (App Insights, CloudTrail), **DataLemur** |
| **Pivot/Unpivot** | Static pivot, dynamic pivot (dynamic SQL), EAV transformation | **StrataScratch** (pivot), **Snowflake/PostgreSQL/SQL Server syntax** |
| **MERGE/UPSERT** | SCD Type 2 with validity periods, CDC merge, idempotent writes, Delta Lake MERGE INTO | **Real migration scenarios**, **Databricks Delta Lake docs**, **Fabric Warehouse MERGE** |

**Product Company Twist:** They don't ask raw SQL - they give a **data quality scenario** ("Find duplicate orders within 5-min window accounting for timezone") and expect optimal query + explain plan analysis.

> **Note:** LeetCode *algorithm* problem numbers (185, 1789, 2601, 2345, 1667, etc.) are for Python/algo problems, NOT SQL. For SQL, use **LeetCode Database section**, **StrataScratch**, **DataLemur**.

#### 2. Python - Data Engineering Patterns
| Topic | Patterns | Why Asked |
|-------|----------|-----------|
| **Generators/Iterators** | Memory-efficient processing of large files, streaming | Production scale |
| **Async/Await** | `asyncio.gather`, `aiohttp`, connection pooling, semaphore for rate limiting | LLM API calls, concurrent processing |
| **Multiprocessing** | `ProcessPoolExecutor`, shared memory, `multiprocessing.Manager` | CPU-bound ETL |
| **Context Managers** | Resource cleanup, DB connections, transaction handling | Production reliability |
| **Decorators** | Retry logic, caching, timing, circuit breaker | LLMOps patterns |
| **Type Hints** | `TypedDict`, `Protocol`, Generics - modern Python codebases | Code quality signal |

#### 3. Core Data Structures (Implementation + Application)
| Structure | Must-Know Operations | DE/AI Application |
|-----------|---------------------|-------------------|
| **Hash Map/Set** | O(1) lookup, collision handling | Deduplication, join optimization, caching |
| **Heap (Priority Queue)** | `heapq`, max-heap via negation | Top-K, streaming median, k-way merge |
| **Trie** | Prefix search, autocomplete | Tokenization, prefix routing |
| **Bloom Filter** | Probabilistic membership | Cache warming, dedup at scale |
| **LRU Cache** | `OrderedDict` / custom doubly linked list | Semantic caching, embedding cache |
| **Disjoint Set (Union-Find)** | Path compression, union by rank | Connected components, entity resolution |

#### 4. Algorithms - Practical Variants
| Algorithm | Variant Asked | Application |
|-----------|---------------|-------------|
| **Two Pointers** | Sliding window (fixed/variable), Dutch national flag | Sessionization, anomaly detection |
| **Binary Search** | Search in rotated array, find boundary, float precision | Quantile estimation, percentile calculation |
| **Topological Sort** | Kahn's algorithm, cycle detection | DAG scheduling (Airflow), dependency resolution |
| **Graph Traversal** | BFS/DFS iterative, shortest path (Dijkstra) | Lineage tracking, data flow graphs |
| **K-way Merge** | Heap-based, external merge sort | Multi-file ETL, sorted runs |
| **Reservoir Sampling** | Algorithm R, weighted sampling | Data sampling, A/B test assignment |
| **Consistent Hashing** | Virtual nodes, ring topology | Partitioning, sharding, load balancing |

---

### TIER 2: HIGH VALUE (Appears in 50-70% of interviews)

#### 5. Distributed Systems Algorithms (Senior DE Expectation)
| Concept | What They Test | Example Question |
|---------|----------------|------------------|
| **MapReduce Patterns** | Combiner, partitioner, skew handling | "Design word count with skewed keys" |
| **Join Algorithms** | Broadcast hash join, sort-merge join, shuffle join | "When does Spark choose broadcast join?" |
| **Partitioning** | Hash, range, custom, skew mitigation | "Design partitioning for 10TB time-series" |
| **Exactly-Once** | Idempotency keys, transaction logs, two-phase commit | "Build exactly-once Kafka consumer" |
| **Consensus** | Raft basics, leader election | "How does Kafka controller work?" |
| **Backpressure** | Reactive streams, credit-based flow control | "Handle burst in Event Hubs → Flink" |

#### 6. Streaming Algorithms
| Algorithm | Use Case | Implementation |
|-----------|----------|----------------|
| **Count-Min Sketch** | Frequency estimation | Heavy hitters in clickstream |
| **HyperLogLog** | Cardinality estimation | Unique users, distinct count |
| **Sliding Window** | Tumbling, hopping, session windows | Watermarks, late data handling |
| **Watermark Strategies** | Event-time vs processing-time | "Handle 2hr late events in Flink" |

#### 7. Tree/Graph Problems (Modified for DE)
| Problem | DE Context | Practice |
|---------|------------|----------|
| **BST/Heap operations** | LSM trees, compaction | Implement LSM memtable |
| **Trie for routing** | API gateway, feature flags | Build config trie |
| **DAG scheduling** | Airflow task dependencies | Topological sort + parallel execution |
| **Merkle Tree** | Data integrity, sync | Build Merkle tree for CDC verification |

---

### TIER 3: AI-SPECIFIC (Appears in 60%+ of AI Engineer rounds)

#### 8. LLM/AI Data Structures
| Structure | Implementation Need | Interview Question |
|-----------|---------------------|-------------------|
| **Token Counter** | Tiktoken integration, budget management | "Implement token-aware chunking with overlap" |
| **Embedding Cache** | LRU + semantic similarity (vector + exact) | "Design semantic cache with 80% hit rate" |
| **Conversation Buffer** | Sliding window + summary compression | "Build chat history manager for 128k context" |
| **RAG Chunk Index** | Parent-child chunking, metadata filtering | "Implement hierarchical chunk retrieval" |
| **Rate Limiter** | Token bucket, sliding window log | "Rate limit AOAI calls with burst handling" |
| **Circuit Breaker** | Failure threshold, half-open state | "Protect downstream LLM from cascade failure" |

#### 9. Vector Search Fundamentals
| Concept | Implementation Level Expected |
|---------|-------------------------------|
| **HNSW Graph** | Understand layers, entry point, efConstruction, efSearch |
| **IVF/PQ** | Inverted file, product quantization tradeoffs |
| **Hybrid Search** | Combine BM25 + vector (RRF, weighted) |
| **Reranking** | Cross-encoder integration, score fusion |

**Note:** You don't implement HNSW from scratch - but you MUST explain how it works, tune parameters, and debug recall issues.

---

### TIER 4: SYSTEM DESIGN CODING (Often combined with design round)

#### 10. Build These in 30-45 Minutes
| Component | Requirements | Key Data Structures |
|-----------|--------------|---------------------|
| **RAG Pipeline** | Ingest → Chunk → Embed → Index → Retrieve → Rerank → Generate | Queue, Vector Index, LRU Cache, Async Pool |
| **Agent with Tools** | Planner → Tool Executor → Observer → Loop | State Machine, Tool Registry, Retry Logic |
| **Semantic Cache** | Embedding → Vector Search → Threshold → Return/Compute | LRU + Vector Index, Similarity Threshold |
| **Batch LLM Processor** | Queue → Batch → AOAI Batch API → Poll → Store | Priority Queue, Polling, Checkpointing |
| **Streaming SSE Endpoint** | Token stream → Format → Flush → Heartbeat | Async Generator, Queue, Backpressure |

---

## 📅 8-Week DSA Study Plan (Integrated with Azure+AI Plan)

### Week 1-2: SQL Mastery + Python Patterns (Parallel with Azure Week 1-2)
| Day | Focus | Resources | Deliverable |
|-----|-------|-----------|-------------|
| Mon | Window functions deep dive | Mode Analytics SQL Tutorial, **StrataScratch (window tag)**, **DataLemur (window)** | Solve 10 window problems |
| Tue | Recursive CTEs + Graph queries | **PostgreSQL WITH RECURSIVE docs**, **StrataScratch (recursive tag)**, **DataLemur** | Build org hierarchy query |
| Wed | Complex JSON + Time-series | **StrataScratch (JSON tag, time-series)**, **Snowflake/PostgreSQL docs**, **Real log samples** | Parse nested event data, gap fill |
| Thu | Python Generators/Async for ETL | Real Python asyncio, `aiofiles` | Build async file processor |
| Fri | Decorators: Retry, Cache, Circuit Breaker | `tenacity`, custom impl | Production-ready decorators |
| Sat | **Mock SQL Interview** (60 min) | **StrataScratch (Microsoft/Amazon tagged)**, **DataLemur** | 3 Hard problems timed |
| Sun | Review + Anki cards | Anki deck: SQL patterns | Flashcards for patterns |

### Week 3-4: Core DS/Algo + Distributed Concepts (Parallel with Fabric Week 3-4)
| Day | Focus | Resources | Deliverable |
|-----|-------|-----------|-------------|
| Mon | Heap variations + Top-K patterns | LC 215, 347, 2336, 703 | Implement streaming top-K |
| Tue | Binary Search variants | LC 33, 74, 153, 410 | Find boundary problems |
| Wed | Graph: Topological sort + Cycle detection | LC 207, 210, 802 | Build mini DAG scheduler |
| Thu | Streaming: Reservoir sampling + Count-Min | Research papers, implementation | Working sketch implementation |
| Fri | Consistent Hashing + Partitioning | Designing Data-Intensive Apps Ch6 | Simulate partition distribution |
| Sat | **LeetCode Contest** (Weekly) | LC Weekly Contest | Speed + accuracy practice |
| Sun | Distributed join algorithms | Spark source code, blog posts | Explain broadcast vs shuffle |

### Week 5-6: AI-Specific DS + RAG Implementation (Parallel with AI Week 5-6)
| Day | Focus | Resources | Deliverable |
|-----|-------|-----------|-------------|
| Mon | Token counting + Chunking strategies | Tiktoken, LangChain text splitters | Configurable chunker with overlap |
| Tue | LRU Cache + Semantic Cache hybrid | `cachetools`, custom vector index | Semantic cache with 80% hit demo |
| Wed | Rate Limiter (Token Bucket + Sliding Window) | `asyncio`, Redis Lua scripts | Production rate limiter |
| Thu | Agent State Machine (LangGraph-style) | LangGraph source, `transitions` lib | Mini agent with 3 tools |
| Fri | Vector Search: HNSW params + Hybrid RRF | Weaviate/Pinecone docs, benchmarks | Tune recall@k for dataset |
| Sat | **Build: RAG in 30 min** (Timed) | Your own previous code | Working RAG prototype |
| Sun | **Build: Agent with Tools in 45 min** | Your own patterns | Working agent + streaming |

### Week 7: System Design Coding + Mock Interviews (Parallel with AI Week 7)
| Day | Focus | Deliverable |
|-----|-------|-------------|
| Mon | Design + Code: LLM Serving Platform | vLLM + Semantic Cache + Router |
| Tue | Design + Code: Multi-Agent Fraud Scoring | LangGraph + Consensus + HITL |
| Wed | Design + Code: Real-time Feature Store | Redis + Streaming + TTL |
| Thu | **Mock Interview 1** (Data Coding) | Pramp/peer - PySpark + SQL |
| Fri | **Mock Interview 2** (AI Coding) | Pramp/peer - RAG + Agent |
| Sat | **Mock Interview 3** (System Design) | Full 45 min design + code |
| Sun | Review feedback, weak areas | Targeted practice |

### Week 8: Polish + Company-Specific (Interview Week)
| Day | Focus |
|-----|-------|
| Mon-Wed | Company-specific prep (review their tech blog, GitHub) |
| Thu | Light review: Anki cards, key patterns cheat sheet |
| Fri | Interview day / Buffer |
| Sat-Sun | Recovery / Next round prep |

---

## 🎯 Question Type Classification by Company

### Microsoft / Azure Teams
- **SQL:** Advanced window functions, MERGE patterns, query plan analysis
- **Python:** Async patterns, Azure SDK usage, managed identity auth
- **Design:** Fabric architecture, AI Search integration, Cost optimization
- **AI:** AOAI deployment patterns, Batch API, Content safety

### Amazon / AWS Teams
- **SQL:** Redshift optimization, Spectrum, partitioning
- **Python:** Boto3, Lambda optimization, Step Functions patterns
- **Design:** Kinesis → Flink → S3/Iceberg, Exactly-once
- **AI:** Bedrock integration, SageMaker pipelines, Multi-model endpoints

### Databricks / Snowflake
- **SQL:** Query optimization, Join algorithms, Statistics
- **Python:** PySpark internals, Catalyst optimizer, Photon
- **Design:** Lakehouse patterns, Unity Catalog, Delta Lake internals
- **AI:** Mosaic AI, Model Serving, Vector Search

### AI Startups (Anthropic, OpenAI, Perplexity, etc.)
- **Coding:** Build RAG/Agent from scratch in 45 min
- **Design:** LLM serving infrastructure, Evaluation pipelines
- **Deep Dive:** Transformer attention, KV cache, Speculative decoding
- **Production:** Guardrails, Cost optimization, A/B testing

---

## 📋 Weekly DSA Checklist (Add to Quick_Reference_Checklist.md)

### Daily (30 min)
- [ ] **1 LeetCode Algorithm** (Python): Two pointers, Sliding window, Binary search, Heap, etc.
- [ ] **1 SQL Problem**: StrataScratch / DataLemur / LeetCode Database (rotate topics)
- [ ] **1 AI Coding Pattern** (2-3x/week): Token counter, Rate limiter, Semantic cache, Agent loop
- [ ] 1 Anki review (SQL patterns, Algorithm templates, Vector search params)
- [ ] Read 1 tech blog on distributed systems / LLM serving / Vector search

### Weekly (Sunday - 30 min)
- [ ] Timed mock: 1 SQL Hard (StrataScratch) + 1 Python DE (LeetCode) + 1 AI Coding (90 min total)
- [ ] Update Anki with new patterns from mock
- [ ] Review 1 system design coding component
- [ ] Push practice code to GitHub (private repo)

### Interview Week
- [ ] Morning: 1 timed coding problem (rotate: Mon-SQL, Tue-Python Algo, Wed-AI Coding, Thu-SQL, Fri-Python Algo, Sat-AI)
- [ ] Evening: STAR story rehearsal (10 min each)
- [ ] Night before: Cheat sheet review (this document + Key Numbers)

---

## 🔑 Must-Memorize Code Templates (Copy-Paste Ready)

### 1. Async Rate Limiter (Token Bucket)
```python
import asyncio
import time
from collections import deque

class TokenBucketRateLimiter:
    def __init__(self, rate: int, burst: int):
        self.rate = rate      # tokens per second
        self.burst = burst    # max bucket size
        self.tokens = burst
        self.last_update = time.monotonic()
        self._lock = asyncio.Lock()
    
    async def acquire(self, tokens: int = 1):
        async with self._lock:
            now = time.monotonic()
            self.tokens = min(self.burst, self.tokens + (now - self.last_update) * self.rate)
            self.last_update = now
            
            if self.tokens >= tokens:
                self.tokens -= tokens
                return
            
            # Wait for tokens
            wait_time = (tokens - self.tokens) / self.rate
        await asyncio.sleep(wait_time)
        async with self._lock:
            self.tokens -= tokens
```

### 2. Semantic Cache with LRU + Vector Fallback
```python
from cachetools import LRUCache
import numpy as np
from typing import Optional

class SemanticCache:
    def __init__(self, maxsize: int = 1000, threshold: float = 0.85):
        self.exact_cache = LRUCache(maxsize=maxsize)
        self.vector_cache = {}  # key -> (embedding, value)
        self.threshold = threshold
    
    def get(self, key: str, embedding: np.ndarray) -> Optional[any]:
        # Exact match first (fastest)
        if key in self.exact_cache:
            return self.exact_cache[key]
        
        # Semantic similarity search
        best_score, best_val = 0, None
        for k, (emb, val) in self.vector_cache.items():
            score = np.dot(embedding, emb) / (np.linalg.norm(embedding) * np.linalg.norm(emb))
            if score > self.threshold and score > best_score:
                best_score, best_val = score, val
        
        return best_val
    
    def put(self, key: str, embedding: np.ndarray, value: any):
        self.exact_cache[key] = value
        self.vector_cache[key] = (embedding, value)
```

### 3. Streaming Top-K with Heap
```python
import heapq
from collections import Counter

class StreamingTopK:
    def __init__(self, k: int):
        self.k = k
        self.counts = Counter()
        self.heap = []  # min-heap of (count, item)
    
    def add(self, item: str):
        self.counts[item] += 1
        count = self.counts[item]
        
        # Check if in heap
        in_heap = any(item == h[1] for h in self.heap)
        if in_heap:
            # Rebuild heap (simple approach)
            self.heap = [(self.counts[i], i) for c, i in self.heap]
            heapq.heapify(self.heap)
        elif len(self.heap) < self.k:
            heapq.heappush(self.heap, (count, item))
        elif count > self.heap[0][0]:
            heapq.heapreplace(self.heap, (count, item))
    
    def top_k(self):
        return sorted(self.heap, reverse=True)
```

### 4. Async Batch Processor with Checkpointing
```python
import asyncio
import json
from typing import Callable, List, Any
from dataclasses import dataclass

@dataclass
class BatchResult:
    items: List[Any]
    results: List[Any]
    checkpoint: str

class AsyncBatchProcessor:
    def __init__(self, batch_size: int, max_concurrent: int, 
                 processor: Callable, checkpoint_fn: Callable):
        self.batch_size = batch_size
        self.semaphore = asyncio.Semaphore(max_concurrent)
        self.processor = processor
        self.checkpoint_fn = checkpoint_fn
        self.pending = []
    
    async def process_batch(self, batch: List[Any]) -> List[Any]:
        async with self.semaphore:
            return await self.processor(batch)
    
    async def add(self, item: Any) -> List[BatchResult]:
        self.pending.append(item)
        results = []
        
        if len(self.pending) >= self.batch_size:
            batch = self.pending[:self.batch_size]
            self.pending = self.pending[self.batch_size:]
            batch_result = await self.process_batch(batch)
            checkpoint = self.checkpoint_fn(batch)
            results.append(BatchResult(batch, batch_result, checkpoint))
        
        return results
    
    async def flush(self) -> List[BatchResult]:
        results = []
        while self.pending:
            batch = self.pending[:self.batch_size]
            self.pending = self.pending[self.batch_size:]
            batch_result = await self.process_batch(batch)
            checkpoint = self.checkpoint_fn(batch)
            results.append(BatchResult(batch, batch_result, checkpoint))
        return results
```

---

## 📚 Resources (Curated for Dec 2026)

### Practice Platforms (Priority Order)
1. **StrataScratch** - Real company SQL questions (Microsoft, Amazon, Meta)
2. **DataLemur** - 200+ SQL questions with video solutions
3. **LeetCode** - Tag: "Database", "Concurrency", "Design", "Sliding Window"
4. **HelloInterview** - System design + coding combined
5. **Pramp / Interviewing.io** - Mock interviews with peers

### Essential Reads
- **Designing Data-Intensive Applications** (Ch 3, 6, 7, 9, 11) - Distributed systems
- **Spark: The Definitive Guide** (Ch 4, 8, 13) - Join optimization, Tungsten, Catalyst
- **LangChain/LangGraph Source Code** - Agent patterns, streaming, checkpointing
- **Weaviate/Pinecone Blogs** - Vector search tuning, hybrid search
- **Databricks/Snowflake Engineering Blogs** - Query optimization, storage formats

### Anki Decks (Create or Import)
- SQL Window Functions patterns
- Python Async/Decorator patterns
- Distributed Systems concepts
- Vector Search parameters
- LLM Serving metrics

---

## 🎯 Interview Day Cheat Sheet (Last Minute Review)

### SQL Patterns (30 sec each)
| Pattern | Template |
|---------|----------|
| Sessionization | `SUM(CASE WHEN lag > 30min THEN 1 ELSE 0 END) OVER (PARTITION BY user ORDER BY ts) as session_id` |
| Gap Fill | `generate_series + LEFT JOIN + LAST_VALUE IGNORE NULLS` |
| Top-N per Group | `ROW_NUMBER() OVER (PARTITION BY grp ORDER BY metric DESC) = 1` |
| Running Total | `SUM(val) OVER (PARTITION BY grp ORDER BY ts ROWS UNBOUNDED PRECEDING)` |
| Percentile | `PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY val) OVER (PARTITION BY grp)` |

### Python One-Liners
```python
# Flatten nested dict/list
flat = {f"{k}.{sk}": sv for k, v in nested.items() for sk, sv in v.items()}

# Chunk iterable
chunks = [iterable[i:i+n] for i in range(0, len(iterable), n)]

# Async gather with semaphore
results = await asyncio.gather(*[sem_task(coro) for coro in coros])

# Retry decorator
@retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
async def call_llm(prompt): ...
```

### Key Numbers to Memorize
| Metric | Value | Context |
|--------|-------|---------|
| AOAI Batch API savings | 50% | vs synchronous |
| Semantic cache hit rate | 70-90% | Production target |
| HNSW efSearch | 50-200 | Recall vs latency tradeoff |
| LoRA rank (r) | 16-64 | Typical for 7B-70B |
| QLoRA quantization | 4-bit | NF4 recommended |
| RAGAS Faithfulness target | >0.9 | Production threshold |
| RAGAS Answer Relevancy | >0.85 | Production threshold |
| Spark broadcast threshold | 10MB (default) | `spark.sql.autoBroadcastJoinThreshold` |
| Delta Lake file size target | 128MB-1GB | Post-optimize |

---

## 🔄 Integration with Main Study Plan

### Add to Master_Index.md Weekly Focus:
```markdown
### Week 1-2: + DSA
- SQL: Window functions, Recursive CTEs
- Python: Generators, Async patterns

### Week 3-4: + DSA  
- Core DS: Heap, Trie, LRU Cache
- Distributed: Partitioning, Join algorithms

### Week 5-6: + DSA
- AI Structures: Token counter, Semantic cache, Rate limiter
- Build: RAG in 30 min, Agent in 45 min

### Week 7: + DSA
- System Design Coding: LLM Platform, Multi-Agent
- Mock Interviews (3)
```

### Add to Quick_Reference_Checklist.md:
```markdown
### DSA Daily (30 min)
- [ ] 1 LeetCode (SQL/Python/AI rotation)
- [ ] Anki review
- [ ] 1 Tech blog

### DSA Weekly (Sunday)
- [ ] Timed Mock (90 min): SQL Hard + Python + AI Coding
- [ ] System Design Coding practice (1)
- [ ] Push to GitHub
```

---

## 💡 Pro Tips for Product Company Interviews

1. **Think Out Loud** - They evaluate process, not just answer
2. **Ask Clarifying Questions** - Scale? Latency? Consistency? Cost?
3. **Start Simple, Then Optimize** - Naive → Better → Production-ready
4. **Discuss Trade-offs** - "I'd use X because Y, but if Z changes I'd switch to..."
5. **Know Your Resume Projects** - Every line is fair game for deep dive
6. **Bring Your Own Context** - "At my current role we solved this by..."
7. **Code Cleanly** - Type hints, docstrings, error handling = senior signal
8. **Test Your Code** - Walk through edge cases explicitly

---

*DSA Prep Plan v1.0 | Dec 2026 | Integrate with Azure+AI Study Plan | Update weekly based on mock performance*