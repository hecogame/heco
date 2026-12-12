// הדבק כאן את ההגדרות מ-Firebase Console → Project settings → Your apps → Web app → SDK setup and configuration → Config
window.HED_FIREBASE_CONFIG = {
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE.firebaseapp.com",
  projectId: "PASTE",
  storageBucket: "PASTE.firebasestorage.app",
  messagingSenderId: "PASTE",
  appId: "PASTE"
};
// אילו כפתורי התחברות להציג (Google, Facebook, Microsoft, Apple). באפליקציית אנדרואיד עובדים Google ו-Facebook.
window.HED_FIREBASE_CONFIG.providers = ["Google", "Facebook"];
