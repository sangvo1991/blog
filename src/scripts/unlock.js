import DOMPurify from 'dompurify';
import { expandYouTubeEmbeds, renderMarkdownSource } from '../lib/youtube.mjs';

const form = document.querySelector('#unlock-form');
const status = document.querySelector('#unlock-status');
const loading = document.querySelector('#decrypt-loading');
const panels = [...document.querySelectorAll('.encrypted-panel')];
const ANIMATION_MS = 200;
let unlocking = false;

function bytesFromBase64(value) {
  const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function decryptPanel(payloadText, secret) {
  const payload = JSON.parse(new TextDecoder().decode(bytesFromBase64(payloadText)));
  if (payload.v !== 1 || payload.alg !== 'AES-GCM' || payload.kdf !== 'PBKDF2-SHA256' || payload.iter !== 200000) {
    throw new Error('Unsupported encrypted content');
  }
  const secretKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: bytesFromBase64(payload.salt), iterations: payload.iter, hash: 'SHA-256' },
    secretKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt']
  );
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytesFromBase64(payload.nonce) }, key, bytesFromBase64(payload.ciphertext));
  return new TextDecoder().decode(plaintext);
}

async function unlock(secret) {
  if (!form || !status || unlocking) return;
  unlocking = true;
  form.querySelector('button').disabled = true;
  if (loading) loading.hidden = false;
  panels.forEach((panel) => panel.classList.add('is-decrypting'));
  status.textContent = document.documentElement.lang === 'vi' ? 'Đang mở khóa…' : 'Unlocking…';
  try {
    const [result] = await Promise.allSettled([
      Promise.all(panels.map((panel) => decryptPanel(panel.dataset.payload, secret))),
      new Promise((resolve) => setTimeout(resolve, ANIMATION_MS)),
    ]);
    if (result.status === 'rejected') throw result.reason;
    const markdown = result.value;
    for (let index = 0; index < panels.length; index++) {
      const panel = panels[index];
      const content = panel.querySelector('.decrypted-content');
      content.innerHTML = expandYouTubeEmbeds(DOMPurify.sanitize(renderMarkdownSource(markdown[index])));
      content.hidden = false;
      panel.classList.add('is-unlocked');
    }
    status.textContent = document.documentElement.lang === 'vi' ? 'Đã mở khóa.' : 'Unlocked.';
    form.querySelector('input').value = '';
    form.closest('.unlock-box').hidden = true;
  } catch {
    document.documentElement.dataset.urlSecret = 'false';
    status.textContent = document.documentElement.lang === 'vi' ? 'Mật khẩu không đúng hoặc nội dung bị lỗi.' : 'Incorrect secret or damaged content.';
  } finally {
    if (loading) loading.hidden = true;
    panels.forEach((panel) => panel.classList.remove('is-decrypting'));
    form.querySelector('button').disabled = false;
    unlocking = false;
  }
}

form?.addEventListener('submit', (event) => {
  event.preventDefault();
  unlock(new FormData(form).get('secret'));
});

const initialSecret = window.__initialSecret;
window.__initialSecret = null;
if (initialSecret) unlock(initialSecret);
