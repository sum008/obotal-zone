---
title: "CBOW — How Context Predicts a Word and Shapes Embeddings"
aliases: ["Continuous Bag of Words", "CBOW Intuition"]
tags: [generative-ai, nlp, word2vec, embeddings]
---

# CBOW — How Context Predicts a Word and Shapes Embeddings

## 1. What CBOW is trying to learn

CBOW (Continuous Bag of Words) is a Word2Vec training objective. It uses surrounding context words to predict a target word.

For a sentence:

> The king is strong

A simplified context window around `king` might use `The` and `is` as input and predict `king` as the target.

```mermaid
flowchart LR
    A["Context word: The"] --> C["Combine context vectors"]
    B["Context word: is"] --> C
    C --> D["Predict target: king"]
    D --> E["Compare with actual target"]
    E --> F["Loss and gradient update"]
```

The exact number of context words depends on the chosen window size. CBOW typically combines context representations (often by averaging or summing) before predicting the center word.

## 2. The part that is easy to understand — and the part that feels mysterious

The mechanics are straightforward:

1. Select a target word.
2. Take words around it as context.
3. Look up their embedding vectors.
4. Combine the context vectors.
5. Predict the target word.
6. Calculate prediction loss.
7. Backpropagate gradients to update model parameters.

The deeper question is: **why should this create semantic relationships?**

The answer is that words that appear in similar contexts repeatedly receive related learning signals.

## 3. A concrete king/queen example

Consider:

- The king is strong.
- The queen is strong.
- The king is wise.
- The queen is wise.

When `king` is the target, its context may include `The` and `is`. When `queen` is the target, a similar context appears.

| Context | Target |
|---|---|
| The, is | king |
| The, is | queen |
| is, strong | king (depending on window placement) |
| is, strong | queen (depending on window placement) |

The model must learn to assign probability to both `king` and `queen` in similar contexts. The word vectors and prediction parameters are adjusted so that these predictions become easier.

This is not a rule saying “make king and queen identical”. The optimizer finds parameter values that reduce the total loss across all training examples. Their representations become related because their contextual behavior overlaps.

## 4. Why banana becomes different

Now add:

- Eat a banana.
- Peel the banana.
- The banana is yellow.

The contexts around `banana` are different from those around `king` and `queen`. Across many examples, the training updates encode these different distributional patterns.

```mermaid
flowchart TD
    subgraph Similar["Words with overlapping contexts"]
        K["king"] --- Q["queen"]
    end
    B["banana"]
    K -. "different context distribution" .- B
    Q -. "different context distribution" .- B
```

Think of training as repeated small adjustments, not as a single force that directly pushes words together or apart. The result depends on the complete objective, context distribution, initialization, and optimization process.

## 5. The prediction objective

A simplified CBOW model:

1. Let the context tokens be \(w_{t-c}, \ldots, w_{t-1}, w_{t+1}, \ldots, w_{t+c}\).
2. Look up their input embeddings.
3. Combine them into a context vector \(h\).
4. Use an output layer to produce a probability distribution over vocabulary words.
5. Minimize negative log-likelihood of the true center word.

$$
h = \frac{1}{2c}\sum_{j \in \text{context}} v_{w_j}
$$

$$
P(w_t \mid \text{context}) = \operatorname{softmax}(W' h)
$$

$$
L = -\log P(w_t \mid \text{context})
$$

Here, \(v_{w_j}\) is an input embedding and \(W'\) represents output parameters. Real Word2Vec implementations often use negative sampling or hierarchical softmax rather than calculating a full softmax over a very large vocabulary.

## 6. Where the gradients go

Suppose the model sees a context and predicts `king`, but the target is `queen`.

The loss tells the model that the probability assigned to `queen` should increase relative to incorrect alternatives. Gradients update:

- The output parameters used to score candidate target words.
- The input embeddings for the context words.
- Depending on the exact training setup, the target/output embedding parameters too.

Across millions of examples, words that play similar predictive roles are shaped by overlapping gradient patterns.

**Important nuance:** it is too simplistic to say that CBOW directly pulls the `king` and `queen` vectors together every time they share a context. The learning objective updates the context and output parameters jointly. Similarity emerges from the aggregate optimization process.

## 7. CBOW versus Skip-gram

| Feature | CBOW | Skip-gram |
|---|---|---|
| Input | Surrounding context words | Center/target word |
| Prediction | Center word | Surrounding context words |
| Main question | “Given these neighbors, what word belongs here?” | “Given this word, what words tend to appear nearby?” |
| Typical behavior | Efficient, often strong for frequent words | Often useful for learning representations of less frequent words |
| Context treatment | Combines context words | Predicts multiple context positions |

```mermaid
flowchart TB
    subgraph CBOW
      A["left context"] --> C["combine"]
      B["right context"] --> C
      C --> D["predict center word"]
    end
    subgraph SG["Skip-gram"]
      E["center word"] --> F["predict left context"]
      E --> G["predict right context"]
    end
```

## 8. What CBOW does not solve

CBOW creates static word embeddings. Each vocabulary word has a learned vector shared across all occurrences.

For ambiguous words such as `bank`, the vector blends evidence from financial and geographic contexts. It does not produce a separate representation for each sentence.

Modern transformers address this by starting with token embeddings and repeatedly contextualizing them through self-attention. See [[word-embedding-intuition]] and [[embeddings-inside-multi-head-attention]].

## 9. Practical mental model

Imagine learning vocabulary by filling in missing words in thousands of sentences. You repeatedly see that certain words fit similar surroundings. To predict well, the model develops representations that preserve useful similarities and differences in those surroundings.

CBOW does not receive a human dictionary of meanings. It learns a geometry that helps it predict words from context.

## Key takeaway

CBOW teaches embeddings through context prediction. Words used in similar contexts tend to develop related representations because their training examples create overlapping optimization signals. Semantic structure emerges from the prediction task rather than being manually assigned.
