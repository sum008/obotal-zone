---
type: study-topic
area: Generative AI
topic: How Q, K, and V Weights Are Trained
tags:
  - genai
  - transformers
  - attention
  - backpropagation
---

# How Q, K, and V Weights Are Trained

> Q, K, and V are not hand-coded semantic functions. They are learned linear projections whose roles emerge because of how they participate in attention and how the final prediction loss sends gradients backward through them.

## 1. What is actually learned?

For one attention head:

$$
Q = XW_Q,\qquad K = XW_K,\qquad V = XW_V
$$

- \(X\) contains the input token representations for the sequence.
- \(W_Q\), \(W_K\), and \(W_V\) are trainable matrices.
- The matrices usually start from random initialization.
- Training updates them using gradients from the model's overall objective.

They are ordinary neural-network parameters. They are not separately trained with labels such as “this is a query” or “this is a value.”

## 2. Why three projections instead of one?

Attention performs two conceptually different jobs:

1. Decide **where to read from**.
2. Decide **what information to bring back**.

Queries and keys produce compatibility scores:

$$
S = \frac{QK^\top}{\sqrt{d_k}}
$$

Values contain the information that is mixed according to those scores:

$$
A = \operatorname{softmax}(S + M), \qquad O = AV
$$

This separation allows the model to learn one representation for matching and another for the content being transferred.

A useful analogy:

- Query: the search request.
- Key: the searchable label or index.
- Value: the payload returned when a match is selected.

The analogy is imperfect, but it captures the separation between routing and content.

## 3. How does the prediction loss reach these matrices?

For a causal language model, the model predicts the next token and is trained using cross-entropy:

$$
\mathcal{L} = -\sum_t \log p_\theta(x_t \mid x_{<t})
$$

The attention output affects later hidden states and ultimately the next-token probabilities. If the prediction is wrong, the loss gradient travels backward through the entire computation graph.

```mermaid
flowchart TD
    A["Input embeddings X"] --> B["Q = X WQ"]
    A --> C["K = X WK"]
    A --> D["V = X WV"]
    B --> E["QKᵀ / √dk"]
    C --> E
    E --> F["Softmax + mask"]
    F --> G["Weighted sum of V"]
    D --> G
    G --> H["Output projection and later layers"]
    H --> I["Next-token prediction"]
    I --> J["Cross-entropy loss"]
    J -. "backpropagation" .-> B
    J -. "backpropagation" .-> C
    J -. "backpropagation" .-> D
```

The diagram shows the forward computation from top to bottom and the conceptual backward learning signal from the loss back into the projection branches.

## 4. Why do the three matrices receive different learning signals?

### Query weights \(W_Q\)

Changing \(W_Q\) changes the query vectors. That changes the dot products between queries and keys, which can change the attention distribution. The gradient tells the model how changing the way a position asks for information would affect the final prediction.

### Key weights \(W_K\)

Changing \(W_K\) changes the key vectors. That also changes the query-key compatibility scores. The gradient tells the model how each position should be represented for other positions to match against it.

### Value weights \(W_V\)

Changing \(W_V\) changes the payload vectors. It does not directly change the query-key scores, but it changes what gets mixed into the output after the attention weights have been calculated.

In short:

| Matrix | Directly changes | Learning pressure |
|---|---|---|
| \(W_Q\) | Queries | How a position searches for useful context |
| \(W_K\) | Keys | How a position can be matched by other positions |
| \(W_V\) | Values | What information a position contributes when selected |

## 5. A tiny conceptual example

Consider:

> “The animal was tired, so it went to sleep.”

To predict the next token after `it went to`, the model may benefit from information about `animal`. During training, attention parameters are adjusted when routing useful information from earlier positions helps prediction.

Across many examples:
- Queries learn patterns useful for asking for context.
- Keys learn patterns useful for being selected by those queries.
- Values learn what information should be transmitted.
- The output and later layers learn how to use the combined information.

No single sentence teaches a universal “pronoun head.” The behavior is distributed and emerges from repeated optimization.

## 6. Why does a head have a smaller dimension?

Suppose the model width is 768 and it uses 12 heads:

$$
d_{\text{head}} = \frac{768}{12} = 64
$$

Each head performs attention in its own 64-dimensional projected space. The heads run in parallel, their outputs are concatenated, and an output projection combines them back into the model width.

The 64 dimensions are not manually selected semantic features. The learned projections determine which combinations of input dimensions are useful for that head.

## 7. A subtle but important correction

It is tempting to say:
- Q learns questions,
- K learns labels,
- V learns meaning.

Treat those as intuition, not literal human-readable definitions. The matrices are numerical transformations. Their functional roles come from their position in the attention equations, and individual dimensions rarely map neatly to a named concept.

Also, a head is not guaranteed to specialize into one clean role. Head specialization can occur, but it is an empirical behavior, not a hard-coded contract.

## Related notes

- [[query-key-value-vectors-explained]]
- [[multi-head-attention-explained]]
- [[how-transformers-learn-context]]
- [[transformer-layers-and-attention-heads]]

## Interactive source material

The supplied Q/K/V training demonstrations are preserved in the original-source attachments:
- [[qkv_training_deep_dive.html]]
- [[qkv_training_mechanics.html]]
- [[claud_explanations.zip]] (contains four additional interactive demonstrations)
