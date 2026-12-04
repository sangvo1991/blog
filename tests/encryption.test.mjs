import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import test from 'node:test';
import { getPosts, renderMarkdown } from '../src/lib/posts.mjs';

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

test('all current posts have two language versions and the test tag', () => {
  const posts = getPosts();
  assert.equal(posts.length, 5);
  assert.deepEqual(new Set(posts.flatMap((post) => post.tags)), new Set(['me', 'cyber', 'security', 'life', 'money', 'finance', 'test']));
  for (const post of posts) assert.ok(post.tags.includes('test'));
  for (const post of posts) assert.ok(post.en.title && post.vi.title && post.en.summary && post.vi.summary);
});

test('published sample ciphertext unlocks in both languages with Web Crypto', async () => {
  const examples = [
    ['suspicious-login-checklist', 'demo-cyber-2026', 'partial'],
    ['a-quieter-morning', 'demo-life-2026', 'full'],
  ];
  for (const [slug, secret, mode] of examples) {
    const post = getPosts().find((entry) => entry.slug === slug);
    assert.equal(post.encryption, mode);
    for (const lang of ['en', 'vi']) {
      const source = readFileSync(new URL(`../posts/${slug}.${lang}.md`, import.meta.url), 'utf8');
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
