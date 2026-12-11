---
title: Why I have Neon review Opus's work
subtitle: Having the same model reread its own work isn't enough to find what it missed. A different model's second look is.
date: 2026-12-11
proje: neon-review-mcp
---

I write most of my code in Claude Code with Opus 5.5. When a task was done, I usually had Opus review it as well. After a while I noticed something: when Opus reread what it had written, it still missed some things. Bugs I later found some other way had passed the review as "no issues".

## Hypothesis

When a model reviews its own work, it largely makes the same assumptions it made while writing it. A requirement it misunderstood, it misunderstands the same way in review; an edge case it skipped, it skips again. The blind spot stays the same. A different model, looking with different assumptions and without the same context, should catch those blind spots better.

I picked Gemini 4 Neon as the second model. I'd liked Neon's work before, especially how it reads something end to end and catches inconsistencies.

## Setup

Doing it by hand was tedious: copy the files, paste them into another window, bring the answer back. Instead I wrote a small MCP server that works through the Antigravity CLI (`agy`): [neon-review-mcp](/en/projects/neon-review-mcp/). Now saying "have Neon review this" in a Claude Code session is enough. The server sends the relevant files and the diff to Neon, and the findings come back to Claude.

## First test

On the first try, I gave Neon a piece of work Opus had written and already reviewed itself. Far more came up than I expected. There were gaps Opus hadn't noticed at all and places where it had simply done things wrong. I had Claude verify the findings one by one; most of them were real.

My hypothesis held. The problem isn't that Opus is weak; it's that no model can look at its own work from the outside.

## How I work now

I have Neon review every task at the end. The flow:

1. Opus writes the work.
2. Neon reviews the diff and the relevant files.
3. Opus checks each finding against the code; it fixes the real ones and rejects the wrong ones with a reason.

The third step matters. Neon makes mistakes too, and sometimes finds a problem that isn't there. Verifying findings instead of applying them blindly combines the strengths of both models: one finds, the other filters.

This habit has paid off a lot. A good share of the bugs that used to show up after a task was done now get caught at the review stage.
