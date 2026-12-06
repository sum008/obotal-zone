---
title: "Transformer Layers and Attention Heads — Breadth vs Depth"
aliases: ["Layers vs Heads", "Transformer Depth and Width"]
tags: [generative-ai, transformers, attention, architecture]
---

# Transformer Layers and Attention Heads — Breadth vs Depth

## 1. The essential distinction

A Transformer has two different architectural ideas:

- **Heads provide breadth:** several attention computations happen in parallel within an attention layer.
- **Layers provide depth:** the output of one Transformer block becomes the input to the next block.

| Concept | Attention heads | Transformer layers |
|---|---|---|
| Direction | Parallel | Sequential / stacked |
| Main role | Multiple learned interaction patterns | Repeatedly refine representations |
| Analogy | Several lenses examining the same scene | Several stages of processing |
| Architecture dimension | Width within attention | Depth of the network |

## 2. Heads: parallel views of the same input

Consider:

> The animal didn't cross the street because it was tired.

To interpret `it`, a model may need to connect it to `animal`, and also connect `tired` with the reason the animal did not cross.

Within one attention layer, multiple heads compute different learned attention patterns in parallel. They all receive representations from the same layer input, but use different learned projections.

```mermaid
flowchart TD
    A["Same layer input"] --> B["Head 1"]
    A --> C["Head 2"]
    A --> D["Head 3"]
    B --> E["Concatenate + output projection"]
    C --> E
    D --> E
```

It is useful to imagine different lenses, but do not assume a particular head always performs one named linguistic task.

## 3. Layers: sequential refinement

After attention outputs are combined, the Transformer block applies additional transformations, commonly including a feed-forward network, residual connections, and normalization.

The resulting hidden states are passed to the next block.

```mermaid
flowchart TD
    A["Token + positional representations"] --> B["Transformer block 1"]
    B --> C["Transformer block 2"]
    C --> D["Transformer block 3"]
    D --> E["..."]
    E --> F["Transformer block N"]
    F --> G["Contextual hidden states"]
```

Each block receives representations already transformed by previous blocks. The model can therefore build increasingly rich contextual features.

## 4. A useful intuition: breadth and depth

Suppose a sentence has a pronoun, an action, and an ambiguous phrase.

- Multiple heads in one layer can compute several kinds of relationships in parallel.
- Later layers receive the combined output and can transform those relationships further.
- The final representation reflects many rounds of learned computation.

This is not a strict pipeline where layer 1 always detects grammar, layer 2 always detects meaning, and layer 3 always resolves ambiguity. Actual learned behavior is distributed and architecture-dependent.

## 5. What happens inside a typical Transformer block?

A common pre-normalization block can be described conceptually as:

1. Normalize the input.
2. Compute multi-head self-attention.
3. Add a residual connection.
4. Normalize again.
5. Apply a feed-forward network independently at each token position.
6. Add another residual connection.

```mermaid
flowchart TD
    A["Input X"] --> B["Layer normalization"]
    B --> C["Multi-head self-attention"]
    C --> D["Add residual X"]
    D --> E["Layer normalization"]
    E --> F["Feed-forward network"]
    F --> G["Add residual"]
    G --> H["Output to next block"]
```

Exact block ordering differs across Transformer variants. Some use post-normalization; modern decoder-only models often use pre-normalization.

## 6. Attention versus feed-forward network

The attention sublayer mixes information across token positions. The feed-forward network transforms each position's representation using learned nonlinear layers.

| Sublayer | Main operation |
|---|---|
| Self-attention | Exchanges information across sequence positions |
| Feed-forward network (MLP) | Transforms each token's feature representation |
| Residual connection | Adds the sublayer input to its output |
| Normalization | Stabilizes representation scales during training |

## 7. Why both heads and layers are useful

- More heads can increase the number of parallel attention patterns.
- More layers allow repeated transformations and longer computational depth.
- Increasing either has costs in memory, compute, and sometimes optimization difficulty.
- Bigger is not automatically better; architecture and training quality matter.

## 8. A practical mental model

Think of heads as multiple cameras looking at the same scene from different learned angles. The cameras operate at the same stage. A stack of layers is like a sequence of processing stages: each stage receives the current representation, transforms it, and passes it forward.

## Key takeaway

**Heads are parallel; layers are sequential.** Multi-head attention increases the breadth of interactions computed within a block. Stacking Transformer blocks increases the depth of representation processing.

**Related:** [[multi-head-attention-explained]], [[query-key-value-vectors-explained]], [[embeddings-inside-multi-head-attention]]
