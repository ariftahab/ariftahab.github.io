---
title: "Path of Assistant dev log: the first week of my first open-source project"
subtitle: First commit on December 13, version 1.4.1 on December 18. What I built in between, why I built it that way, and what happened after launch.
date: 2026-12-18
proje: poe2-assistant
---

While playing Path of Exile 2 I kept switching between three tabs: the wiki, Path of Building and the trade site. I'd see a bow on the ground, copy it, paste it into PoB, check the DPS, then look up its price on trade. Asking ChatGPT didn't help either: it either didn't know the game or made up the numbers. So I decided to build a tool that puts all of this in one place. It ended up being called Path of Assistant.

This post is a log of the first week: what I built, why I designed things the way I did, and what happened after launch.

## First decision: no math is left to the model

This was the rule from the very start. LLMs are decent at explaining game mechanics but unreliable with numbers. They add DPS up wrong, invent passive nodes that don't exist, and use values from an old patch. Showing a player a wrong number is worse than giving no answer at all.

So everything that produces a number is deterministic code:

- **Passive tree:** The whole 5,422-node tree is kept as a graph. It finds the shortest path between two nodes with BFS and works out the point cost and the stats collected along the way.
- **Item parsing:** It calculates physical, elemental and total DPS and resistances from the text you get when you Ctrl+C an item in game.
- **Wiki:** It pulls structured data from `poe2wiki.net`'s Cargo API.

The model calls these as tools and only interprets the finished results. The same tools are also exposed through an MCP server, so other AI clients can use them too.

## No API keys

The second rule: nobody should have to pay. The app doesn't ask for its own API key. It runs the CLI the user already has installed. When I first added this there were Antigravity, Gemini, Codex and Claude; the next day it was ten. When one CLI runs out of quota, it automatically falls back to a second one.

## The in-game overlay

This is the part I spent the most time on, and the part I use the most.

![In-game overlay: a DPS comparison for a bow copied from the Turkish client](/img/poe2-assistant/overlay.jpg)

You Ctrl+C an item in game, and the right side of the screen shows how your character's DPS would change. No Alt+Tab. Instead of writing my own DPS formula, I used Path of Building 2's own Lua engine. A Python worker process keeps the user's PoB2 install running headless. The build is loaded once, the item is put into its slot, and the result PoB calculates comes back. Since the engine is already running, a comparison takes a few milliseconds.

The first problem was the Turkish client. PoB only reads items with English patterns, so an item copied in Turkish means nothing to it. Instead of having the model translate it, I used the game's own text table: it matches each Turkish line to its counterpart in the game data and takes the English version. Only if a line isn't in the table does it go to the CLI. Even then, the translation has to pass deterministic checks: every number in the original has to appear the same number of times in the translation, and a weapon's base type has to reproduce the damage the item itself shows. If it doesn't, the translation isn't quietly used; the user is told.

## Trade and the rate limit

The last feature I added is a live price check. You type "rare ring, 60+ life, 30% fire res, under 5 ex" and get a trade link with every filter set, plus a price from the roughly 20 cheapest listings.

The risk here is GGG's rate limit. An IP that goes over it gets blocked from the trade site for a while, and that also affects the searches the user makes in their browser. So requests are never queued or delayed. Before sending anything, it checks both my own recent requests and the IP state GGG reports in its headers. If there wouldn't be at least one request of headroom on every rule, it sends nothing and says "try again in N seconds". By the same logic, if a filter doesn't match a stat on the trade site, it refuses the price check instead of showing a wrong price from an incomplete search.

## Day by day

- **December 13:** First commit. FastAPI backend, Next.js UI, passive tree and wiki tools.
- **December 14:** Running on the user's chosen CLI, the project site and a feedback form.
- **December 15:** Turkish item support, 10 CLIs and the MCP server.
- **December 16:** Pasting screenshots into the chat.
- **December 17:** Demo video, the in-game overlay, real character DPS through the PoB2 engine, and trade links.
- **December 18:** Live price check, 1.4.1.

87 commits and 9 releases in six days.

## After launch

I shared the project on X, and it got far more attention than I expected. The posts got over 194K views and more than 2,900 engagements in 4 days. The number that meant the most to me was bookmarks: over 1,600, more than the likes. People saved the post to install and use later.

On GitHub it got 50 stars and 6 forks. What really surprised me, though, was three different people sending code. I merged seven pull requests. Among them were a security fix that closed an SSRF hole and a decompression-bomb risk in the PoB2 import, a fix for the UI lagging in long chats, and the first version of the feature that builds trade links. Someone else spending their time on your project and sending a fix is a strange and very nice feeling.

## What I learned

- **The model's job is to interpret, not to calculate.** Every place I moved the numbers into code, the answers got noticeably better. The less room the model had to make things up, the more reliable it became.
- **If you're not sure, refuse.** A request close to the rate limit, a filter that doesn't match, a translation that can't be verified: in every case, saying "I can't do this" instead of showing something wrong keeps the user's trust.
- **Video says it all.** 97% of the views on my own account came from the three posts with video. The posts with only text or a screenshot reached a few hundred, at most a few thousand people.

You can find the project on [GitHub](https://github.com/ariftahab/path-of-assistant) or on [its site](https://pathofassistant.ariftahab.dev). If you play PoE 2, give it a try, and tell me what breaks.
