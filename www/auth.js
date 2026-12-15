// הד – התחברות (Firebase Auth), שמירת התקדמות בענן (Firestore) ורישום אירועים לפאנל הניהול
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js';
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, GithubAuthProvider, TwitterAuthProvider, OAuthProvider, signInWithPopup, signInWithCredential, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification, sendPasswordResetEmail, updateProfile, reload, reauthenticateWithCredential, reauthenticateWithPopup, EmailAuthProvider } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, addDoc, collection, serverTimestamp, onSnapshot } from 'https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js';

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

  // כל דרכי ההתחברות שהמשחק יודע לעבוד איתן. מה שמוצג בפועל נקבע ב-firebase-config.js (providers)
  const PROV = {
    Google: () => new GoogleAuthProvider(),
    Apple: () => { const p = new OAuthProvider('apple.com'); p.addScope('email'); p.addScope('name'); return p; },
    Facebook: () => { const p = new FacebookAuthProvider(); p.addScope('email'); return p; },
    Microsoft: () => { const p = new OAuthProvider('microsoft.com'); p.setCustomParameters({ prompt: 'select_account' }); return p; },
    GitHub: () => { const p = new GithubAuthProvider(); p.addScope('user:email'); return p; },
    X: () => new TwitterAuthProvider(),
    Yahoo: () => new OAuthProvider('yahoo.com')
  };
  const PID = { 'google.com': 'Google', 'apple.com': 'Apple', 'facebook.com': 'Facebook', 'microsoft.com': 'Microsoft', 'github.com': 'GitHub', 'twitter.com': 'X', 'yahoo.com': 'Yahoo' };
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
    const prov = PROV[name];
    if (!prov) throw new Error('provider not supported');
    return (await signInWithPopup(auth, prov())).user;
  }
  async function signUpEmail(email, pass, name, phone) {
    if (await isBlocked(email, phone)) { const e = new Error('blocked'); e.code = 'hed/blocked'; throw e; }
    const c = await createUserWithEmailAndPassword(auth, email, pass);
    try { await updateProfile(c.user, { displayName: name }); } catch (e) {}
    await sendEmailVerification(c.user);
    return c.user;
  }
  async function signInEmail(email, pass) {
    const c = await signInWithEmailAndPassword(auth, email, pass);
    if (!c.user.emailVerified) { try { await sendEmailVerification(c.user); } catch (e) {} }
    return c.user;
  }
  const provOf = u => { const d = (u && u.providerData) || []; if (d.some(p => p.providerId === 'password')) return 'password'; for (const p of d) if (PID[p.providerId]) return PID[p.providerId]; return null; };
  const authKind = () => { const u = auth.currentUser; if (!u) return null; const k = provOf(u); return k === 'password' ? 'password' : k === 'Google' ? 'google' : k ? 'oauth' : 'google'; };
  const providerName = () => { const k = provOf(auth.currentUser); return k && k !== 'password' ? k : null; };
  async function verifyIdentity(pass, email) {
    const u = auth.currentUser; if (!u) { const e = new Error('noauth'); e.code = 'hed/noauth'; throw e; }
    if (authKind() === 'password') { await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, String(pass || ''))); return true; }
    if (u.email && String(email || '').trim().toLowerCase() !== String(u.email || '').toLowerCase()) { const e = new Error('email'); e.code = 'hed/email-mismatch'; throw e; }
    const name = providerName() || 'Google';
    if (native) {
      if (!FA) throw new Error('auth plugin missing');
      if (name === 'Facebook') { const r = await FA.signInWithFacebook({ skipNativeAuth: true }); await reauthenticateWithCredential(u, FacebookAuthProvider.credential(r.credential && r.credential.accessToken)); return true; }
      const r = await FA.signInWithGoogle({ skipNativeAuth: true }); await reauthenticateWithCredential(u, GoogleAuthProvider.credential(r.credential && r.credential.idToken)); return true;
    }
    const p = PROV[name]();
    if (name === 'Google') p.setCustomParameters({ prompt: 'select_account', max_age: '0', login_hint: u.email || '' });
    else if (name === 'Microsoft') p.setCustomParameters({ prompt: 'login', login_hint: u.email || '' });
    else if (name === 'Facebook') p.setCustomParameters({ auth_type: 'reauthenticate' });
    await reauthenticateWithPopup(u, p); return true;
  }
  const resetPassword = email => sendPasswordResetEmail(auth, email);
  async function reloadUser() { if (!auth.currentUser) return null; await reload(auth.currentUser); return auth.currentUser; }
  async function resendVerify() { if (auth.currentUser) await sendEmailVerification(auth.currentUser); }
  const activeBan = b => b && (b.until == null || b.until > Date.now()) ? b : null;
  async function checkBan(uid) { try { const s = await getDoc(doc(db, 'bans', uid)); return s.exists() ? activeBan(s.data()) : null; } catch (e) { return null; } }
  let unwatch = null;
  function watchBan(uid, cb) { if (unwatch) unwatch(); unwatch = onSnapshot(doc(db, 'bans', uid), s => cb(s.exists() ? activeBan(s.data()) : null), () => {}); }
  let unEdit = null;
  function watchEdits(uid, cb) { if (unEdit) unEdit(); unEdit = onSnapshot(doc(db, 'edits', uid), s => { if (s.exists()) cb(s.data()); }, () => {}); }
  const normPhone = p => String(p || '').replace(/[^\d]/g, '').replace(/^972/, '0');
  async function isBlocked(email, phone) {
    const keys = []; if (email) keys.push('e:' + email.trim().toLowerCase()); if (phone) keys.push('p:' + normPhone(phone));
    for (const k of keys) { try { const s = await getDoc(doc(db, 'blocked', k)); if (s.exists() && activeBan(s.data())) return true; } catch (e) {} }
    return false;
  }
  async function load(uid) {
    const s = await getDoc(doc(db, 'players', uid));
    if (!s.exists() || !s.data().save) return null;
    const d = s.data(); let v = {}; try { v = JSON.parse(d.save); } catch (e) {}
    // the checked top-level numbers win over the free-form save blob
    v.lvl = d.lvl || 1; v.coins = d.coins || 0; v.gems = d.gems || 0; v.echo = d.echo || 0;
    v._cloud = { lvl: v.lvl, coins: v.coins, gems: v.gems, echo: v.echo, pt: d.pt || 0, hasEcho: 'echo' in d };
    return v;
  }
  async function save(uid, d) {
    const u = auth.currentUser, st = d.st || {};
    const stars = Object.values(d.stars || {}).reduce((a, b) => a + b, 0);
    const I = v => Math.max(0, Math.floor(Number(v) || 0));
    await setDoc(doc(db, 'players', uid), {
      save: JSON.stringify(d).slice(0, 190000), lvl: Math.min(10000, Math.max(1, I(d.lvl))), name: String((d.acct && d.acct.name) || '').slice(0, 20),
      email: String((u && u.email) || (d.acct && d.acct.email) || '').slice(0, 200), phone: String((d.acct && d.acct.phone) || '').slice(0, 20),
      provider: String((d.acct && d.acct.p) || '').slice(0, 20), anon: !!(u && u.isAnonymous), platform: String(platform).slice(0, 30),
      pt: I(d.pt), games: I(st.games), wins: I(st.wins), fails: I(st.fails),
      orbs: I(st.orbs), near: I(st.near), stars: I(stars), coins: I(d.coins), gems: I(d.gems),
      skins: I((d.skins || []).length), created: I(d.created), flag: d.flag ? 1 : 0,
      echo: I(d.echo), editRev: I(d.editRev),
      updated: serverTimestamp()
    }, { merge: true }).catch(e => { if (e && e.code === 'permission-denied') window.dispatchEvent(new CustomEvent('hed-save-denied')); throw e; });
  }
  function track(type) {
    try { addDoc(collection(db, 'events'), { type, platform, page: 'game', ts: serverTimestamp() }).catch(() => {}); } catch (e) {}
  }
  const enabled = cfg.providers || ['Google'];
  window.HEDAuth = {
    ready: true, native, platform,
    providers: native ? enabled.filter(p => p === 'Google' || p === 'Facebook') : enabled,
    checkBan, watchBan, watchEdits, isBlocked, authKind, providerName, verifyIdentity, signIn, signUpEmail, signInEmail, resetPassword, reloadUser, resendVerify, load, save, track,
    signOut: () => { signOut(auth).catch(() => {}); if (FA) FA.signOut().catch(() => {}); },
    current: () => auth.currentUser
  };
  window.dispatchEvent(new Event('hed-auth-ready'));
  let first = true;
  onAuthStateChanged(auth, u => {
    if (!u) return;
    if (first) { first = false; try { if (!sessionStorage.getItem('hed_open')) { sessionStorage.setItem('hed_open', '1'); track('play_open'); } } catch (e) {} }
    window.dispatchEvent(new Event('hed-auth-user'));
  });
}
