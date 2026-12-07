for (const filter of document.querySelectorAll('[data-category-filter]')) {
  const buttons = [...filter.querySelectorAll('button[data-filter]')];
  const cards = [...filter.querySelectorAll('.post-card')];
  const empty = filter.querySelector('.category-filter-empty');
  const available = new Set(buttons.map((button) => button.dataset.filter));

  function applyFilter(tag) {
    const selected = available.has(tag) ? tag : '';
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === selected));
    let visible = 0;
    for (const card of cards) {
      card.hidden = Boolean(selected) && !JSON.parse(card.dataset.postTags).includes(selected);
      if (!card.hidden) visible += 1;
    }
    empty.hidden = visible > 0;
  }

  function currentTag() {
    return new URL(location.href).searchParams.get('tag') || '';
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const tag = button.dataset.filter;
      if (tag === currentTag()) return;
      const url = new URL(location.href);
      if (tag) url.searchParams.set('tag', tag);
      else url.searchParams.delete('tag');
      history.pushState(null, '', url.pathname + url.search + url.hash);
      applyFilter(tag);
    });
  }

  window.addEventListener('popstate', () => applyFilter(currentTag()));
  applyFilter(currentTag());
}
