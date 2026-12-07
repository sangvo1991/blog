import assert from 'node:assert/strict';
import test from 'node:test';
import { getCategoryFilters } from '../src/lib/category-filters.mjs';
import { siteConfig } from '../src/site-config.mjs';

test('CyberSecurity offers familiar filters and discovers new topic tags', () => {
  const category = siteConfig.nav.find((item) => item.id === 'cybersecurity');
  const posts = [
    { tags: ['cyber', 'defense', 'incident-response'] },
    { tags: ['security', 'attack', 'learning'] },
  ];
  const filters = getCategoryFilters(category, posts);
  assert.deepEqual(filters.map((filter) => filter.tag), ['defense', 'attack', 'pentest', 'devsecops', 'incident-response']);
  assert.equal(filters[0].label.vi, 'Phòng thủ');
  assert.equal(filters.at(-1).label.en, 'Incident Response');
});

test('other categories derive filters from their posts', () => {
  const category = siteConfig.nav.find((item) => item.id === 'finance');
  const filters = getCategoryFilters(category, [{ tags: ['money', 'budgeting', 'saving'] }]);
  assert.deepEqual(filters.map((filter) => filter.tag), ['budgeting', 'saving']);
});
