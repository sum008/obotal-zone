---
type: study-topic
area: Generative AI
topic: How Transformers Learn Context
tags:
  - genai
  - transformers
  - embeddings
  - contextual-representations
---

# How Transformers Learn Context

> The central distinction: an embedding lookup gives a token a starting representation; Transformer layers use the surrounding tokens to compute a context-dependent representation.

## 1. Three objects that are easy to confuse

| Object | What it is | Does it depend on the sentence? |
|---|---|---|
| Token ID | Integer index assigned by the tokenizer | No |
| Token embedding | Learned vector looked up for that token ID | No, for a fixed model and token |
| Contextual hidden state | Vector produced after processing surrounding tokens | Yes |

For a token such as `bank`, the embedding table returns the same initial vector each time. But the hidden state after attention can differ:

- “She deposited money at the bank.”
- “They sat beside the river bank.”

The word's initial lookup is the same. The surrounding tokens alter the information gathered through attention, so the resulting contextual representation differs.

## 2. The forward path

```mermaid
flowchart TD
    A["Input text"] --> B["Tokenizer"]
    B --> C["Token IDs"]
    C --> D["Embedding lookup"]
    D --> E["Add positional information"]
    E --> F["Q, K, V projections"]
    F --> G["Self-attention"]
    G --> H["Feed-forward network"]
    H --> I["Next Transformer block"]
    I --> J["Contextual hidden states"]
```

The embedding table does not magically know the sentence at lookup time. Context enters through the computation performed by attention and the other Transformer sublayers.

## 3. Self-attention is content routing

For an input matrix \(X\), a head creates three learned projections:

$$
Q = XW_Q,\qquad K = XW_K,\qquad V = XW_V
$$

Then it calculates:

$$
A = \operatorname{softmax}\left(\frac{QK^\top}{\sqrt{d_k}} + M\right)
$$

$$
O = AV
$$

- **Query (Q):** what this position is looking for.
- **Key (K):** what each position makes available for matching.
- **Value (V):** the information each position contributes if attended to.
- **A:** attention weights, describing how strongly each query position reads from each key position.
- **M:** an optional mask, such as the causal mask that prevents a decoder position from reading future tokens.

The output at a position is a weighted mixture of value vectors. It is therefore informed by other positions, not just its original embedding.

## 4. Example: resolving the meaning of “bank”

Imagine the token `bank` appears in two contexts.

| Context | Helpful neighboring clues |
|---|---|
| “deposited money at the bank” | deposited, money |
| “fished near the river bank” | fished, river |

The `bank` token starts with the same embedding lookup in both sentences. But its query can assign different attention weights to the surrounding keys. The weighted values then carry different contextual information into the `bank` position.

This is not a dictionary lookup that selects a prewritten definition. It is a learned computation over the tokens present in this particular sequence.

## 5. How does training teach this behavior?

A causal language model is trained to predict the next token from previous tokens. A simplified objective is:

$$
\mathcal{L}(\theta) =
-\sum_{t=1}^{T}\log p_\theta(x_t \mid x_{<t})
$$

The training text supplies the target: the actual next token in the sequence. The model predicts a probability distribution, compares it with the observed next token through cross-entropy loss, and uses backpropagation to compute parameter gradients.

The gradients flow through:
- token embedding parameters,
- positional representations,
- \(W_Q\), \(W_K\), and \(W_V\),
- output projections,
- feed-forward layers,
- and the remaining model parameters.

There is no separate manually written rule saying “make the representation of bank depend on river.” The model is optimized to predict text, and contextual processing becomes useful because the surrounding words help predict what comes next.

## 6. Static versus contextual: a concrete contrast

```text
Embedding lookup:
    bank -> same initial vector each time

Context A:
    bank + deposited + money
        -> attention mixes in financial context
        -> contextual state A

Context B:
    bank + river + fished
        -> attention mixes in river context
        -> contextual state B
```

The two contextual states are not guaranteed to be two clean dictionary senses. They are learned numerical representations shaped by all layers and the training objective.

## 7. Important nuance

- Attention weights are not a complete explanation of a model's reasoning.
- A single head is not guaranteed to represent one human-readable linguistic concept.
- Contextual representations are distributed across dimensions and layers.
- The same token can have different hidden states in different contexts, even though its initial embedding lookup is unchanged.

## Related notes

- [[word-embedding-intuition]]
- [[cbow-intuition-for-embeddings]]
- [[query-key-value-vectors-explained]]
- [[multi-head-attention-explained]]
- [[transformer-layers-and-attention-heads]]
- [[embeddings-inside-multi-head-attention]]

## Interactive source material

The supplied interactive demonstrations are preserved in `Attachments/User Supplied Additions - Original Sources/Learnings/GenAI/`, including [[transformer_context_training.html]].
