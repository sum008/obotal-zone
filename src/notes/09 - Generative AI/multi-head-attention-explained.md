---
title: "Multi-Head Attention Explained"
aliases: ["Multihead Attention", "MHA"]
tags: [generative-ai, transformers, attention]
---

# Multi-Head Attention Explained

## 1. Why use multiple attention heads?

A single attention operation computes relationships between tokens and combines information. But language contains many kinds of relationships:

- Subject ↔ verb
- Verb ↔ object
- Pronoun ↔ the noun it refers to
- Adjective ↔ noun
- Nearby phrase structure
- Long-distance dependencies
- Context that helps resolve ambiguity

One attention head has one set of learned projections. Multiple heads give the model several attention subspaces in which to compute relationships in parallel.

Imagine reading a sentence with several analytical lenses. One lens may focus on grammatical dependencies, another on entity references, and another on positional patterns. These are intuitions, not guaranteed fixed roles for specific heads.

## 2. Example: ambiguity

Sentence:

> The man saw the astronaut with the telescope.

The phrase “with the telescope” can attach to different parts of the sentence:

1. The man used a telescope to see the astronaut.
2. The astronaut had the telescope.

Different contextual relationships can help represent these interpretations. Multi-head attention allows multiple learned attention patterns to be computed in parallel, rather than forcing one attention pattern to carry every relationship.

## 3. The actual computation

Given input representations \(X\), each head has its own learned projection matrices:

$$
Q_i=XW_i^Q,\quad K_i=XW_i^K,\quad V_i=XW_i^V
$$

Each head independently computes scaled dot-product attention:

$$
\operatorname{head}_i =
\operatorname{softmax}\left(
\frac{Q_iK_i^\top}{\sqrt{d_k}}
\right)V_i
$$

The outputs are concatenated and projected:

$$
\operatorname{MultiHead}(X)=
\operatorname{Concat}(\operatorname{head}_1,\ldots,\operatorname{head}_h)W_O
$$

```mermaid
flowchart TD
    A["Input representations X"] --> B["Head 1: Q1, K1, V1"]
    A --> C["Head 2: Q2, K2, V2"]
    A --> D["Head h: Qh, Kh, Vh"]
    B --> E["Attention output 1"]
    C --> F["Attention output 2"]
    D --> G["Attention output h"]
    E --> H["Concatenate"]
    F --> H
    G --> H
    H --> I["Output projection WO"]
    I --> J["Combined representation"]
```

## 4. Does each head simply get a slice of the original embedding?

This is a common simplified explanation, but it can be misleading.

In the standard Transformer formulation, each head uses its own learned linear projections of the input. It is not generally correct to imagine that head 1 always receives the first fixed 64 input dimensions, head 2 the next 64, and so on.

For a common configuration with model dimension \(d_{\text{model}}=512\) and \(h=8\) heads, each head may use \(d_k=d_v=64\). The learned projections map the 512-dimensional input into per-head query, key, and value spaces. The head outputs are concatenated back to a 512-dimensional representation and passed through an output projection.

| Quantity | Example value |
|---|---:|
| Model dimension | 512 |
| Number of heads | 8 |
| Per-head key/query dimension | 64 |
| Concatenated head dimension | 8 × 64 = 512 |

These are illustrative common dimensions, not a universal requirement. Some architectures use different dimensions or grouped-query variants.

## 5. How does the model make heads different?

Each head has separate learned parameters. During training, the loss updates these parameters. The model can benefit when different heads capture complementary relationships.

However:

- Engineers do not normally assign one head to “grammar” and another to “meaning”.
- Some heads may specialize in recognizable patterns.
- Some heads may be redundant or difficult to interpret.
- Head roles can vary by layer, model, task, and input.

The “team of experts” analogy is useful for intuition, but it should not be mistaken for a fixed hand-designed division of labor.

## 6. Why concatenate and project?

Each head produces an output in its own learned subspace. Concatenation places those outputs side by side. The output projection \(W_O\) then mixes information across heads and maps it into the model's representation dimension.

Without the output projection, the model would have less flexibility to combine the independently computed head outputs.

## 7. Single-head versus multi-head

| Aspect | Single-head attention | Multi-head attention |
|---|---|---|
| Attention computations | One | Several in parallel |
| Learned projections | One Q/K/V set | Separate Q/K/V sets per head |
| Representation subspaces | One | Multiple |
| Output | One weighted value mixture | Concatenated and projected mixtures |
| Main advantage | Simpler, lower compute | Can represent diverse relationships in parallel |

Multi-head attention increases representational flexibility, but also introduces parameters and computation. More heads do not automatically mean better performance.

## 8. Where it sits inside a Transformer block

A Transformer block typically includes multi-head attention, a position-wise feed-forward network, residual connections, and normalization. Exact ordering differs across architectures.

```mermaid
flowchart TD
    A["Input hidden states"] --> B["Multi-head self-attention"]
    B --> C["Residual connection + normalization"]
    C --> D["Feed-forward network"]
    D --> E["Residual connection + normalization"]
    E --> F["Output hidden states"]
```

For decoder-only language models, causal masking prevents a token from attending to future positions during next-token prediction.

## 9. Common misconceptions

- Heads do not necessarily correspond to human-defined experts.
- Standard heads are learned projections, not fixed slices of input dimensions.
- Attention maps are not complete explanations of model reasoning.
- Multi-head attention is not the same as stacking layers: heads operate in parallel within a layer; layers operate sequentially.

## Key takeaway

Multi-head attention runs several learned attention operations in parallel. Each head can represent a different pattern of token interaction. Their outputs are concatenated and projected so later computations can use the combined information.

**Related:** [[query-key-value-vectors-explained]], [[transformer-layers-and-attention-heads]], [[embeddings-inside-multi-head-attention]]
