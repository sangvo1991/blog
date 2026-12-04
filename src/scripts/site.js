const documentRoot = document.documentElement;

function updateLanguage(lang) {
  documentRoot.dataset.lang = lang;
  documentRoot.lang = lang;
  document.title = lang === 'vi' ? documentRoot.dataset.titleVi : documentRoot.dataset.titleEn;
  document.querySelector('meta[name="description"]').content = lang === 'vi' ? documentRoot.dataset.descriptionVi : documentRoot.dataset.descriptionEn;
  for (const button of document.querySelectorAll('[data-set-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
  }
  for (const link of document.querySelectorAll('a[data-preserve-lang]')) {
    const url = new URL(link.href, location.origin);
    if (lang === 'vi') url.searchParams.set('lang', 'vi');
    else url.searchParams.delete('lang');
    link.href = url.pathname + url.search + url.hash;
  }
  window.dispatchEvent(new CustomEvent('blog:language-changed', { detail: { lang } }));
}

for (const button of document.querySelectorAll('[data-set-lang]')) {
  button.addEventListener('click', () => {
    const lang = button.dataset.setLang;
    const url = new URL(location.href);
    if (lang === 'vi') url.searchParams.set('lang', 'vi');
    else url.searchParams.delete('lang');
    history.replaceState(null, '', url.pathname + url.search + url.hash);
    updateLanguage(lang);
  });
}
updateLanguage(documentRoot.dataset.lang === 'vi' ? 'vi' : 'en');
