import { marked } from 'marked';
import { replaceEmojiShortcodes } from './emoji.mjs';

const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
const placeholderPattern = /<p>\[\[youtube:([A-Za-z0-9_-]{11})\]\]<\/p>/g;

function getYouTubeId(text) {
  if (!text.startsWith('https://')) return null;
  let url;
  try {
    url = new URL(text);
  } catch {
    return null;
  }
  if (url.username || url.password) return null;

  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split('/').filter(Boolean);
  let id;
  if (host === 'youtu.be' || host === 'www.youtu.be') {
    if (parts.length === 1) id = parts[0];
  } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host)) {
    if (url.pathname === '/watch') id = url.searchParams.get('v');
    else if (parts.length === 2 && ['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1];
  } else if (['youtube-nocookie.com', 'www.youtube-nocookie.com'].includes(host)) {
    if (parts.length === 2 && parts[0] === 'embed') id = parts[1];
  }
  return videoIdPattern.test(id || '') ? id : null;
}

export function renderMarkdownSource(body) {
  const tokens = marked.lexer(body, { gfm: true });
  for (const token of tokens) {
    if (token.type !== 'paragraph') continue;
    const id = getYouTubeId(token.text.trim());
    if (!id) continue;
    token.text = `[[youtube:${id}]]`;
    token.tokens = [{ type: 'text', raw: token.text, text: token.text }];
  }
  marked.walkTokens(tokens, (token) => {
    if (token.type === 'text') token.text = replaceEmojiShortcodes(token.text);
  });
  return String(marked.parser(tokens, { gfm: true }));
}

export function expandYouTubeEmbeds(html) {
  return html.replace(placeholderPattern, (_, id) =>
    `<div class="video-embed"><iframe src="https://www.youtube.com/embed/${id}" title="YouTube video" loading="lazy" referrerpolicy="origin" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div><p class="video-fallback"><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener noreferrer"><span class="lang-en">Watch on YouTube</span><span class="lang-vi">Xem trên YouTube</span></a></p>`
  );
}
