import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { getAboutPage, getArticles, getPosts, renderMarkdown } from '../src/lib/posts.mjs';

const examplesDirectory = fileURLToPath(new URL('../examples/', import.meta.url));

function decode(value) {
  return Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
}

async function decrypt(marker, secret) {
  const payload = JSON.parse(decode(marker).toString('utf8'));
  assert.equal(payload.alg, 'AES-GCM');
  assert.equal(payload.kdf, 'PBKDF2-SHA256');
  const keyMaterial = await webcrypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  const key = await webcrypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: decode(payload.salt), iterations: payload.iter, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  return new TextDecoder().decode(await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode(payload.nonce) }, key, decode(payload.ciphertext)
  ));
}

test('the bilingual About Me page is excluded from article listings', () => {
  const about = getAboutPage();
  assert.equal(about.slug, 'about-me');
  assert.equal(about.encryption, 'none');
  assert.ok(about.en.body.trim() && about.vi.body.trim());
  assert.match(renderMarkdown(about.en.body), /<h2>/);
  assert.match(renderMarkdown(about.vi.body), /<h2>/);
  assert.ok(!getArticles().some((post) => post.slug === 'about-me'));
});

test('example ciphertext unlocks in both languages with Web Crypto', async () => {
  const examples = [
    ['suspicious-login-checklist', 'demo-cyber-2026', 'partial'],
    ['a-quieter-morning', 'demo-life-2026', 'full'],
  ];
  for (const [slug, secret, mode] of examples) {
    const post = getPosts(examplesDirectory).find((entry) => entry.slug === slug);
    assert.equal(post.encryption, mode);
    for (const lang of ['en', 'vi']) {
      const source = readFileSync(new URL(`../examples/${slug}.${lang}.md`, import.meta.url), 'utf8');
      assert.doesNotMatch(source, /\[encrypted\]|\[\/encrypted\]/);
      const markers = [...post[lang].body.matchAll(/\[\[encrypted:([A-Za-z0-9_-]+)\]\]/g)];
      assert.equal(markers.length, 1);
      const plaintext = await decrypt(markers[0][1], secret);
      assert.ok(plaintext.length > 150);
      await assert.rejects(decrypt(markers[0][1], 'wrong-secret'));
      assert.match(renderMarkdown(post[lang].body), /class="encrypted-panel"/);
      if (mode === 'full') assert.equal(post[lang].body.trim(), markers[0][0]);
    }
  }
});
