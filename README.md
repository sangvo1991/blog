# Sang's Journal

A bilingual, Markdown-based blog for GitHub Pages at `https://sangvo1991.github.io/blog/`.

## Run locally

Requires Node.js 22+ and Python 3.12+.

```sh
git clone --recurse-submodules git@github.com:sangvo1991/blog.git
cd blog
npm ci
npm run dev
```

For an existing clone, run `git submodule update --init` before building. The Markdown content lives in the separate `blog-posts` repository, mounted at `posts/`.

Run `npm run check`, `npm test`, and `npm run build` before publishing. The GitHub Actions workflow builds the site whenever `main` changes.

## Write posts

Create two files together in `posts/` or one of its subfolders, for example `my-note.en.md` and `my-note.vi.md`. Both need the same date, tags, and encryption mode. The filename is the URL slug, so each slug must be unique across folders. Files named `draft_*.md` are ignored by Git and the site.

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

You can type emoji directly, such as `😊`, or use common shortcodes such as `:smile:`, `:heart:`, `:thumbs_up:`, `:fire:`, and `:tada:`. Shortcodes in code blocks stay as text; unknown names are left unchanged.

The front page reads `posts/about-me/about-me.en.md` and `posts/about-me/about-me.vi.md`. Edit their titles, summaries, and Markdown bodies to introduce yourself. Keep their dates, tags, and encryption modes matched. They render at `/blog/` and `/blog/category/me/` and do not appear in article lists. The files in `examples/` are sample posts and are not published.

To embed a YouTube video, put its full HTTPS URL in its own paragraph, with a blank line before and after it. Standard `youtube.com/watch`, `youtu.be`, and YouTube Shorts links work. A YouTube link inside a sentence stays a link. For example, replace `VIDEO_ID` with the video's 11-character ID:

```md
Here is the recording:

https://www.youtube.com/watch?v=VIDEO_ID

My notes continue below.
```

Videos also work inside an encrypted section after the reader unlocks it. The player uses YouTube's standard embed, which can use YouTube cookies. A signed-in YouTube Premium account may be recognized when the browser allows third-party cookies. The **Watch on YouTube** link opens the video directly if the embed does not recognize the account.

Set menu labels and their matching tags in `src/site-config.mjs`; `homeCategoryId` identifies the About Me tab linked to the front page. **All posts** lists articles outside the Test section at `/blog/all/`. A menu section includes articles with **any** of its tags. The **Learning** tab lists articles tagged `learning` at `/blog/category/learning/`. Individual visible tags also have their own pages. Articles tagged `test` appear only in the `/blog/category/test/` listing; that Test tab appears only on that page, and the `test` tag has no visible tag link. Every article needs English and Vietnamese text. On the first visit, a browser country lookup defaults to Vietnamese for visitors in Vietnam and English elsewhere; if the lookup fails, English remains the default. Only the country code is cached for 24 hours. A reader's flag choice is saved in their browser, and an explicit `?lang=vi` or `?lang=en` takes priority. The language switch stays on the same page and produces a shareable link.

Category pages can filter by a second tag without leaving the page. For example, use `tags: [cyber, defense]` in both language files to put a post in **CyberSecurity** and its **Defense** filter. Filters appear only for topic tags used by posts in that category; the category's own tags and `test` are omitted. A selected filter is shareable with a URL such as `/blog/category/cybersecurity/?tag=defense`; **All** clears it. Categories with no topic tags show the regular post list without filter buttons.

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

The sample ciphertext files in `examples/` use `demo-cyber-2026` for the partly protected cyber post and `demo-life-2026` for the fully protected life post. These are **examples**, not secrets to reuse for private writing. If you copy an example pair into `posts/`, readers can enter a key on the post or open a link such as `/blog/posts/a-quieter-morning/?secret=demo-life-2026`. The page removes the parameter immediately, but the initial URL can still appear in browser history or server logs; share keys separately for genuinely private content.

## Comments and deployment

1. GitHub Discussions, the **General** category, and the [Giscus GitHub app](https://github.com/apps/giscus) are configured. Post comments use the URL path, so both languages share one discussion. Readers sign in with GitHub to comment.
2. Commit and push post changes in `posts/` first. Then commit the updated `posts` submodule pointer in this repository and push `main`. The blog deploys the exact posts commit recorded by that pointer; pushing posts alone does not trigger a blog deployment.
3. GitHub Pages is already set to **GitHub Actions**. Pushing this repository's `main` runs the workflow, including the posts submodule checkout, and publishes `dist/` to GitHub Pages.

Shared guest reactions use Firebase Anonymous Authentication and Firestore; see [the setup guide](firebase/README.md). Until Firebase is configured, the site keeps Giscus reactions, which require GitHub sign-in. Once configured, a reader can choose one reaction per post and see counts shared across readers. Firebase keeps the guest ID in browser storage. Clearing site data can create a new ID, so this prevents casual repeat clicks without trying to stop deliberate abuse. Comments still require GitHub sign-in.

Encryption and decryption happen locally in Python and the reader's browser using AES-256-GCM with PBKDF2-SHA256. Public titles, dates, tags, and summaries remain readable.
