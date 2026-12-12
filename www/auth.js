// הד – התחברות (Firebase Auth), שמירת התקדמות בענן (Firestore) ורישום אירועים לפאנל הניהול
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, signInWithPopup, signInWithCredential, signInAnonymously, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, addDoc, collection, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

const cfg = window.HED_FIREBASE_CONFIG;
if (cfg && cfg.apiKey && !cfg.apiKey.startsWith('PASTE')) {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const FA = native ? (window.Capacitor.Plugins || {}).FirebaseAuthentication : null;

  const ua = navigator.userAgent;
  const os = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'ios'
    : /Android/i.test(ua) ? 'android' : /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'mac' : 'other';
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  const platform = native ? os + '-app' : standalone ? os + '-installed' : os + '-browser';

  async function signIn(name) {
    if (native) {
      if (!FA) throw new Error('auth plugin missing');
      let cred;
      if (name === 'Google') {
        const r = await FA.signInWithGoogle({ skipNativeAuth: true });
        cred = GoogleAuthProvider.credential(r.credential && r.credential.idToken);
      } else if (name === 'Facebook') {
        const r = await FA.signInWithFacebook({ skipNativeAuth: true });
        cred = FacebookAuthProvider.credential(r.credential && r.credential.accessToken);
      } else throw new Error('provider not supported');
      return (await signInWithCredential(auth, cred)).user;
    }
    const prov = { Google: () => new GoogleAuthProvider(), Facebook: () => new FacebookAuthProvider(),
      Microsoft: () => new OAuthProvider('microsoft.com'), Apple: () => new OAuthProvider('apple.com') }[name];
    if (!prov) throw new Error('provider not supported');
    return (await signInWithPopup(auth, prov())).user;
  }
  async function load(uid) {
    const s = await getDoc(doc(db, 'players', uid));
    return s.exists() && s.data().save ? JSON.parse(s.data().save) : null;
  }
  async function save(uid, d) {
    const u = auth.currentUser, st = d.st || {};
    const stars = Object.values(d.stars || {}).reduce((a, b) => a + b, 0);
    await setDoc(doc(db, 'players', uid), {
      save: JSON.stringify(d), lvl: d.lvl || 1, name: (d.acct && d.acct.name) || '',
      provider: (d.acct && d.acct.p) || 'אורח', anon: !!(u && u.isAnonymous), platform,
      pt: Math.round(d.pt || 0), games: st.games || 0, wins: st.wins || 0, fails: st.fails || 0,
      orbs: st.orbs || 0, near: st.near || 0, stars, coins: d.coins || 0, gems: d.gems || 0,
      skins: (d.skins || []).length, created: d.created || null,
      updated: serverTimestamp()
    }, { merge: true });
  }
  function track(type) {
    try { addDoc(collection(db, 'events'), { type, platform, page: 'game', ts: serverTimestamp() }).catch(() => {}); } catch (e) {}
  }
  const enabled = cfg.providers || ['Google'];
  window.HEDAuth = {
    ready: true, native, platform,
    providers: native ? enabled.filter(p => p === 'Google' || p === 'Facebook') : enabled,
    signIn, load, save, track,
    signOut: () => { signOut(auth).then(() => signInAnonymously(auth)).catch(() => {}); if (FA) FA.signOut().catch(() => {}); },
    current: () => auth.currentUser
  };
  window.dispatchEvent(new Event('hed-auth-ready'));
  let first = true;
  onAuthStateChanged(auth, u => {
    if (!u) { signInAnonymously(auth).catch(() => {}); return; }
    if (first) { first = false; try { if (!sessionStorage.getItem('hed_open')) { sessionStorage.setItem('hed_open', '1'); track('play_open'); } } catch (e) {} }
    window.dispatchEvent(new Event('hed-auth-user'));
  });
}
