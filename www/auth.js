// התחברות אמיתית (Firebase Auth) + שמירת התקדמות בענן (Firestore)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, signInWithPopup, signInWithCredential, signOut } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

const cfg = window.HED_FIREBASE_CONFIG;
if (cfg && cfg.apiKey && !cfg.apiKey.startsWith('PASTE')) {
  const app = initializeApp(cfg);
  const auth = getAuth(app);
  const db = getFirestore(app);
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const FA = native ? (window.Capacitor.Plugins || {}).FirebaseAuthentication : null;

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
    return s.exists() ? JSON.parse(s.data().save) : null;
  }
  async function save(uid, data) {
    await setDoc(doc(db, 'players', uid), { save: JSON.stringify(data), lvl: data.lvl || 1,
      name: (data.acct && data.acct.name) || '', updated: serverTimestamp() });
  }
  const enabled = cfg.providers || ['Google', 'Facebook'];
  window.HEDAuth = {
    ready: true, native,
    providers: native ? enabled.filter(p => p === 'Google' || p === 'Facebook') : enabled,
    signIn, load, save,
    signOut: () => { signOut(auth).catch(() => {}); if (FA) FA.signOut().catch(() => {}); },
    current: () => auth.currentUser
  };
  window.dispatchEvent(new Event('hed-auth-ready'));
}
