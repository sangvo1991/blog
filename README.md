# Sang's Journal

A bilingual, Markdown-based blog for GitHub Pages at `https://sangvo1991.github.io/blog/`.

## Run locally

Requires Node.js 22+ and Python 3.12+.

```sh
npm ci
npm run dev
```

Run `npm run check`, `npm test`, and `npm run build` before publishing. The GitHub Actions workflow builds the site whenever `main` changes.

## Write posts

Create two files in `posts/`, for example `my-note.en.md` and `my-note.vi.md`. Both need the same date, tags, and encryption mode. The filename is the URL slug.

```md
---
title: A short title
date: 2026-12-04
summary: A public one-sentence preview.
tags: [cyber, security]
encryption: none
---

Write the Markdown body here.
```

To embed a YouTube video, put its full HTTPS URL in its own paragraph, with a blank line before and after it. Standard `youtube.com/watch`, `youtu.be`, and YouTube Shorts links work. A YouTube link inside a sentence stays a link. For example, replace `VIDEO_ID` with the video's 11-character ID:

```md
Here is the recording:

https://www.youtube.com/watch?v=VIDEO_ID

My notes continue below.
```

Videos also work inside an encrypted section after the reader unlocks it. The player uses YouTube's standard embed, which can use YouTube cookies. A signed-in YouTube Premium account may be recognized when the browser allows third-party cookies. The **Watch on YouTube** link opens the video directly if the embed does not recognize the account.

Set menu labels, their matching tags, and `homeCategoryId` in `src/site-config.mjs`. The home page opens the configured category; **All posts** lists posts outside the Test section at `/blog/all/`. A menu section includes posts with **any** of its tags. The **Learning** tab lists posts tagged `learning` at `/blog/category/learning/`. Individual visible tags also have their own pages. Posts tagged `test` appear only in the `/blog/category/test/` listing; that Test tab appears only on that page, and the `test` tag has no visible tag link. Every post needs English and Vietnamese text; the language switch stays on the same post and uses `?lang=vi` for shareable Vietnamese links.

## Publish encrypted posts

Keep readable protected drafts in `private-drafts/`, which is Git ignored. Back them up somewhere private: the repository contains only the encrypted copy. Install the Python dependencies once:

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

Use the same paired filenames and frontmatter as a public post, but set `encryption: full` or `encryption: partial`. A full post encrypts its entire Markdown body. For a partial post, wrap each protected Markdown block like this:

```md
Public introduction.

[encrypted]
## Private section
Protected Markdown goes here.
[/encrypted]

Public conclusion.
```

Run `.venv/bin/python scripts/encrypt_posts.py my-note` in a terminal. The script prompts once for that post's secret and writes paired ciphertext files to `posts/`. Do not copy private text into public metadata, images, Git history, or comments. Use a different secret for each post. To update a protected post, edit its private drafts and rerun the script. If you lose the drafts, the only recovery is decrypting the published copy with its secret.

The demo keys are `demo-cyber-2026` for the partly protected cyber post and `demo-life-2026` for the fully protected life post. These are **examples**, not secrets to reuse for private writing. Readers can enter a key on the post or open a link such as `/blog/posts/a-quieter-morning/?secret=demo-life-2026`. The page removes the parameter immediately, but the initial URL can still appear in browser history or server logs; share keys separately for genuinely private content.

## Comments and deployment

1. GitHub Discussions, the **General** category, and the [Giscus GitHub app](https://github.com/apps/giscus) are configured. Post comments use the URL path, so both languages share one discussion. Readers sign in with GitHub to comment.
2. GitHub Pages is already set to **GitHub Actions**. Push `main`; the workflow publishes `dist/` to GitHub Pages.

Shared guest reactions use a small Cloudflare Worker and D1 database; see [the setup guide](reactions-api/README.md). Until its URL is configured, the site keeps Giscus reactions, which require GitHub sign-in. Once configured, guests can choose one reaction per post and see counts shared across readers. A browser identifier is kept in `localStorage`, or `sessionStorage` when necessary; the Worker stores one vote per identifier and limits new votes from the same network. Clearing storage or changing networks can bypass guest limits, so they are abuse controls rather than proof of identity. Comments still require GitHub sign-in.

Encryption and decryption happen locally in Python and the reader's browser using AES-256-GCM with PBKDF2-SHA256. Public titles, dates, tags, and summaries remain readable.
