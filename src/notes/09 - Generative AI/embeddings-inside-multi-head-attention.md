---
title: "How Embeddings Become Contextual Through Multi-Head Attention"
aliases: ["Embedding to Attention", "Embeddings in Multi-Head Attention"]
tags: [generative-ai, embeddings, transformers, attention]
---

# How Embeddings Become Contextual Through Multi-Head Attention

This note connects the complete path from text to context-aware token representations. It combines the embedding intuition, Q/K/V projections, multi-head attention, and stacked Transformer layers.

## 1. The complete pipeline

```mermaid
flowchart TD
    A["Raw text"] --> B["Tokenizer"]
    B --> C["Token IDs"]
    C --> D["Embedding lookup"]
    D --> E["Add positional information"]
    E --> F["Transformer block"]
    F --> G["Contextual hidden states"]
    G --> H["Output head / next-token scores"]
```

The embedding lookup gives each token an initial vector. Attention allows token representations to exchange information. Stacked blocks repeatedly refine those representations.

## 2. Step 1 — Text becomes token IDs

The sentence:

> I deposited money in the bank.

is split into tokens. The exact token boundaries depend on the tokenizer. Each token maps to an integer ID.

IDs are labels, not meanings. The model needs a learned vector representation for each ID.

## 3. Step 2 — Embedding lookup

The embedding matrix can be thought of as a table with one row per vocabulary token and one column per embedding dimension.

If the vocabulary has \(V\) tokens and the embedding dimension is \(d_{\text{model}}\), the matrix has shape:

$$
E \in \mathbb{R}^{V \times d_{\text{model}}}
$$

A token ID selects one row. For a sequence of \(n\) tokens, the input representation matrix has shape:

$$
X \in \mathbb{R}^{n \times d_{\text{model}}}
$$

The vector dimensions are learned latent features, not manually labelled semantic categories.

## 4. Step 3 — Add position information

Self-attention by itself does not inherently know the original order of tokens. Transformer architectures therefore provide positional information, using learned positional embeddings, sinusoidal encodings, rotary position embeddings (RoPE), or another mechanism depending on the model.

The result is an input representation that carries both token identity and positional information.

## 5. Step 4 — Project each token into Q, K, and V

For input matrix \(X\):

$$
Q=XW_Q,\quad K=XW_K,\quad V=XW_V
$$

Each token now has:
- A query used to compare against keys.
- A key used to determine how relevant it is to other queries.
- A value that contributes content to the weighted output.

These are learned projections, not fixed meanings assigned by engineers.

## 6. Step 5 — Attention computes contextual mixtures

For one attention head:

$$
A = \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d_k}} + M\right)
$$

$$
Z=AV
$$

Here, \(M\) is an optional attention mask. In a causal decoder, it blocks future positions. In other settings, masks may prevent attention to padding or disallowed positions.

The matrix \(A\) contains attention weights. Each output token is a weighted combination of value vectors from positions it is allowed to attend to.

## 7. Step 6 — Multiple heads operate in parallel

Each head has its own learned Q/K/V projections. Heads compute attention in parallel, their outputs are concatenated, and an output projection combines them.

```mermaid
flowchart TD
    X["Input token vectors X"] --> H1["Head 1 attention"]
    X --> H2["Head 2 attention"]
    X --> H3["Head 3 attention"]
    X --> HN["Head h attention"]
    H1 --> C["Concatenate head outputs"]
    H2 --> C
    H3 --> C
    HN --> C
    C --> O["Output projection"]
    O --> R["Context-mixed token representations"]
```

The heads may learn complementary patterns, but individual head functions are not guaranteed to be simple or human-interpretable.

## 8. Step 7 — Transformer layers refine the representation

The attention result is processed with residual connections, normalization, and feed-forward layers. The resulting hidden states are passed through subsequent blocks.

```mermaid
flowchart TD
    A["Initial token embeddings + position"] --> B["Block 1: attention + MLP"]
    B --> C["Block 2: attention + MLP"]
    C --> D["Block 3: attention + MLP"]
    D --> E["..."]
    E --> F["Final contextual representations"]
```

## 9. Why context changes the representation: the word “bank”

Compare:

- “I deposited money in the bank.”
- “We sat beside the river bank.”

The initial token embedding for `bank` may be shared at the input. As the sentence passes through attention and feed-forward layers, the token can gather different surrounding information:

- In the first sentence, `deposited` and `money` provide financial context.
- In the second, `river` and `beside` provide geographic context.

The hidden representation for `bank` can therefore differ across the two sentences.

**Key distinction:** the model does not necessarily replace the original embedding table entry. It computes a context-dependent hidden state for each occurrence.

## 10. Why a model dimension such as 512?

A model dimension is the width of the token representation. A larger dimension provides more representational capacity but costs more memory and computation. The Transformer paper used a 512-dimensional model in its base configuration, but modern models use many other dimensions.

For example, with \(d_{\text{model}}=512\) and 8 heads, a common design uses 64 dimensions per head for queries and keys. This is an architectural choice, not a universal law.

## 11. Keep the concepts separate

| Concept | What it represents | When it appears |
|---|---|---|
| Token ID | Vocabulary index | Tokenization |
| Token embedding | Learned initial vector | Embedding lookup |
| Positional representation | Information about sequence position | Input preparation / positional mechanism |
| Query | What a token uses to seek matches | Attention projection |
| Key | What a token exposes for matching | Attention projection |
| Value | Information contributed to attention output | Attention projection |
| Attention output | Weighted combination of values | Self-attention |
| Contextual hidden state | Token representation after context processing | Transformer blocks |

## 12. Final mental model

- Embedding gives a token its initial learned representation.
- Position information tells the model where the token occurs.
- Q/K decide which other token representations are relevant.
- V carries the information that gets mixed.
- Multiple heads compute parallel interaction patterns.
- Layers repeatedly refine the token representations.
- The final hidden state is contextual: it depends on the surrounding sequence and the model's learned parameters.

**Related:** [[word-embedding-intuition]], [[cbow-intuition-for-embeddings]], [[query-key-value-vectors-explained]], [[multi-head-attention-explained]], [[transformer-layers-and-attention-heads]]
