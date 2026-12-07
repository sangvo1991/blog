import assert from 'node:assert/strict';
import test from 'node:test';
import { renderMarkdown } from '../src/lib/posts.mjs';
import { renderMarkdownSource } from '../src/lib/youtube.mjs';

test('common emoji shortcodes render in Markdown text', () => {
  const source = 'Hello :smile: **thank you :heart:** :thumbs_up: :fire: :tada: 😊';
  assert.match(renderMarkdown(source), /Hello 😄 <strong>thank you ❤️<\/strong> 👍 🔥 🎉 😊/);
  assert.match(renderMarkdownSource(source), /Hello 😄 <strong>thank you ❤️<\/strong> 👍 🔥 🎉 😊/);
});

test('emoji shortcodes leave code, link URLs, escapes, and unknown names intact', () => {
  const source = '`code :smile:` and [link :smile:](https://example.com/:smile:) and \\:smile: and :not_an_emoji:\n\n```text\n:heart:\n```';
  const html = renderMarkdown(source);
  assert.match(html, /<code>code :smile:<\/code>/);
  assert.match(html, /href="https:\/\/example\.com\/:smile:"/);
  assert.match(html, />link 😄<\/a>/);
  assert.match(html, /and :smile: and :not_an_emoji:/);
  assert.match(html, /<code>:heart:\n<\/code>/);
});
