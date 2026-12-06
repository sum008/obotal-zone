---
title: "Query, Key, and Value Vectors Explained"
aliases: ["Q K V", "QKV in Self-Attention"]
tags: [generative-ai, transformers, attention, qkv]
---

# Query, Key, and Value Vectors Explained

## 1. The purpose of Q, K, and V

Self-attention lets each token gather information from other tokens in the same sequence.

For each token, the attention layer creates three vectors:

- **Query (Q):** what information this token is looking for.
- **Key (K):** what matching signal this token makes available.
- **Value (V):** the information this token contributes if it receives attention.

A search analogy:

| Attention concept | Search-system analogy |
|---|---|
| Query | Search request |
| Key | Searchable description/index of a document |
| Value | Actual document content returned |
| Attention weight | Relevance score converted into a normalized weight |

The analogy is useful, but Q/K/V are learned numerical projections, not literal natural-language questions, labels, or database columns.

## 2. Start with token representations

Suppose the sentence is:

> I deposited money in the bank.

The tokenizer creates token IDs. The embedding layer converts IDs into vectors. Positional information is also incorporated so the model can represent order.

Let the input representation for token \(i\) be \(x_i\).

The attention layer applies three learned linear transformations:

$$
q_i = x_i W_Q,\qquad
k_i = x_i W_K,\qquad
v_i = x_i W_V
$$

The matrices \(W_Q\), \(W_K\), and \(W_V\) are learned during model training. They are part of the attention layer's parameters.

## 3. How a query finds relevant keys

For a particular token, its query is compared with the keys of tokens in the sequence. A common score is the dot product:

$$
s_{ij} = q_i \cdot k_j
$$

A larger score means token \(j\)'s key is a stronger match for token \(i\)'s query, before normalization.

The scores are scaled and passed through softmax:

$$
\alpha_{ij} =
\operatorname{softmax}_j\left(
\frac{q_i k_j^\top}{\sqrt{d_k}}
\right)
$$

The scale \(\sqrt{d_k}\) helps keep dot-product magnitudes manageable as key dimension grows.

## 4. Values carry the information

After computing attention weights, the layer combines the value vectors:

$$
z_i = \sum_j \alpha_{ij} v_j
$$

The query and key determine **where to look**. The value vectors provide **what information is mixed into the output**.

A small illustrative example:

| Token | Attention weight from `bank` | What it contributes |
|---|---:|---|
| deposited | 0.35 | Action / financial transaction context |
| money | 0.50 | Financial-domain evidence |
| river | 0.02 | Little relevant evidence in this sentence |
| bank | — | Current token representation |

These weights are illustrative only. Actual attention weights are learned from the model's input and parameters, and need not align with human-readable labels.

## 5. End-to-end attention calculation

For a sequence matrix \(X\):

$$
Q=XW_Q,\quad K=XW_K,\quad V=XW_V
$$

$$
\operatorname{Attention}(Q,K,V)=
\operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d_k}}\right)V
$$

```mermaid
flowchart TD
    A["Input token representations X"] --> B["Linear projection WQ"]
    A --> C["Linear projection WK"]
    A --> D["Linear projection WV"]
    B --> E["Queries Q"]
    C --> F["Keys K"]
    D --> G["Values V"]
    E --> H["Q × K transpose"]
    F --> H
    H --> I["Scale and softmax"]
    I --> J["Attention weights"]
    G --> K["Weighted sum of values"]
    J --> K
    K --> L["Context-aware output"]
```

## 6. Why not use the same vector for all three roles?

Matching and content retrieval are different jobs.

- The query/key space is optimized to decide which tokens should interact.
- The value space is optimized to carry useful information into the output.

Separate learned projections give the model flexibility to learn different representations for matching and information transfer.

## 7. How are WQ, WK, and WV learned?

They are not manually written rules such as “look for nouns” or “find the subject”. They are parameters trained end-to-end.

A simplified training loop:

```mermaid
flowchart TD
    A["Input sequence"] --> B["Forward pass through attention"]
    B --> C["Model prediction"]
    C --> D["Loss against target"]
    D --> E["Backpropagation"]
    E --> F["Update WQ, WK, WV and other parameters"]
    F --> B
```

The model's training objective updates the entire network. The Q/K/V matrices learn transformations that make attention useful for reducing the task loss.

## 8. Self-attention versus cross-attention

- **Self-attention:** Q, K, and V are derived from the same sequence representation. Tokens attend to tokens in that sequence.
- **Cross-attention:** queries come from one sequence or component, while keys and values come from another source. For example, a decoder can query encoder outputs.

## 9. Common misconceptions

- Q is not a manually written question.
- K is not a literal keyword.
- V is not a database record.
- Attention weights are not guaranteed explanations of human reasoning.
- Q/K/V are not fixed semantic categories. They are learned projections whose behavior depends on training and architecture.

## Key takeaway

Q asks, K matches, V contributes. Attention compares queries with keys to compute weights, then uses those weights to combine values. The three projection matrices are learned jointly with the rest of the model.

**Related:** [[word-embedding-intuition]], [[embeddings-inside-multi-head-attention]], [[multi-head-attention-explained]]
