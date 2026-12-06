---
type: study-note
area: Generative AI
topic: Efficient Workflows for LLM Tools
tags:
  - genai
  - llm-workflows
  - context-windows
  - token-efficiency
---

# Efficient Workflows for LLM Tools

> This note extracts the broadly useful workflow ideas from the supplied article about reducing usage-limit pressure. Provider-specific limits, caching, and pricing change frequently, so treat those claims as product-dependent rather than universal rules.

## 1. Understand what consumes context

Many LLM interfaces send some or all of the conversation context with each request. As a conversation grows, the model may need to process more input tokens, not just the newest message.

A simplified request budget is:

$$
\text{Total input} =
\text{system/context} +
\text{conversation history} +
\text{retrieved files} +
\text{new prompt}
$$

The exact implementation differs by product. Some systems summarize, truncate, cache, or selectively retrieve prior context.

## 2. Improve the workflow

| Practice | Why it helps | Caveat |
|---|---|---|
| Make the initial prompt precise | Reduces clarification loops and irrelevant output | A longer prompt is not automatically better |
| Edit and retry a prompt when the interface supports it | Avoids leaving an unhelpful branch in the active conversation | Product behavior varies |
| Batch closely related questions | Gives the model the full task context in one request | Do not combine unrelated tasks if that makes the request ambiguous |
| Start a fresh chat when the topic changes | Reduces irrelevant history and makes the task boundary clear | Carry over a concise summary when continuity matters |
| Reuse project knowledge or uploaded reference material | Avoids repeatedly explaining stable context | File caching and token billing vary by provider |
| Match the model to the task | Simpler tasks may not need the most capable model | Check quality and privacy requirements |
| Ask for structured output | Reduces rework when the desired format is known | Specify schema and validation rules |

## 3. Context hygiene

When moving a task to a fresh conversation, carry forward only:

- the goal and expected deliverable;
- decisions already made;
- important constraints;
- relevant source facts;
- open questions and next actions.

Avoid pasting an entire old conversation if a compact, accurate summary will do.

## 4. A practical prompt structure

```text
Goal:
What I need you to accomplish.

Context:
Only the background information required for this task.

Constraints:
Tools, formats, limits, assumptions, and things to avoid.

Expected output:
The exact structure or deliverable I want.

Validation:
How we will know the result is correct.
```

## 5. Be careful with usage-limit claims

The source article makes specific claims about message history, Projects, caching, model tiers, and off-peak usage. These behaviors can differ by provider, subscription, model, and date. Verify current product documentation before relying on a claim about:
- whether old messages are reprocessed;
- whether project files are cached or billed differently;
- whether usage limits reset at particular times;
- whether a model tier has a different quota;
- whether editing a message changes usage accounting.

## Related concepts

- [[how-training-loss-shapes-embeddings]]
- [[how-transformers-learn-context]]

## Source

The original article is preserved as `I stopped hitting Claude's usage limits - 10 things I changed.md` under the original-source attachments.
