import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import sanitizeHtml from 'sanitize-html';
import { expandYouTubeEmbeds, renderMarkdownSource } from './youtube.mjs';

const contentDir = path.resolve(process.cwd(), 'posts');
const filenamePattern = /^([a-z0-9]+(?:-[a-z0-9]+)*)\.(en|vi)\.md$/;
const encryptedPattern = /<p>\[\[encrypted:([A-Za-z0-9_-]+)\]\]<\/p>/g;

function* postFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory() && entry.name !== '.git') yield* postFiles(entryPath);
    else if (entry.isFile() && entry.name.endsWith('.md') && !entry.name.startsWith('draft_')) yield entryPath;
  }
}

export function baseUrl(pathname = '') {
  const base = import.meta.env?.BASE_URL?.replace(/\/$/, '') || '/blog';
  return `${base}/${pathname.replace(/^\//, '')}`;
}

export function getPosts(directory = contentDir) {
  const grouped = new Map();
  const sourceDirectories = new Map();
  for (const filePath of postFiles(directory)) {
    const relativePath = path.relative(directory, filePath);
    const filename = path.basename(filePath);
    const match = filename.match(filenamePattern);
    if (!match) throw new Error(`Invalid post filename: ${relativePath}`);
    const [, slug, lang] = match;
    const sourceDirectory = path.dirname(relativePath);
    if (sourceDirectories.has(slug) && sourceDirectories.get(slug) !== sourceDirectory) {
      throw new Error(`${slug}: files with the same slug must be in one directory`);
    }
    sourceDirectories.set(slug, sourceDirectory);
    const parsed = matter(fs.readFileSync(filePath, 'utf8'));
    const data = parsed.data;
    if (typeof data.title !== 'string' || !data.title.trim()) throw new Error(`${filename}: title is required`);
    if (typeof data.summary !== 'string' || !data.summary.trim()) throw new Error(`${filename}: summary is required`);
    if (!Array.isArray(data.tags) || !data.tags.length || data.tags.some((tag) => typeof tag !== 'string')) {
      throw new Error(`${filename}: tags must be a nonempty list`);
    }
    if (!['none', 'partial', 'full'].includes(data.encryption)) throw new Error(`${filename}: invalid encryption mode`);
    const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : String(data.date || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) throw new Error(`${filename}: invalid date`);
    const markers = [...parsed.content.matchAll(/\[\[encrypted:([A-Za-z0-9_-]+)\]\]/g)];
    if (data.encryption === 'none' && markers.length) throw new Error(`${filename}: unexpected encrypted payload`);
    if (data.encryption === 'full' && (markers.length !== 1 || parsed.content.trim() !== markers[0][0])) {
      throw new Error(`${filename}: full encryption requires one payload and no public body`);
    }
    if (data.encryption === 'partial' && !markers.length) throw new Error(`${filename}: partial encryption needs a payload`);
    const pair = grouped.get(slug) || { slug };
    if (pair[lang]) throw new Error(`${slug}: duplicate ${lang} file`);
    pair[lang] = { title: data.title, summary: data.summary, date, tags: data.tags, encryption: data.encryption, body: parsed.content };
    grouped.set(slug, pair);
  }
  const posts = [...grouped.values()];
  for (const post of posts) {
    if (!post.en || !post.vi) throw new Error(`${post.slug}: both English and Vietnamese files are required`);
    for (const field of ['date', 'encryption']) {
      if (post.en[field] !== post.vi[field]) throw new Error(`${post.slug}: ${field} differs between languages`);
    }
    if (JSON.stringify(post.en.tags) !== JSON.stringify(post.vi.tags)) throw new Error(`${post.slug}: tags differ between languages`);
    post.date = post.en.date;
    post.tags = post.en.tags;
    post.encryption = post.en.encryption;
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getArticles() {
  return getPosts().filter((post) => post.slug !== 'about-me');
}

export function getAboutPage() {
  const page = getPosts().find((post) => post.slug === 'about-me');
  if (!page) throw new Error('Both about-me.en.md and about-me.vi.md are required');
  if (page.encryption !== 'none') throw new Error('About Me must be public');
  return page;
}

export function renderMarkdown(body) {
  const raw = renderMarkdownSource(body);
  const clean = sanitizeHtml(raw, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img'],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'width', 'height'],
    },
  });
  return expandYouTubeEmbeds(clean).replace(encryptedPattern, (_, payload) =>
    `<div class="encrypted-panel" data-payload="${payload}"><div class="blurred-lines" aria-hidden="true"><span></span><span></span><span></span></div><p class="locked-label"><span class="lang-en">Protected content</span><span class="lang-vi">Nội dung được bảo vệ</span></p><div class="decrypted-content prose" hidden></div></div>`
  );
}
