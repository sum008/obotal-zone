# Q, K, V in Transformers: Comprehensive Guide

> **Tags:** #transformers #attention-mechanism #llm-fundamentals #kv-cache
> **Related:** [[query-key-value-vectors-explained]], [[multi-head-attention-explained]], [[how-qkv-weights-are-trained]], [[embeddings-inside-multi-head-attention]]

---

## Table of Contents

1. [Core Intuition: The Library Analogy](#core-intuition-the-library-analogy)
2. [Concrete Token-Level Walkthrough](#concrete-token-level-walkthrough)
3. [Attention Computation: The Heart of It](#attention-computation-the-heart-of-it)
4. [Multi-Head Attention](#multi-head-attention)
5. [Visual: Complete Flow](#visual-complete-flow)
6. [KV Cache: The Speed Trick for Generation](#kv-cache-the-speed-trick-for-generation)
7. [Key Variants: MHA, MQA, GQA, Flash Attention](#key-variants-mha-mqa-gqa-flash-attention)
8. [Intuitive Mental Models](#intuitive-mental-models)
9. [Training vs Inference](#training-vs-inference)
10. [Where W_Q, W_K, W_V Come From: The Learning Mechanism](#where-w_q-w_k-w_v-come-from-the-learning-mechanism)
11. [K vs V: The Critical Distinction](#k-vs-v-the-critical-distinction)
12. [Why Separate K and V?](#why-separate-k-and-v)
13. [The Emergence: Statistical Regularities → Learned Projections](#the-emergence-statistical-regularities--learned-projections)
14. [Summary Cheat Sheet](#summary-cheat-sheet)

---

## Core Intuition: The Library Analogy

Imagine you're writing a research paper. You have:

| Concept | Symbol | In the Analogy |
|---------|--------|----------------|
| **Query** | **Q** | Your specific question: *"What did Einstein say about gravity?"* |
| **Key** | **K** | Book catalog entries: *"Einstein, 1915, General Relativity"* |
| **Value** | **V** | The actual text content of the matching books |

**The process:**
1. You take your **Query** and compare it against all **Keys**
2. Books with matching Keys get high **attention scores**
3. You retrieve the **Values** (content) from those high-scoring books
4. You combine them to form your answer

---

## Concrete Token-Level Walkthrough

Let's trace through: **"The cat sat on the mat"**

### Step 1: Input Embeddings

Each token becomes a vector (4-dimensional for simplicity):

| Token | Embedding Vector |
|-------|------------------|
| The | [0.1, 0.2, 0.3, 0.4] |
| cat | [0.5, 0.6, 0.7, 0.8] |
| sat | [0.9, 1.0, 1.1, 1.2] |
| on  | [1.3, 1.4, 1.5, 1.6] |
| the | [1.7, 1.8, 1.9, 2.0] |
| mat | [2.1, 2.2, 2.3, 2.4] |

### Step 2: Learn Three Projection Matrices

The model learns three weight matrices during training: **W_Q**, **W_K**, **W_V**

```
Q = Input × W_Q    (Query projection)
K = Input × W_K    (Key projection)  
V = Input × W_V    (Value projection)
```

### Step 3: Compute Q, K, V for Each Token

For **"sat"** (trying to understand what "sat" relates to):

```
Q_sat = [0.9, 1.0, 1.1, 1.2] × W_Q  =  [q1, q2, q3, q4]
K_sat = [0.9, 1.0, 1.1, 1.2] × W_K  =  [k1, k2, k3, k4]
V_sat = [0.9, 1.0, 1.1, 1.2] × W_V  =  [v1, v2, v3, v4]
```

---

## Attention Computation: The Heart of It

For token **"sat"**, compute attention against ALL tokens:

### Attention Scores = Q_sat · K_all^T (dot product)

| Target Token | K Vector | Dot Product (Q_sat · K) | Attention Weight (Softmax) |
|--------------|----------|------------------------|----------------------------|
| The | K_The | 0.8 | 0.15 |
| **cat** | **K_cat** | **2.3** | **0.55** ← Highest! |
| sat | K_sat | 1.1 | 0.10 |
| on | K_on | 0.6 | 0.08 |
| the | K_the | 0.7 | 0.07 |
| mat | K_mat | 0.4 | 0.05 |

**Why "cat" wins:** "sat" is a verb, "cat" is its subject. The learned W_Q and W_K matrices encode this grammatical relationship.

### Output for "sat" = Σ(attention_weight × V_token)

```
Output_sat = 0.15×V_The + 0.55×V_cat + 0.10×V_sat + 0.08×V_on + 0.07×V_the + 0.05×V_mat
```

This output now contains rich contextual info: "sat" knows it's something a "cat" does!

---

## Multi-Head Attention

Instead of one Q/K/V, we have **multiple heads** (typically 8–96), each learning different relationships:

| Head | Specializes In | Example |
|------|----------------|---------|
| Head 1 | Subject-verb agreement | "cat" → "sat" |
| Head 2 | Adjective-noun | "lazy" → "cat" |
| Head 3 | Preposition-object | "on" → "mat" |
| Head 4 | Long-range dependency | "The" (first) → "mat" (last) |
| ... | ... | ... |

Each head has its own W_Q, W_K, W_V. Outputs are concatenated and projected.

---

## Visual: Complete Flow

```
INPUT: "The cat sat on the mat"
         │
         ▼
    ┌─────────────────────────────────────┐
    │  Token Embeddings + Positional Enc. │
    └─────────────────────────────────────┘
         │
         ▼
    ┌─────────────────────────────────────┐
    │  LINEAR PROJECTIONS (learned)       │
    │  W_Q  W_K  W_V   ← 3 separate mats  │
    └─────────────────────────────────────┘
         │
    ┌────┴────┐
    ▼         ▼
   Q         K         V
   │         │         │
   │    Q·K^T (scores)  │
   │         │          │
   │    Softmax         │
   │         │          │
   │    Weights × V     │
   │         │          │
   └────┬────┘          │
        ▼               ▼
    ┌─────────────────────────────┐
    │  Attention Output (per head)│
    └─────────────────────────────┘
         │
         ▼
    Concat heads → Linear projection
         │
         ▼
    Add & Normalize → Feed Forward → Next Layer
```

---

## KV Cache: The Speed Trick for Generation

### The Problem

When generating text **token by token** (autoregressive):
- At step 1: compute attention for token 1
- At step 2: compute attention for tokens 1, 2
- At step 3: compute attention for tokens 1, 2, 3
- ...
- At step N: compute attention for tokens 1...N

**Without caching:** Recompute K, V for ALL previous tokens at every step → **O(N²)** complexity!

### The Solution: KV Cache

```
Step 1: Input = "The"
        Q₁, K₁, V₁ computed
        Cache: K₁, V₁ stored
        
Step 2: Input = "cat"  
        Q₂ computed fresh
        K₂, V₂ computed fresh
        Cache: [K₁, K₂], [V₁, V₂] stored
        
Step 3: Input = "sat"
        Q₃ computed fresh
        K₃, V₃ computed fresh
        Cache: [K₁, K₂, K₃], [V₁, V₂, V₃] stored
        Attention: Q₃ × [K₁, K₂, K₃]^T  ← Only NEW Q needed!
        
...
Step N: Only compute Q_N, K_N, V_N
        Attention: Q_N × [K₁...K_N]^T
```

### Why This Works

- **Keys and Values of past tokens NEVER CHANGE** (they only depend on past tokens)
- Only **Query** for the new token needs computation
- **Memory grows linearly** with sequence length
- **Compute per step is constant** (O(1) per token after first)

### KV Cache Memory Estimate

For LLaMA-7B (32 layers, 32 heads, head_dim=128, 4 bytes/param):
```
Per token per layer: 2 × 32 heads × 128 dim × 4 bytes = 32 KB
32 layers: ~1 MB per token
2048 context: ~2 GB just for KV cache!
```

This is why quantization (8-bit, 4-bit) and techniques like **MQA/GQA** (shared K/V across heads) matter.

---

## Key Variants: MHA, MQA, GQA, Flash Attention

| Variant | Description | Benefit |
|---------|-------------|---------|
| **MHA** (Multi-Head Attention) | Standard: each head has own Q,K,V | Maximum expressivity |
| **MQA** (Multi-Query Attention) | Multiple Q heads, **single shared K,V** | Drastically smaller KV cache |
| **GQA** (Grouped-Query Attention) | Groups of Q heads share K,V (e.g., 8 groups) | Balance of MHA/MQA |
| **Flash Attention** | IO-aware algorithm, fuses softmax+matmul | 2-4× speedup, less memory |
| **Sliding Window** | Only attend to recent N tokens | Fixed memory, linear scaling |
| **ALiBi / RoPE** | Position encoding baked into attention | Better extrapolation |

---

## Intuitive Mental Models

### Model 1: "Soft Dictionary Lookup"
- **K** = dictionary keys (what each token "offers")
- **Q** = your lookup query (what you "need")
- **V** = dictionary values (the actual info)
- Attention = fuzzy matching + weighted retrieval

### Model 2: "Communication Network"
- Each token is a person in a room
- **Q** = "What do I need to know?"
- **K** = "Here's what I know about myself"
- **V** = "Here's my actual knowledge"
- People shout their K; you listen to those whose K matches your Q

### Model 3: "Routing in a Mixture of Experts"
- Q/K similarity determines which "expert" (value vector) to route to
- Soft routing: multiple experts contribute proportionally

---

## Training vs Inference

| Aspect | Training | Inference (Generation) |
|--------|----------|------------------------|
| **Sequence** | Full sequence known | Token-by-token |
| **Attention** | Bidirectional (all-to-all) | Causal (past only) |
| **KV Cache** | Not used | **Critical optimization** |
| **Parallelism** | Full sequence parallel | Sequential (or speculative) |
| **Masking** | Optional (BERT) or causal (GPT) | Always causal |

---

## Where W_Q, W_K, W_V Come From: The Learning Mechanism

### The Short Answer

**W_Q, W_K, W_V are just weight matrices — learned parameters, exactly like the embedding matrix.**

They start as **random numbers** and become meaningful **only through backpropagation** during training on the next-token prediction task.

---

### 1. Initialization (Before Any Training)

```python
# Pseudocode - what actually happens
W_Q = torch.randn(d_model, d_head) * 0.02   # Random Gaussian noise
W_K = torch.randn(d_model, d_head) * 0.02   # Random Gaussian noise  
W_V = torch.randn(d_model, d_head) * 0.02   # Random Gaussian noise
```

**At this point: Q, K, V are meaningless garbage.** The model knows nothing.

---

### 2. Forward Pass (Training Step)

```
Input: "The cat sat on the"
Target: "mat"  ← Next token to predict
```

```
Embeddings → [Linear: W_Q] → Q
           → [Linear: W_K] → K  
           → [Linear: W_V] → V
                    ↓
           Attention(Q, K, V) → Context vectors
                    ↓
           FeedForward → LayerNorm → ... (many layers)
                    ↓
           Output projection → Logits over vocabulary
                    ↓
           Softmax → Probabilities
                    ↓
           CrossEntropyLoss(probabilities, target="mat")
```

---

### 3. Backward Pass (The Learning)

```
Loss = -log(P("mat" | "The cat sat on the"))

∂Loss/∂W_Q  ← Gradient flows HERE
∂Loss/∂W_K  ← And HERE
∂Loss/∂W_V  ← And HERE
```

**The gradients tell each matrix: "Change your values so that next time, 'mat' gets higher probability."**

---

### 4. Update (SGD/Adam)

```python
W_Q = W_Q - learning_rate * ∂Loss/∂W_Q
W_K = W_K - learning_rate * ∂Loss/∂W_K  
W_V = W_V - learning_rate * ∂Loss/∂W_V
```

---

### 5. Repeat × Trillions of Tokens

After seeing **billions of sequences**, the matrices **organize themselves** to make attention useful for prediction.

---

### What They Actually Learn (Not "Questions")

The "Query/Key/Value" names are **post-hoc interpretations** of what emerges. The matrices don't "know" they're queries. They just learn:

| Matrix | Learns to Extract/Transform |
|--------|----------------------------|
| **W_Q** | "What information do I need from other positions to predict the next token?" |
| **W_K** | "What information do I offer to other positions?" |
| **W_V** | "What actual content should I pass along if attended to?" |

---

### A Concrete Tiny Example: 2-Layer Training Trace

Let's simulate **one attention head** learning subject-verb agreement.

#### Setup
- Vocabulary: `{The, cat, cats, sat, sit, on, mat}`
- `d_model = 8`, `d_head = 4`
- Task: Predict next token

#### Step 0: Random Init
```
W_Q = [[ 0.01, -0.02,  0.03, ...],   # Random
       [-0.01,  0.04, -0.02, ...],
       ...]

W_K = [[-0.03,  0.01, -0.02, ...],   # Random
       [ 0.02, -0.01,  0.03, ...],
       ...]
```

#### Step 1: See "The cat sat" → Target "on"
- Embeddings for "cat" and "sat" are fixed (pretrained or joint)
- Attention computes random weights → random output
- Loss is high → Gradients push W_Q, W_K to make "cat" and "sat" attend to each other

#### Step 1000: Seen "cat sat", "cats sit", "dog runs", "dogs run" many times
```
W_Q has learned:  "Extract VERB features from current token"
W_K has learned:  "Expose SUBJECT features from other tokens"

Q_sat  ≈ [verb_features]     # "I'm a verb, I need a subject"
K_cat  ≈ [subject_features]  # "I'm a subject, singular"
Q_sat · K_cat  → HIGH score  # Match!
```

#### Step 100000: 
```
W_Q, W_K now encode grammatical agreement!
Q_sit  · K_cats  → HIGH
Q_sat  · K_cats  → LOW   (mismatch!)
```

**The model never "learns questions."** It learns **projections that make dot products correlate with prediction utility.**

---

### The Key Insight: Q/K/V Are Just **Projections**

```
Embedding (general meaning) 
        │
        ▼
┌───────────────────────┐
│  W_Q  W_K  W_V        │  ← Linear projections (rotations + scaling)
│  (learned matrices)   │
└───────────────────────┘
        │
        ▼
   Q, K, V (task-specific views)
```

**Analogy:** The embedding is a **photo of a person**. W_Q/W_K/W_V are **different camera lenses**:
- **W_Q lens** highlights "what this person needs"
- **W_K lens** highlights "what this person offers"  
- **W_V lens** highlights "what this person actually has"

The lenses are **crafted by gradient descent** to make the "matching" (Q·K) useful for next-token prediction.

---

### Proof: They're Just Linear Layers

```python
# In PyTorch, this IS the implementation:
class Attention(nn.Module):
    def __init__(self, d_model, n_heads):
        self.W_Q = nn.Linear(d_model, d_model, bias=False)  # Just a matrix!
        self.W_K = nn.Linear(d_model, d_model, bias=False)
        self.W_V = nn.Linear(d_model, d_model, bias=False)
        self.W_O = nn.Linear(d_model, d_model, bias=False)
    
    def forward(self, x):
        Q = self.W_Q(x)  # Matrix multiply: x @ W_Q.T
        K = self.W_K(x)
        V = self.W_V(x)
        # ... attention math ...
        return self.W_O(attn_output)
```

**No special "question" code. Just `nn.Linear`.**

---

### Why the Analogy Exists (And Why It's Useful)

| Perspective | What It Means |
|-------------|---------------|
| **Mechanistic** | Q, K, V = learned linear projections of embeddings |
| **Functional** | After training, Q·K behaves *as if* tokens ask "what do you have?" |
| **Interpretive** | We *describe* the emergent behavior as "query/key/value" |

The **names came from the paper authors** observing the *trained behavior*, not from the architecture design.

---

### What Determines What They Learn?

**Only the training objective + data.**

| Training Objective | What W_Q/W_K/W_V Learn |
|-------------------|------------------------|
| Next-token prediction (GPT) | Syntactic + semantic dependencies for continuation |
| Masked token prediction (BERT) | Bidirectional context understanding |
| Translation (Encoder-Decoder) | Cross-lingual alignment |
| Contrastive (CLIP) | Image-text matching features |

**Same architecture, different learned projections.**

---

### Visual: The Learning Dynamics

```
RANDOM INIT                          AFTER TRAINING
                                        
W_Q: ┌────┐     W_K: ┌────┐            W_Q: ┌────┐     W_K: ┌────┐
     │  ?  │          │  ?  │                 │verb│          │subj│
     │  ?  │          │  ?  │                 │feat│          │feat│
     └────┘          └────┘                 └────┘          └────┘
       │                │                      │                │
       ▼                ▼                      ▼                ▼
    Q_sat            K_cat                  Q_sat            K_cat
    [garbage]       [garbage]               [0.8, 0.1, ...]  [0.7, 0.2, ...]
       │                │                      │                │
       └───────┬────────┘                      └───────┬────────┘
               ▼                                           ▼
          Q·K ≈ 0.01                                 Q·K ≈ 0.58  ← HIGH!
          (no signal)                                (strong signal)
               │                                           │
               ▼                                           ▼
          Random output                              Correct prediction
          High loss                                  Low loss
```

---

## K vs V: The Critical Distinction

### In the Library Analogy (Recap)

| Component | Role | Learns to Encode |
|-----------|------|------------------|
| **K (Key)** | Catalog entry / Index card | *"What I **am** / What I **offer** for matching"* |
| **V (Value)** | Actual book content | *"What I **contain** / What gets **retrieved** if matched"* |

---

### Why They're Different: Mathematical Perspective

```
Attention Output = Σ (attention_weight_i × V_i)

attention_weight_i = Softmax(Q · K_i)
```

| Property | **K (Key)** | **V (Value)** |
|----------|-------------|---------------|
| **Used in** | Dot product with Q (scoring) | Weighted sum (output) |
| **Gradient signal** | "Make my score higher/lower for this Q" | "Make my content more useful when retrieved" |
| **Optimization pressure** | **Discriminative** — separate from others | **Reconstructive** — preserve useful info |
| **Dimensionality** | Often smaller (d_head) | Often same or larger |
| **In MQA/GQA** | **Shared** across heads | **Shared** across heads |

---

### Concrete Example: "The bank of the river"

#### Token: "bank" (ambiguous: financial vs river)

**What K learns to expose:**
```
K_bank ≈ [is_noun: 0.9, location_context: 0.8, financial_context: 0.3, ...]
```
*"I'm a noun, appears near 'river', offers location meaning"*

**What V learns to carry:**
```
V_bank ≈ [river_bank_meaning: 0.85, financial_bank_meaning: 0.15, morphology: "bank", ...]
```
*"Here's my actual semantic content — mostly 'river edge' in this context"*

#### When "river" attends to "bank":
```
Q_river · K_bank  → HIGH (location match)
→ Retrieves V_bank → Gets "river edge" meaning
```

#### When "money" attends to "bank":
```
Q_money · K_bank  → MEDIUM (financial_context=0.3)
→ Retrieves V_bank → Gets mixed meaning (context resolves)
```

---

### The Critical Difference: **K is for Matching, V is for Carrying**

```
         Q (from "river")
            │
            ▼
    ┌───────────────┐
    │  Q · K_bank   │  ← "How well does 'bank' match what I need?"
    │  = 0.82       │
    └───────┬───────┘
            │
            ▼
    ┌───────────────┐
    │  Weight × V   │  ← "Give me 'bank''s actual content"
    │  0.82 × V_bank│
    └───────────────┘
```

- **K** is optimized to produce **good dot products** with relevant Qs
- **V** is optimized to provide **useful content** when retrieved

---

### Why Not Just Use One Matrix? (K = V?)

If K = V, then:
```
Attention = Σ Softmax(Q·V) × V
```

**Problems:**
1. **Conflicting objectives**: V wants to be *retrievable* (good for dot products) AND *informative* (rich content) — these pull in different directions
2. **No separation of concerns**: Can't optimize "matching" separately from "content"
3. **Empirically worse**: All major architectures use separate K and V

---

## The Emergence: Statistical Regularities → Learned Projections

> *"All three just emerged because the text corpus that was fed during training has this recurring pattern where a word placement and its surrounding words defines its own placement and its surrounding word placement."*

**Yes — precisely.** This is the **distributional hypothesis** + **attention mechanism**. 

### The Statistical Regularity That Creates Q/K/V

```
Corpus Pattern:  "The cat sat on the mat"
                     │    │
                     ▼    ▼
            "cat" predicts "sat"    (subject→verb)
            "sat" predicts "on"     (verb→preposition)  
            "on" predicts "the"     (prep→determiner)
            "the" predicts "mat"    (det→noun)
```

**Training discovers:**
- **W_Q** extracts: *"What role am I playing right now?"* (verb needing subject)
- **W_K** exposes: *"What role do I play for others?"* (subject available)  
- **W_V** carries: *"What information do I provide when used?"* (cat-ness, sat-ness)

### The Emergence is **Not Designed** — It's **Discovered**

```
Random W_Q, W_K, W_V
        │
        ▼
Gradient Descent on Next-Token Loss
        │
        ▼
Matrices that make attention useful for prediction
        │
        ▼
We *observe* and *name* the pattern: "Query/Key/Value"
```

---

### Visual: The Pressure Each Matrix Feels

```
TRAINING OBJECTIVE: Predict next token accurately

                    ┌─────────────────────┐
                    │  CROSS-ENTROPY LOSS │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              ▼                ▼                ▼
         ┌─────────┐     ┌─────────┐      ┌─────────┐
         │  W_Q    │     │  W_K    │      │  W_V    │
         └────┬────┘     └────┬────┘      └────┬────┘
              │               │                │
              ▼               ▼                ▼
        "Make Q that    "Make K that    "Make V that
         finds useful   gets high score   carries the
         keys"          when matched"     right info"
              │               │                │
              └───────────────┼────────────────┘
                              ▼
                    ┌─────────────────┐
                    │  Q·K matches    │
                    │  V provides     │
                    │  → Low Loss     │
                    └─────────────────┘
```

---

## Summary Cheat Sheet

| Symbol | Name | Shape (per head) | Role |
|--------|------|------------------|------|
| **Q** | Query | [seq_len, head_dim] | "What am I looking for?" |
| **K** | Key | [seq_len, head_dim] | "What do I contain?" |
| **V** | Value | [seq_len, head_dim] | "My actual content" |
| **Attn** | Attention | [seq_len, seq_len] | How much each token attends to each |
| **Cache** | KV Cache | [layers, 2, seq_len, heads, head_dim] | Stored K,V for fast generation |

---

### K vs V Quick Reference

| Aspect | **Key (K)** | **Value (V)** |
|--------|-------------|---------------|
| **Question it answers** | "Should I attend to this token?" | "What do I get if I attend?" |
| **Optimization goal** | High dot product with relevant Qs | Useful content for downstream layers |
| **Analogy** | Dating profile / Resume keywords | The actual person / Full portfolio |
| **In attention math** | Inside Softmax (Q·K) | Outside Softmax (weight × V) |
| **Shared in MQA/GQA?** | Yes (to save cache) | Yes (to save cache) |

---

### Learning Origin Quick Reference

| Your Question | Answer |
|---------------|--------|
| Where do W_Q, W_K, W_V come from? | **Random initialization → Gradient descent on next-token loss** |
| How does it "learn questions"? | It **doesn't**. It learns projections where dot-products correlate with prediction utility |
| What's the basis of learning? | **Cross-entropy loss gradients** flowing back through the attention computation |
| Is Q literally a question? | **No** — it's a learned vector that *functions like* a query in the trained model |

---

## Practical Implications

### If you're **using** LLMs:
- **Context window** = max KV cache size
- **Long contexts** = more memory, slower prefill
- **Streaming output** = KV cache enables it

### If you're **fine-tuning**:
- LoRA often applied to Q, K, V, O projections
- KV cache unchanged (architecture same)

### If you're **deploying**:
- **Quantize KV cache** (FP16 → INT8/INT4) saves huge memory
- **PageAttention** (vLLM): Paged KV cache = less fragmentation
- **Speculative decoding**: Small model proposes, large verifies (shares KV)

---

## Related Notes in This Vault

- [[query-key-value-vectors-explained]] - Original Q/K/V explanation
- [[multi-head-attention-explained]] - Multi-head attention deep dive
- [[how-qkv-weights-are-trained]] - Training mechanics
- [[embeddings-inside-multi-head-attention]] - How embeddings feed into attention
- [[how-transformers-learn-context]] - Context learning in transformers
- [[transformer-layers-and-attention-heads]] - Layer/head architecture
- [[word-embedding-intuition]] - Embedding fundamentals
- [[cbow-intuition-for-embeddings]] - CBOW embedding intuition
- [[how-training-loss-shapes-embeddings]] - Loss shaping embeddings
- [[efficient-workflows-for-llm-tools]] - Practical LLM workflows

---

*Last updated: 2026-11-30*
*Consolidated from interactive explanations covering Q/K/V fundamentals, KV cache, learning dynamics, and K vs V distinction.*