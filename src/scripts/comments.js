const container = document.querySelector('#giscus-container');
if (container) {
  const script = document.createElement('script');
  script.src = 'https://giscus.app/client.js';
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.dataset.repo = container.dataset.repo;
  script.dataset.repoId = container.dataset.repoId;
  script.dataset.category = container.dataset.category;
  script.dataset.categoryId = container.dataset.categoryId;
  script.dataset.mapping = 'pathname';
  script.dataset.strict = '1';
  script.dataset.reactionsEnabled = container.dataset.guestReactions === 'true' ? '0' : '1';
  script.dataset.emitMetadata = '0';
  script.dataset.inputPosition = 'top';
  script.dataset.theme = 'light';
  script.dataset.lang = document.documentElement.lang;
  script.dataset.loading = 'lazy';
  container.append(script);
  window.addEventListener('blog:language-changed', (event) => {
    const iframe = document.querySelector('iframe.giscus-frame');
    iframe?.contentWindow?.postMessage({ giscus: { setConfig: { lang: event.detail.lang } } }, 'https://giscus.app');
  });
}
