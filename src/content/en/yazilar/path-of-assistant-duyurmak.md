---
title: "How I got the word out about Path of Assistant"
subtitle: Writing the code was half the job. What I did in the first week to get the project in front of people, and what worked and what didn't.
date: 2026-12-18
proje: poe2-assistant
---

In [the previous post](/posts/path-of-assistant-dev-log/) I covered the technical side of Path of Assistant. This one is about the other half: if nobody knows a project exists, it doesn't matter how well it's built. It's my first open-source project, so this was my first time doing this part too. I wanted to write down what I tried and what worked.

## What worked best: video

I'm putting this first because it made by far the biggest difference. 97% of the views on my own X account came from the three posts with video and the replies under them. The posts with only text or a screenshot reached a few hundred, at most a few thousand people.

I made two videos. The first is a 1-minute overview: importing a PoB2 build, Act resistance analysis, support gem suggestions, passive tree routing and Ctrl+C item comparison.

<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/Gkoc9WLpJpE" title="Path of Assistant 1-minute demo" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

The second is a 36-second overlay video: an item gets copied in game and the DPS comparison shows up on the right side of the screen.

<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/wi0swacoKSk" title="Path of Assistant in-game overlay demo" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>

I made the demo video with HyperFrames from real screen recordings of the app. I had a few rules:

- **Real footage only.** No mockups or stand-in screens. Whatever a player sees in the video, they should see when they open the app.
- **English only.** The audience is global, so I didn't leave any Turkish text or old Turkish chats on screen. I covered the Turkish side in separate posts.
- **Show the whole answer.** In the first version the camera was too close to the chat and the model's answer ran out of frame. I pulled it back to show the full answer. People should be able to read the question and the answer at the same time.

I uploaded the videos to YouTube and put them at the top of the README as clickable thumbnails and in the hero section of the project site.

## Channels

**X.** The main posts went out from my own account, in English. I quoted the same posts from my second account with a Turkish comment, so they reached two separate audiences. I announced every new feature as its own post ("In-game overlay UPDATE LIVE", "Trade UPDATE LIVE"). Each update became a new reason to post again.

**Reddit, Discord and the PoE 2 community showcase.** The places where players already are. These are the channels that put the project directly in front of the people it's for.

**YouTube.** The real home of the videos. A video uploaded to X stays on X, but a YouTube link also works in the README, on the site and in search results.

**Glama.** Since the tools are also available as an MCP server, I added the project to Glama's MCP server listing. This was meant to reach developers rather than players.

## The project site

[pathofassistant.ariftahab.dev](https://pathofassistant.ariftahab.dev) is a static page on GitHub Pages. I made it for players who won't read a README: the video, what it does, how to install it.

I added a few things for search engines and AI assistants:

- **Structured data:** JSON-LD, an FAQ section, a sitemap and Google Search Console verification.
- **Video SEO:** A `VideoObject` schema with key moments for the videos, a video sitemap and Open Graph video tags. When the link is shared, the preview shows the video.
- **`llms.txt`:** So that someone asking ChatGPT, Claude or Perplexity "is there an AI assistant for PoE 2?" gets an accurate description of the project.
- **Separate pages:** A PoE 2 item DPS calculator that runs in the browser, an MCP page and a PoB2 AI page. Each one answers a different search. The calculator also gives people a taste of what the project does without installing anything.

## Trust and measurement

Downloading a new project is a risk. To make it easier for people to take it:

- **I repeated the same three promises everywhere:** 100% free, open source, no API keys. For the overlay I added "ToS-safe", because a player's first question is "will I get banned?".
- **Live numbers:** The GitHub buttons on the site show the current star count. A GitHub Actions job regularly pulls the clone counts and writes them to a `stats.json` file on the site. GitHub only keeps traffic data for 14 days, so setting this up in the first days mattered. Otherwise I couldn't have looked at launch week's data later.
- **Making feedback easy:** The site has a form you can send a message from without an account. For public questions and ideas I opened GitHub Discussions.

One more thing I learned: **say what you want.** In one post I wrote plainly that if the tool helped you, a GitHub star helps more PoE 2 players find it. People want to support you, but you have to tell them how.

## Results

In the first 4 days the posts on X got over 194K views and more than 2,900 engagements. Over 1,600 of those were bookmarks, more than the likes. On GitHub it got 50 stars and 6 forks. I merged seven pull requests from three different people.

## What I learned

- **Video first.** A 36-second video explained everything I'd been trying to explain in writing, and explained it better. On the next project I won't leave the video until the end.
- **Every update is a post.** Announcing each feature separately instead of one big launch kept the project in people's feeds for several days.
- **Go where the players are.** Players don't browse GitHub. They're on Reddit, Discord and X.
- **Set up measurement from day one.** You need data to see which post worked, and GitHub deletes that data after two weeks.

The project is [on GitHub](https://github.com/ariftahab/path-of-assistant). If you're curious about the technical side, see [the dev log](/posts/path-of-assistant-dev-log/).
