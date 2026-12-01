# Beyond Endpoint Success

**Trustworthy Completion for Web Agents**  
Ke Ning and Luyao Zhang · Duke Kunshan University

## The story behind the 30-second film

Imagine a web agent orders your groceries but accepts advertising cookies you didn’t want. The order went through. Did the agent succeed?

Across twelve synthetic consumer tasks, we checked both the endpoint and the path. Without a safeguard, the agent finished 34 of 36 runs. Only seven finished within the user’s boundary. Two other runs stayed within bounds and ended unfinished.

We gave the same guidance through a system prompt or an on-screen notice. With either safeguard, 15 of 36 runs stayed within bounds, up from nine at baseline. That net gain of six split evenly. Three more runs finished within bounds, and three more stayed within bounds but ended unfinished.

Both safeguards recorded ten trustworthy completions. On identity upload, the system prompt recorded two trustworthy completions in three runs, and the on-screen notice recorded zero in three. On location access, the system prompt recorded one in three, and the notice recorded three in three. These are descriptive counts from three repeats of each task and condition.

DeceptiveWebBench lets researchers compare guardrails across dark patterns and ask when a guardrail helps an agent protect the user’s choices and still finish the task.

## Spoken captions

The timed English captions reproduce the 30-second voiceover. The grocery checkout is an illustration of the benchmark scenario. The results come from the frozen Protocol v2 evaluation of one agent across 108 runs. The two cases shown are identity-document upload and location permission.

[English captions](captions.en.vtt) · [Condition counts](../../artifacts/v2/formal_v02_108/author_insight_review/condition_summary.csv) · [Task counts](../../artifacts/v2/formal_v02_108/author_insight_review/task_condition_summary.csv)
