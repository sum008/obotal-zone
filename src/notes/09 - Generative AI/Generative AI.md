# Generative AI

Back to [[Data Engineering Home]].

This section builds a connected mental model of how text becomes vectors, how attention moves information between token positions, and how Transformer blocks refine representations.

## Recommended learning path

1. [[word-embedding-intuition]] — token IDs versus learned vector representations.
2. [[cbow-intuition-for-embeddings]] — how context prediction creates useful static word vectors.
3. [[query-key-value-vectors-explained]] — the roles of Q, K, and V in attention.
4. [[multi-head-attention-explained]] — multiple learned attention patterns in parallel.
5. [[transformer-layers-and-attention-heads]] — parallel width versus sequential depth.
6. [[embeddings-inside-multi-head-attention]] — the complete path from tokens to contextual hidden states.
7. [[how-training-loss-shapes-embeddings]] — where the training target comes from, what loss measures, and how gradients update parameters.
8. [[how-transformers-learn-context]] — why the same token gets different contextual representations in different sentences.
9. [[how-qkv-weights-are-trained]] — how the next-token loss trains the Q, K, and V projection matrices.
10. [[efficient-workflows-for-llm-tools]] — practical context hygiene and token-efficient workflows, with provider-specific caveats.

## Existing topic notes

- [[093-gen-ai-word-embeddings]] — original word-embedding topic from the study workbook.
- [[043-parquet-data-storage-optimization]] — retained from the existing vault; this is a storage-format topic rather than a GenAI concept.

## New additions from the Learnings archive

- [[how-training-loss-shapes-embeddings]]
- [[how-transformers-learn-context]]
- [[how-qkv-weights-are-trained]]

The original interactive HTML demonstrations are preserved under `Attachments/User Supplied Additions - Original Sources/Learnings/GenAI/`.

## The conceptual chain

```mermaid
flowchart LR
    A["Text / tokens"] --> B["Token IDs"]
    B --> C["Embedding vectors"]
    C --> D["Positional information"]
    D --> E["Q, K, V projections"]
    E --> F["Multi-head attention"]
    F --> G["Stacked Transformer blocks"]
    G --> H["Contextual hidden states"]
```

## Core distinctions

- Token ID is an index; an embedding is a learned vector.
- Static word embeddings are not the same as contextual hidden states.
- Queries and keys determine attention weights; values carry information into the output.
- Heads operate in parallel; layers are stacked sequentially.
