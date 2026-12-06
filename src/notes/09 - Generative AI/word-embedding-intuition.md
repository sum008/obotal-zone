---
title: "Word Embeddings — From Token IDs to Meaningful Vectors"
aliases: ["Word Embeddings", "Embedding Intuition"]
tags: [generative-ai, nlp, embeddings, transformers]
---

# Word Embeddings — From Token IDs to Meaningful Vectors

## 1. The problem: computers need numbers, but token IDs do not contain meaning

A tokenizer converts text into tokens and then maps each token to an integer ID.

Example (illustrative IDs):

| Token | Token ID |
|---|---:|
| king | 104 |
| queen | 287 |
| banana | 913 |

These IDs are dictionary addresses. The fact that `king` has ID 104 and `queen` has ID 287 does **not** mean they are semantically close. If IDs were the only representation, the model would see arbitrary labels.

An embedding layer converts each token ID into a learned vector:

| Token | Token ID | Illustrative embedding vector |
|---|---:|---|
| `king` | 104 | `[0.21, -0.14, 0.83, ...]` |
| `queen` | 287 | `[0.19, -0.11, 0.79, ...]` |
| `banana` | 913 | `[-0.62, 0.48, 0.07, ...]` |

The numbers above are illustrative, not actual trained embeddings.

## 2. What is an embedding?

An embedding is a dense, learned numerical representation of an entity such as a word or token. A vector might have 128, 300, 768, or another number of dimensions depending on the model.

A useful intuition is a map:

- Each word is represented by a point in a high-dimensional space.
- Training shapes the geometry of this space.
- Words used in similar contexts often acquire related representations.
- The dimensions are latent features learned by optimization; they are not usually human-readable labels such as “royalty” or “food”.

A two-dimensional sketch can help, but real embeddings live in many dimensions:

```mermaid
flowchart TD
    subgraph Related["Similar contextual usage"]
        K["king"] --- Q["queen"]
    end
    B["banana"] 
    K -. "different context patterns" .- B
    Q -. "different context patterns" .- B
```

The drawing is only a metaphor. Similarity in a real embedding space is measured mathematically, often using cosine similarity.

$$
\operatorname{cosine}(a,b)=\frac{a\cdot b}{\|a\|\|b\|}
$$

A value closer to 1 indicates vectors point in similar directions. Similarity is not the same as identity, and it does not guarantee that two words are interchangeable.

## 3. Where does the geometry come from?

The model is not given a dictionary saying “king is similar to queen”. It learns parameters by repeatedly solving a prediction task.

A simplified training loop:

```mermaid
flowchart TD
    A["Text corpus"] --> B["Tokenize into token IDs"]
    B --> C["Look up embedding vectors"]
    C --> D["Use context to make a prediction"]
    D --> E["Compare prediction with target"]
    E --> F["Calculate loss"]
    F --> G["Backpropagation + optimizer update"]
    G --> C
```

At initialization, embedding values are generally random or otherwise initialized. They become useful through training.

The model makes predictions. If the prediction is wrong, the loss produces gradients. Backpropagation updates the embedding parameters and the other model parameters so future predictions become better.

Across many examples, recurring contextual relationships shape the vector space.

## 4. The distributional intuition

A famous way to express the idea is:

> You shall know a word by the company it keeps.

Consider:

- The king is strong.
- The queen is strong.
- The king is wise.
- The queen is wise.

`king` and `queen` appear in similar linguistic environments. Training objectives therefore tend to give them related representations.

Now compare:

- Eat a banana.
- Peel a banana.
- The banana is yellow.

`banana` appears in a different set of contexts. Its learned representation is shaped by different prediction requirements.

This does **not** mean every pair of words with similar meanings always becomes close, or that vectors contain a perfect human definition. The geometry captures statistical regularities useful for the training objective.

## 5. Static versus contextual embeddings

A static embedding assigns one learned vector to a token type. A contextual model creates a representation for each token occurrence based on its surrounding context.

| Property | Static embedding | Contextual representation |
|---|---|---|
| Vector per word | One shared vector per vocabulary item | Depends on the occurrence/context |
| Ambiguity | Multiple senses are mixed in one vector | Context can distinguish senses |
| Example | One vector for `bank` | Different vectors in “river bank” and “bank account” |
| Common examples | Word2Vec, GloVe | Transformer hidden states such as BERT/GPT representations |

The same word can mean different things:

- “I deposited money in the bank.”
- “We sat on the river bank.”

A static embedding has one base representation for `bank`, so it blends usage patterns. A contextual transformer representation can shift toward the financial meaning in the first sentence and the river-side meaning in the second.

## 6. Important distinction: embedding table versus hidden representation

In a transformer:

1. Token IDs index an embedding matrix.
2. The resulting vectors are the initial token representations.
3. Positional information is incorporated.
4. Transformer blocks contextualize the vectors through attention and feed-forward layers.
5. The final hidden states are context-dependent representations.

```mermaid
flowchart LR
    A["Text"] --> B["Tokenizer"]
    B --> C["Token IDs"]
    C --> D["Embedding lookup"]
    D --> E["Add positional information"]
    E --> F["Transformer blocks"]
    F --> G["Contextual hidden states"]
```

The embedding lookup is the starting representation, not the complete understanding of the sentence.

## 7. Common misconceptions

- **“Token ID is the embedding.”** No. The ID is an index; the embedding is the vector retrieved from a learned matrix.
- **“Each dimension has a human-readable meaning.”** Usually not. Dimensions are learned jointly and are often distributed representations.
- **“Similar vectors mean synonyms.”** Not necessarily. Related words, opposites, and words used in similar contexts can all have related vectors.
- **“Embeddings understand meaning exactly like humans.”** They encode statistical and task-useful structure, not human consciousness or grounded understanding.
- **“A transformer uses only the embedding lookup.”** No. Attention and subsequent layers transform the initial vectors into context-sensitive representations.

## 8. How embeddings connect to attention

The embedding vector is the input to the self-attention mechanism. A learned layer projects it into three different roles:

- Query (Q): what this token is looking for.
- Key (K): what this token offers for matching.
- Value (V): what information this token contributes if selected.

See [[query-key-value-vectors-explained]] and [[embeddings-inside-multi-head-attention]].

## Key takeaway

Token IDs identify tokens. Embeddings give those tokens learned vector representations. Training shapes the geometry because representations that help the model predict language are reinforced. Transformer layers then contextualize those initial representations.
