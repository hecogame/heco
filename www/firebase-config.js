// הגדרות Firebase של המשחק "הד" (פרויקט heco). המפתחות האלה ציבוריים מטבעם; האבטחה נעשית בכללי ה-Firestore.
window.HED_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCqZ8QsVl86HWV2ixMWkdXAsSV6FdRL6u8",
  authDomain: "heco-e64fb.firebaseapp.com",
  projectId: "heco-e64fb",
  storageBucket: "heco-e64fb.firebasestorage.app",
  messagingSenderId: "867205682919",
  appId: "1:867205682919:web:65112f956d4c9e8f3bf442"
};
// כפתורי ההתחברות שמוצגים במשחק. אפשרויות: Google, Apple, Facebook, Microsoft, GitHub, X, Yahoo.
// מוסיפים שם לרשימה רק אחרי שהספק הופעל ב-Firebase (Authentication > Sign-in method), אחרת הכפתור יחזיר שגיאה.
window.HED_FIREBASE_CONFIG.providers = ["Google"];
