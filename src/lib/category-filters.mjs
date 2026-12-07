import { siteConfig } from '../site-config.mjs';

const suggestedFilters = {
  cybersecurity: [
    { tag: 'defense', label: { en: 'Defense', vi: 'Phòng thủ' } },
    { tag: 'attack', label: { en: 'Attack', vi: 'Tấn công' } },
    { tag: 'pentest', label: { en: 'Pentest', vi: 'Kiểm thử xâm nhập' } },
    { tag: 'devsecops', label: { en: 'DevSecOps', vi: 'DevSecOps' } },
  ],
};

function labelFor(tag) {
  return tag.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function getCategoryFilters(item, posts) {
  const filters = new Map((suggestedFilters[item.id] || []).map((filter) => [filter.tag, filter]));
  const categoryTags = new Set(siteConfig.nav.flatMap((category) => category.tags));
  const extraTags = new Set(posts.flatMap((post) => post.tags).filter((tag) => !categoryTags.has(tag)));
  for (const tag of [...extraTags].sort()) {
    if (!filters.has(tag)) {
      const label = labelFor(tag);
      filters.set(tag, { tag, label: { en: label, vi: label } });
    }
  }
  return [...filters.values()];
}
