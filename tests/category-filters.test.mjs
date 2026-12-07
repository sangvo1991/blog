import assert from 'node:assert/strict';
import test from 'node:test';
import { getCategoryFilters } from '../src/lib/category-filters.mjs';
import { siteConfig } from '../src/site-config.mjs';

test('category filters contain only tags used by its posts', () => {
  const category = siteConfig.nav.find((item) => item.id === 'cybersecurity');
  const posts = [
    { tags: ['cyber', 'defense', 'incident-response'] },
    { tags: ['security', 'attack', 'learning'] },
  ];
  const filters = getCategoryFilters(category, posts);
  assert.deepEqual(filters.map((filter) => filter.tag), ['attack', 'defense', 'incident-response', 'learning']);
  assert.equal(filters[2].label.en, 'Incident Response');
  assert.deepEqual(getCategoryFilters(category, []), []);
});

test('other categories derive filters from their posts', () => {
  const category = siteConfig.nav.find((item) => item.id === 'finance');
  const filters = getCategoryFilters(category, [{ tags: ['money', 'budgeting', 'saving'] }]);
  assert.deepEqual(filters.map((filter) => filter.tag), ['budgeting', 'saving']);
});
