const reactions = document.querySelector('.reactions');

if (reactions) {
  const buttons = [...reactions.querySelectorAll('button[data-reaction]')];
  const noteEn = reactions.querySelector('.reaction-note .lang-en');
  const noteVi = reactions.querySelector('.reaction-note .lang-vi');
  const choices = buttons.map((button) => button.dataset.reaction);
  const slug = reactions.dataset.postSlug;
  const endpoint = `${reactions.dataset.apiUrl}/reactions/${encodeURIComponent(slug)}`;
  const visitorKey = 'sangs-journal:reaction:visitor';
  const choiceKey = `sangs-journal:reaction:${slug}`;

  function availableStorage(kind) {
    try {
      const storage = window[kind];
      const probe = 'sangs-journal:reaction:probe';
      storage.setItem(probe, '1');
      storage.removeItem(probe);
      return storage;
    } catch {
      return null;
    }
  }

  const storage = availableStorage('localStorage') || availableStorage('sessionStorage');
  let visitorId = storage?.getItem(visitorKey);
  if (storage && !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitorId || '')) {
    visitorId = crypto.randomUUID();
    storage.setItem(visitorKey, visitorId);
  }
  let selected = storage?.getItem(choiceKey);
  if (!choices.includes(selected)) selected = null;
  let counts = Object.fromEntries(choices.map((choice) => [choice, 0]));
  let loaded = false;
  let pending = false;
  let error = null;

  function render() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.reaction === selected));
      button.disabled = !storage || !loaded || pending;
      button.querySelector('.reaction-count').textContent = loaded ? String(counts[button.dataset.reaction]) : '…';
    }
    const message = !storage ? ['Guest reactions need browser storage.', 'Cần bật bộ nhớ trình duyệt để gửi cảm nhận.']
      : error || (pending ? ['Saving your reaction…', 'Đang lưu cảm nhận…']
      : selected ? ['Your reaction is counted. You can change it.', 'Đã ghi nhận cảm nhận của bạn. Bạn có thể đổi lựa chọn.']
      : ['Choose one reaction for this post.', 'Chọn một cảm nhận cho bài viết này.']);
    noteEn.textContent = message[0];
    noteVi.textContent = message[1];
  }

  async function loadCounts() {
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load reactions');
      const data = await response.json();
      counts = Object.fromEntries(choices.map((choice) => [choice, Number(data.counts?.[choice] || 0)]));
      loaded = true;
    } catch {
      error = ['Reactions are temporarily unavailable.', 'Cảm nhận hiện chưa khả dụng.'];
    }
    render();
  }

  for (const button of buttons) {
    button.addEventListener('click', async () => {
      if (!storage || !loaded || pending || selected === button.dataset.reaction) return;
      pending = true;
      error = null;
      render();
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ visitorId, choice: button.dataset.reaction }),
        });
        if (!response.ok) {
          if (response.status === 429) {
            error = ['Too many reactions from this network today. Try tomorrow.', 'Hôm nay mạng này đã gửi quá nhiều cảm nhận. Hãy thử lại ngày mai.'];
          }
          throw new Error('Could not save reaction');
        }
        const data = await response.json();
        storage.setItem(choiceKey, button.dataset.reaction);
        selected = button.dataset.reaction;
        counts = Object.fromEntries(choices.map((choice) => [choice, Number(data.counts?.[choice] || 0)]));
      } catch {
        error ||= ['Could not save your reaction. Try again.', 'Không thể lưu cảm nhận. Hãy thử lại.'];
      } finally {
        pending = false;
        render();
      }
    });
  }

  render();
  loadCounts();
}
