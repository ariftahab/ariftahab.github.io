---
title: poe2-assistant
summary: A visual build workspace and deterministic mechanics advisor for Path of Exile 2.
lead: An open-source, local-first Path of Exile 2 desktop app that imports Path of Building 2 and Mobalytics builds, computes passive tree routing and item DPS deterministically, and streams analysis through the local Antigravity CLI (agy).
year: 2026
stack: [fastapi, next.js, antigravity cli, sqlite]
order: 7
github: https://github.com/ariftahab/poe2-assistant
openSource: true

diagram:
  cols: 6
  caption: character data is imported from PoB2 or Mobalytics; passive routing, item DPS and wiki queries run deterministically, and the LLM writes analysis only from that verified context
  nodes:
    - { id: ui, label: workspace, sub: Next.js · drag & drop, col: 0, row: 0 }
    - { id: api, label: FastAPI, sub: single server · stream, col: 2, row: 0, hl: true }
    - { id: agy, label: agy CLI, sub: Gemini 4 Neon, col: 4, row: 0 }
    - { id: ans, label: analysis, sub: build advice, col: 5, row: 0, hl: true }
    - { id: tools, label: PoE 2 engine, sub: "5,422 nodes · DPS · wiki", col: 2, row: 1, store: true }
    - { id: db, label: Build Memory, sub: SQLite sessions, col: 4, row: 1, store: true }
    - { id: import, label: PoB2 / Mobalytics, sub: code · link · local XML, col: 0, row: 1 }
  edges:
    - { from: ui, to: api, both: true }
    - { from: api, to: agy, both: true, label: stream-json }
    - { from: agy, to: ans }
    - { from: import, to: ui }
    - { from: api, to: tools, both: true, dashed: true }
    - { from: api, to: db, both: true, dashed: true }
---

## Summary

poe2-assistant is an open-source, local-first workspace I built for inspecting Path of Exile 2 builds, comparing gear upgrades and calculating passive tree routes. It combines a FastAPI backend with a statically exported Next.js UI in a single local server. No paid LLM API keys are needed: responses stream through the local Antigravity CLI (`agy`, Gemini 4 Neon), while all numerical and mechanics calculations are handled by deterministic tools rather than left to the model.

## What does it do?

Evaluating a Path of Exile 2 build means jumping constantly between gear, active skills, support gems and a 5,422-node passive tree. Instead of pasting walls of text into a chat window, the app brings the whole character into a visual workspace:

- **Visual build workspace.** Isolated build environments live in the left sidebar, while the center holds an equipment paperdoll with real `poe2wiki.net` artwork, a 3-column skills & support gems grid, and an interactive passive tree canvas. Any item, skill or passive node can be dragged straight into chat to ask about synergies or upgrades.
- **Path of Building 2 and Mobalytics import.** Imports characters from a PoB2 share code, a `pobb.in` link, a Mobalytics build URL, or a 1-click refresh of local PoB2 XML files on disk, enriching gear and gems with live wiki artwork.
- **Deterministic math before the LLM.** Raw `Ctrl+C` item text copied from the game is parsed into exact pDPS, eDPS, total DPS, crit and resistances, and passive tree shortest-path point costs are computed in code before the model writes an answer.
- **Persistent Build Memory.** Each build environment keeps its own chat history and pinned character snapshot in SQLite (`sessions.db`), with stateful `agy` conversation resume.

![PoE 2 Assistant workspace: build environments on the left, equipment/skills/passive tree in the center, chat on the right](/img/poe2-assistant/workspace.jpg)

## Technical details

### Deterministic PoE 2 tools

Numbers and current patch data are where LLMs hallucinate most in ARPGs. I separated those parts into dedicated CLI tools under `backend/scripts/poe2_tool.py`:

- **Passive tree graph engine (`passive_tree.py`).** Loads the full PoE 2 v1.0 passive skill tree (`tree.json`, 5,422 nodes) as a graph, runs BFS shortest-path routing between any two nodes, and sums the exact point cost and route stats.
- **Item DPS & resistance parser (`item_parser.py`).** Parses raw in-game `Ctrl+C` item text into deterministic physical, elemental and total DPS plus resistances.
- **Live wiki queries.** Queries the `poe2wiki.net` MediaWiki and Cargo API for structured item and skill data with a 12-hour cache.

### Agent flow and single-server setup

`backend/app/agent.py` combines dragged workspace elements, SQLite Build Memory and deterministic precomputations, then streams the response from `agy` CLI via `stream-json`. The Next.js frontend is exported statically (`frontend/out`) and served directly by FastAPI, so the whole desktop app runs from a single process without managing separate servers.

The repository is open source under the MIT License and ships with an agent-ready `SETUP.md` and cross-agent skills (`.agents/skills/poe2-oracle`) for Antigravity, Claude Code, Codex, Cursor and Gemini CLI.
