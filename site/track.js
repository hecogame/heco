// הד – רישום אירועים מהאתר (כניסות, הורדות, התקנות) לפאנל הניהול. בלי מידע אישי.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getFirestore, addDoc, collection, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';
const cfg = window.HED_FIREBASE_CONFIG;
if (cfg && cfg.apiKey && !cfg.apiKey.startsWith('PASTE')) {
  const db = getFirestore(initializeApp(cfg, 'track'));
  const ua = navigator.userAgent;
  const os = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/i.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : 'other';
  const send = type => { try { addDoc(collection(db, 'events'), { type, platform: os, page: 'site', ts: serverTimestamp() }).catch(() => {}); } catch (e) {} };
  window.hedTrack = send;
  (window.hedQ || []).forEach(send);
  try { if (!sessionStorage.getItem('hed_visit')) { sessionStorage.setItem('hed_visit', '1'); send('visit'); } } catch (e) { send('visit'); }
}
