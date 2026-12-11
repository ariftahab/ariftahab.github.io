---
title: neon-review-mcp
summary: A small MCP server that has Gemini 4 Neon review Claude Code's work.
lead: An MCP server, installed as a Claude Code plugin, that sends code and documents from Claude Code to Gemini 4 Neon for review through the Antigravity CLI (agy).
year: 2026
stack: [mcp, claude code plugin, antigravity cli, gemini 4 neon]
order: 6
github: https://github.com/ariftahab/neon-review-mcp

diagram:
  cols: 7
  caption: Claude picks the files and the diff, the server reads the contents itself and embeds them in the prompt; Neon writes only the review, in a tool-less, read-only sandbox
  nodes:
    - { id: claude, label: Claude Code, sub: neon_review call, col: 0, row: 0 }
    - { id: server, label: server.py, sub: files + git diff · filter, col: 2, row: 0, hl: true }
    - { id: agy, label: agy, sub: plan mode · sandbox, col: 4, row: 0 }
    - { id: neon, label: Gemini 4 Neon, sub: review, col: 6, row: 0 }
  edges:
    - { from: claude, to: server, both: true, label: request / findings }
    - { from: server, to: agy, both: true, label: stream-json }
    - { from: agy, to: neon, both: true }
---

## Summary

neon-review-mcp is an MCP server that has a second model, Gemini 4 Neon, review work Claude Code has finished. Telling Claude "have Neon review this" is enough: the server collects the relevant files and the `git diff`, hands them to the Antigravity CLI (`agy`), and brings Neon's findings back to Claude. Claude then verifies the findings one by one and fixes them.

It's a single-file Python server (`server.py`, ~190 lines). Its dependencies are declared at the top of the file and `uv` installs them. It's packaged as a Claude Code plugin with its own marketplace, so it installs with one command. I wrote about why I built it [in a separate post](/en/posts/opus-ve-neon/).

## What does it do?

A model reviewing its own work again doesn't catch much of what it missed the first time. A different model looking at it finds more. This server brings that second look into the Claude Code session, without switching terminals or copying files.

You use it in plain language:

- "Have Neon review the `main...HEAD` diff."
- "Have Neon check `schemas/bulgu.py` and its tests against the scope in the issue."

Neon's answer comes back as findings ordered by severity (critical / important / minor), each with the file, the line where possible, and a concrete suggestion. Claude doesn't apply them blindly; it checks each finding against the code and rejects the wrong ones with a reason.

## Technical details

### Flow

The tool's parameters are simple: `talimat` (what Neon is asked to do), `dosyalar` (relative paths), `diff_araligi` (e.g. `main...HEAD`), `model` (`gemini-4-neon-low` … `-xhigh`) and a timeout. The server reads the file contents and the diff itself, embeds them in a single prompt, runs `agy` as a subprocess, and reads the answer from the `result` event in its stream-json output.

Two practical obstacles shaped the design:

- **The prompt goes through stdin.** `agy -p` doesn't read stdin, and the Windows command line is limited to ~32k characters. A large diff won't fit on the command line. So the prompt is written to stdin as a single JSON line with `--input-format stream-json`.
- **Neon isn't told to "read the file".** Reading files needs tool permission, and when permission isn't granted, print mode just ends without saying anything. Having the server embed the content solves this, and it also defines exactly what Neon sees.

### Security

Neon gets no tool permissions at all. `agy` runs with `--mode plan --sandbox` in an empty temporary folder; no permission-skipping flag is used. Neon only reads; it can't touch the repo.

Since files go to Google, what goes into the prompt is limited too:

- Only the inside of the working directory is read; `../`, absolute paths and symlinks pointing outside are rejected.
- Secret files like `.env*`, `credentials.json`, SSH keys and `.pem`/`.key`, and folders like `.git`, `.ssh`, `node_modules` and `data/`, are removed from both the file list and the diff. The excluded folders can be extended in the plugin settings.
- Skipped files are listed at the end of the answer, so it's clear what the review didn't see.
- The tool is marked in MCP with `readOnlyHint` (doesn't change the repo) and `openWorldHint` (content leaves the machine).

### Neon's instructions

The system prompt is short: give findings in order of severity, mark anything uncertain as "needs verification", don't assume anything not in the message, say so plainly if there's no problem, and don't make up findings. It also asks Neon not to report language issues like spelling and style as findings, so the review stays focused on whether the work is correct.

### Packaging and tests

At install time the plugin asks for three settings: the default model, excluded folders, and the path to `agy` if it isn't on PATH. On Windows the winget folder is found automatically.

```
/plugin install neon-review --marketplace ariftahab/neon-review-mcp
```

The tests never call `agy`. Path filters, excluding files from the diff and the generated command line are tested with a fake `subprocess`.
