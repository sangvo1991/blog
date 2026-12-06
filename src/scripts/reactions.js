import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, browserSessionPersistence, getAuth, setPersistence, signInAnonymously } from 'firebase/auth';
import { collection, doc, getCountFromServer, getDoc, getFirestore, query, setDoc, where } from 'firebase/firestore';

const reactions = document.querySelector('.reactions');

if (reactions) {
  const buttons = [...reactions.querySelectorAll('button[data-reaction]')];
  const choices = buttons.map((button) => button.dataset.reaction);
  const app = initializeApp(JSON.parse(reactions.dataset.firebaseConfig));
  const auth = getAuth(app);
  const votes = collection(getFirestore(app), 'posts', reactions.dataset.postSlug, 'reactions');
  const cacheKey = `reaction:${reactions.dataset.postSlug}`;

  function readCache() {
    try {
      const cached = JSON.parse(localStorage.getItem(cacheKey));
      return choices.includes(cached?.choice) ? cached : null;
    } catch {
      return null;
    }
  }

  function writeCache(choice, pending = false) {
    try {
      if (choice) localStorage.setItem(cacheKey, JSON.stringify({ choice, pending }));
      else localStorage.removeItem(cacheKey);
    } catch {
      // Reactions still work when browser storage is unavailable.
    }
  }

  const cached = readCache();
  let selected = cached?.choice || null;
  let requested = cached?.pending ? cached.choice : null;
  let confirmed = null;
  let counts = null;
  let authPromise = null;
  let saving = false;
  let failed = false;
  let revision = 0;

  function render() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.reaction === selected));
      button.querySelector('.reaction-count').textContent = counts ? String(counts[button.dataset.reaction]) : '…';
    }
  }

  async function fetchCounts() {
    const snapshots = await Promise.all(choices.map((choice) => getCountFromServer(query(votes, where('choice', '==', choice)))));
    return Object.fromEntries(choices.map((choice, index) => [choice, snapshots[index].data().count]));
  }

  async function refreshCounts() {
    const currentRevision = revision;
    try {
      const currentCounts = await fetchCounts();
      if (revision === currentRevision && requested === null) counts = currentCounts;
    } catch {
      // A count failure does not prevent a reaction from being saved.
    }
    render();
  }

  function adjustCounts(from, to) {
    if (!counts || from === to) return;
    if (from) counts[from] = Math.max(0, counts[from] - 1);
    if (to) counts[to] += 1;
  }

  function authenticate() {
    if (!authPromise) {
      authPromise = (async () => {
        try {
          await setPersistence(auth, browserLocalPersistence);
        } catch {
          await setPersistence(auth, browserSessionPersistence);
        }
        const credential = await signInAnonymously(auth);
        const mine = await getDoc(doc(votes, credential.user.uid));
        confirmed = mine.exists() && choices.includes(mine.data().choice) ? mine.data().choice : null;
        if (requested === null) {
          selected = confirmed;
          writeCache(confirmed);
          render();
        }
        return credential.user.uid;
      })().catch((cause) => {
        authPromise = null;
        throw cause;
      });
    }
    return authPromise;
  }

  async function save() {
    if (saving || requested === null) return;
    saving = true;
    try {
      const uid = await authenticate();
      while (requested !== null) {
        const choice = requested;
        if (choice !== confirmed) await setDoc(doc(votes, uid), { choice });
        confirmed = choice;
        if (requested === choice) {
          requested = null;
          writeCache(choice);
        }
      }
      void refreshCounts();
    } catch {
      adjustCounts(selected, confirmed);
      selected = confirmed;
      requested = null;
      writeCache(confirmed);
      failed = true;
      void refreshCounts();
    } finally {
      saving = false;
      render();
      if (requested !== null) void save();
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const choice = button.dataset.reaction;
      if (selected === choice && !failed) return;
      adjustCounts(selected, choice);
      selected = choice;
      requested = choice;
      failed = false;
      revision += 1;
      writeCache(choice, true);
      render();
      void save();
    });
  }

  render();
  void refreshCounts();
  void authenticate().then(() => {
    if (requested !== null) void save();
  }).catch(() => {
    if (!saving) failed = true;
  });
  if (requested !== null) void save();
}
