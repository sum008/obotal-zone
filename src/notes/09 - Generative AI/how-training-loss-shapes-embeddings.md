---
type: study-topic
area: Generative AI
topic: How Training Loss Shapes Embeddings
tags:
  - genai
  - embeddings
  - backpropagation
  - self-supervised-learning
---

# How Training Loss Shapes Embeddings

> The training corpus supplies the target. The loss measures prediction error. Backpropagation calculates how model parameters should change to reduce that error. Repeating this process shapes embeddings and all other trainable weights.

## 1. Where does the correct answer come from?

In next-token prediction, the model is shown a real sequence and asked to predict the next token.

Training text:

```text
The cat sat on the mat
```

One training example might use:

```text
Input:  The cat sat on the
Target: mat
```

The observed next token is the target. This is called **self-supervised learning** because the training signal is constructed from the data itself; a human does not need to label every next token.

## 2. How does the model measure its mistake?

The model produces a probability distribution over its vocabulary. Cross-entropy loss penalizes it when the correct token receives a low probability:

$$
L = -\log p_\theta(\text{correct token}\mid\text{context})
$$

For example:

| Token | Predicted probability |
|---|---:|
| mat | 0.70 |
| floor | 0.20 |
| table | 0.10 |

If the correct next token is `mat`, the loss is \(-\log(0.70)\). A higher probability for the correct token gives a lower loss.

## 3. What does a gradient mean?

A gradient answers:

> If I change this parameter slightly, in which direction will the loss increase or decrease, and how sensitive is it?

A gradient is not itself the update. A simple gradient-descent update is:

$$
\theta_{\text{new}} =
\theta_{\text{old}} - \eta \nabla_\theta L
$$

- \(\theta\): a trainable parameter, such as one embedding component.
- \(\nabla_\theta L\): derivative of loss with respect to that parameter.
- \(\eta\): learning rate.

The optimizer applies updates to enormous numbers of parameters, not just one word vector.

## 4. How do embeddings become useful?

At initialization, embedding vectors are generally unstructured. But an embedding is a trainable parameter: whenever a token participates in a training example, gradients can update its representation.

Across many contexts, the model is rewarded for representations that help it predict text. Words that occur in related contexts can develop useful geometric relationships because similar surrounding patterns create overlapping learning pressures.

This is a statistical effect, not a manually applied rule that directly pulls synonyms together.

## 5. CBOW versus a modern Transformer

Both learn from prediction, but they are not the same architecture.

| CBOW (Word2Vec) | Causal Transformer |
|---|---|
| Predicts a target word from surrounding context words | Predicts the next token from preceding tokens |
| Learns a relatively static word embedding table | Learns token embeddings plus many contextual transformation layers |
| Context is typically represented by a simple aggregation | Context is computed through attention and feed-forward layers |
| The learned word vector is usually the representation used downstream | Hidden states depend on the full input context |

For CBOW, the output objective teaches a static embedding table through context prediction. For a Transformer, the prediction loss trains the embedding table and the attention/MLP parameters jointly.

## 6. Why the “same context means similar vectors” intuition needs care

It is useful to say that words appearing in similar contexts often acquire related representations. But it is too strong to claim that every shared context directly pulls two word vectors together in a simple geometric force.

The actual update depends on:
- the full model architecture,
- the target token,
- the current predictions,
- output-layer parameters,
- other words and contexts in the batch,
- and the gradients propagated through the whole network.

The geometry is an emergent result of many optimization steps.

## Related notes

- [[word-embedding-intuition]]
- [[cbow-intuition-for-embeddings]]
- [[how-transformers-learn-context]]
- [[how-qkv-weights-are-trained]]

## Interactive source material

See the supplied demonstrations preserved under the original-source attachments:
- [[loss_gradient_embeddings.html]]
- [[embeddings_qkv_intuition.html]]
- [[context_capture_and_qkv_origin.html]]
