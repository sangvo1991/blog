import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, browserSessionPersistence, getAuth, setPersistence, signInAnonymously } from 'firebase/auth';
import { collection, doc, getCountFromServer, getDoc, getFirestore, query, setDoc, where } from 'firebase/firestore';

const reactions = document.querySelector('.reactions');

if (reactions) {
  const buttons = [...reactions.querySelectorAll('button[data-reaction]')];
  const noteEn = reactions.querySelector('.reaction-note .lang-en');
  const noteVi = reactions.querySelector('.reaction-note .lang-vi');
  const choices = buttons.map((button) => button.dataset.reaction);
  const app = initializeApp(JSON.parse(reactions.dataset.firebaseConfig));
  const auth = getAuth(app);
  const votes = collection(getFirestore(app), 'posts', reactions.dataset.postSlug, 'reactions');
  let uid = null;
  let selected = null;
  let counts = Object.fromEntries(choices.map((choice) => [choice, 0]));
  let ready = false;
  let pending = false;
  let error = false;

  function render() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.reaction === selected));
      button.disabled = !ready || pending;
      button.querySelector('.reaction-count').textContent = ready ? String(counts[button.dataset.reaction]) : '…';
    }
    const message = error ? ['Reactions are temporarily unavailable. Please try again later.', 'Cảm nhận hiện chưa khả dụng. Hãy thử lại sau.']
      : pending ? ['Saving your reaction…', 'Đang lưu cảm nhận…']
      : selected ? ['Your reaction is counted. You can change it.', 'Đã ghi nhận cảm nhận của bạn. Bạn có thể đổi lựa chọn.']
      : ['Choose one reaction for this post.', 'Chọn một cảm nhận cho bài viết này.'];
    noteEn.textContent = message[0];
    noteVi.textContent = message[1];
  }

  async function fetchCounts() {
    const snapshots = await Promise.all(choices.map((choice) => getCountFromServer(query(votes, where('choice', '==', choice)))));
    return Object.fromEntries(choices.map((choice, index) => [choice, snapshots[index].data().count]));
  }

  async function start() {
    try {
      try {
        await setPersistence(auth, browserLocalPersistence);
      } catch {
        await setPersistence(auth, browserSessionPersistence);
      }
      const [credential, currentCounts] = await Promise.all([signInAnonymously(auth), fetchCounts()]);
      uid = credential.user.uid;
      const mine = await getDoc(doc(votes, uid));
      selected = mine.exists() && choices.includes(mine.data().choice) ? mine.data().choice : null;
      counts = currentCounts;
      ready = true;
    } catch {
      error = true;
    }
    render();
  }

  for (const button of buttons) {
    button.addEventListener('click', async () => {
      const choice = button.dataset.reaction;
      if (!ready || pending || selected === choice) return;
      pending = true;
      error = false;
      render();
      try {
        await setDoc(doc(votes, uid), { choice });
        selected = choice;
        counts = await fetchCounts();
      } catch {
        error = true;
      } finally {
        pending = false;
        render();
      }
    });
  }

  render();
  start();
}
