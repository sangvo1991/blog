import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const layout = readFileSync(new URL('../src/layouts/BaseLayout.astro', import.meta.url), 'utf8');
const bootstrap = layout.match(/<script is:inline>([\s\S]*?)<\/script>/)?.[1];
const siteScript = readFileSync(new URL('../src/scripts/site.js', import.meta.url), 'utf8');
assert.ok(bootstrap, 'early language script exists');

function loadPage({ path = '/blog/', stored = {}, fetchCountry = () => Promise.resolve({ ok: true, json: async () => ({ country: 'VN' }) }) } = {}) {
  const storage = new Map(Object.entries(stored));
  const links = [{ href: 'https://example.test/blog/all/' }];
  const buttons = ['en', 'vi'].map((lang) => ({
    dataset: { setLang: lang },
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, listener) { this[name] = listener; },
  }));
  const root = { dataset: {}, lang: 'en' };
  const description = { content: '' };
  const location = new URL(path, 'https://example.test');
  const history = {
    replaceState(_state, _title, path) {
      const next = new URL(path, location.origin);
      location.href = next.href;
    },
  };
  let fetchCount = 0;
  const context = vm.createContext({
    URL,
    Date,
    AbortController,
    setTimeout,
    clearTimeout,
    location,
    history,
    localStorage: {
      getItem(key) { return storage.get(key) ?? null; },
      setItem(key, value) { storage.set(key, value); },
    },
    document: {
      documentElement: root,
      title: '',
      querySelector(selector) { return selector === 'meta[name="description"]' ? description : null; },
      querySelectorAll(selector) { return selector === '[data-set-lang]' ? buttons : links; },
    },
    window: { dispatchEvent() {} },
    CustomEvent: class {},
    fetch(...args) { fetchCount += 1; return fetchCountry(...args); },
  });
  root.dataset.titleEn = 'English title';
  root.dataset.titleVi = 'Vietnamese title';
  root.dataset.descriptionEn = 'English description';
  root.dataset.descriptionVi = 'Vietnamese description';
  vm.runInContext(bootstrap, context);
  vm.runInContext(siteScript, context);
  return { root, links, buttons, location, storage, description, get fetchCount() { return fetchCount; } };
}

async function settleLookup() {
  await new Promise((resolve) => setImmediate(resolve));
}

test('explicit URL language wins over saved choice and country', () => {
  const page = loadPage({
    path: '/blog/?lang=en',
    stored: {
      'blog:language': 'vi',
      'blog:country': JSON.stringify({ country: 'VN', expiresAt: Date.now() + 60000 }),
    },
  });
  assert.equal(page.root.dataset.lang, 'en');
  assert.equal(page.root.dataset.langSource, 'url');
  assert.equal(page.links[0].href, '/blog/all/?lang=en');
  assert.equal(page.fetchCount, 0);
});

test('saved choice wins over cached country; cached country works without a choice', () => {
  const countryCache = JSON.stringify({ country: 'VN', expiresAt: Date.now() + 60000 });
  const saved = loadPage({ stored: { 'blog:language': 'en', 'blog:country': countryCache } });
  assert.equal(saved.root.dataset.lang, 'en');
  assert.equal(saved.links[0].href, '/blog/all/?lang=en');
  assert.equal(saved.fetchCount, 0);

  const cached = loadPage({ stored: { 'blog:country': countryCache } });
  assert.equal(cached.root.dataset.lang, 'vi');
  assert.equal(cached.root.dataset.langSource, 'geo');
  assert.equal(cached.links[0].href, '/blog/all/');
  assert.equal(cached.fetchCount, 0);
});

test('first visit applies Vietnam lookup, then caches only country and expiry', async () => {
  const page = loadPage();
  assert.equal(page.root.dataset.lang, 'en');
  assert.equal(page.fetchCount, 1);
  await settleLookup();
  assert.equal(page.root.dataset.lang, 'vi');
  assert.equal(page.root.lang, 'vi');
  assert.equal(page.root.dataset.langSource, 'geo');
  assert.equal(page.links[0].href, '/blog/all/');
  const cached = JSON.parse(page.storage.get('blog:country'));
  assert.deepEqual(Object.keys(cached).sort(), ['country', 'expiresAt']);
  assert.equal(cached.country, 'VN');
  assert.ok(cached.expiresAt > Date.now());
});

test('visitor outside Vietnam defaults to English', async () => {
  const page = loadPage({ fetchCountry: () => Promise.resolve({ ok: true, json: async () => ({ country: 'US' }) }) });
  await settleLookup();
  assert.equal(page.root.dataset.lang, 'en');
  assert.equal(page.root.dataset.langSource, 'geo');
  assert.equal(JSON.parse(page.storage.get('blog:country')).country, 'US');
});

test('manual choice is kept when country lookup finishes later', async () => {
  let finishLookup;
  const page = loadPage({ fetchCountry: () => new Promise((resolve) => { finishLookup = resolve; }) });
  page.buttons[0].click();
  finishLookup({ ok: true, json: async () => ({ country: 'VN' }) });
  await settleLookup();
  assert.equal(page.root.dataset.lang, 'en');
  assert.equal(page.root.dataset.langSource, 'manual');
  assert.equal(page.storage.get('blog:language'), 'en');
  assert.equal(page.location.search, '?lang=en');
  assert.equal(page.links[0].href, '/blog/all/?lang=en');
});

test('expired cache is refreshed and a failed lookup leaves English selected', async () => {
  const page = loadPage({
    stored: { 'blog:country': JSON.stringify({ country: 'VN', expiresAt: Date.now() - 1 }) },
    fetchCountry: () => Promise.reject(new Error('network unavailable')),
  });
  await settleLookup();
  assert.equal(page.fetchCount, 1);
  assert.equal(page.root.dataset.lang, 'en');
  assert.equal(page.root.dataset.langSource, 'fallback');
});
