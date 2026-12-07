function labelFor(tag) {
  return tag.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function getCategoryFilters(item, posts) {
  const topicTags = new Set(posts.flatMap((post) => post.tags).filter((tag) => tag !== 'test' && !item.tags.includes(tag)));
  return [...topicTags].sort().map((tag) => {
    const label = labelFor(tag);
    return { tag, label: { en: label, vi: label } };
  });
}
