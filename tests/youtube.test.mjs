import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { getPosts, renderMarkdown } from '../src/lib/posts.mjs';
import { expandYouTubeEmbeds, renderMarkdownSource } from '../src/lib/youtube.mjs';

const id = 'dQw4w9WgXcQ';
const examplesDirectory = fileURLToPath(new URL('../examples/', import.meta.url));

test('standalone YouTube URLs become responsive standard YouTube players', () => {
  for (const url of [
    `https://www.youtube.com/watch?v=${id}&t=30`,
    `https://youtu.be/${id}`,
    `https://www.youtube.com/shorts/${id}`,
  ]) {
    const html = renderMarkdown(`Before.\n\n${url}\n\nAfter.`);
    assert.match(html, new RegExp(`class="video-embed"[^]*www\\.youtube\\.com/embed/${id}`));
    assert.match(html, /referrerpolicy="origin"/);
    assert.match(html, new RegExp(`href="https://www\\.youtube\\.com/watch\\?v=${id}"`));
    assert.equal((html.match(/<iframe /g) || []).length, 1);
  }
});

test('inline links, code, and non-YouTube hosts never become players', () => {
  const html = renderMarkdown(`Read https://youtu.be/${id} for context.\n\n\`\`\`\nhttps://youtu.be/${id}\n\`\`\`\n\nhttps://youtube.com.evil.example/watch?v=${id}\n\n<iframe src="https://example.com"></iframe>`);
  assert.doesNotMatch(html, /<iframe /);
  assert.match(html, /href="https:\/\/youtu.be\//);
});

test('the shared Markdown renderer also expands videos after decryption', () => {
  const html = expandYouTubeEmbeds(renderMarkdownSource(`https://youtu.be/${id}`));
  assert.match(html, new RegExp(`www\\.youtube\\.com/embed/${id}`));
});

test('the bilingual example post embeds the requested video', () => {
  const post = getPosts(examplesDirectory).find((entry) => entry.slug === 'a-song-break');
  assert.equal(post.encryption, 'none');
  for (const lang of ['en', 'vi']) {
    assert.match(renderMarkdown(post[lang].body), /www\.youtube\.com\/embed\/8JMMjCyyznI/);
  }
});
