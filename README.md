# הד – אתר הורדה + אפליקציה לאנדרואיד

כל העלאה ל-GitHub בונה אוטומטית:
1. **אתר הורדה** עם זיהוי מכשיר (אייפון, סמסונג ואנדרואיד, Windows, מק) והתקנה כאפליקציה.
2. **קובץ APK** לאנדרואיד, שעולה לאתר בכתובת `download/hed.apk`.
3. **המשחק עצמו** בכתובת `play.html`, שמותקן כאפליקציה ועובד גם בלי אינטרנט.

---
## חלק 1 – העלאה ופרסום (חובה, פעם אחת)
1. פתח חשבון ב-github.com ← "+" ← **New repository** ← שם: `hed-game` ← **Public** ← Create.
   > ה-repository ציבורי, כי GitHub Pages בחינם עובד רק עם repository ציבורי. אין בתיקייה שום סוד:
   > מפתח החתימה נשמר בנפרד כ-Secret (שלב 2).
2. **Settings ← Secrets and variables ← Actions ← New repository secret**
   - שם: `KEYSTORE_B64`
   - תוכן: פתח את הקובץ `keystore-secret.txt` (נשלח אליך בנפרד, **לא** בתוך ה-ZIP), העתק הכול והדבק.
   - **אל תעלה את keystore-secret.txt ל-GitHub ואל תשלח אותו לאף אחד.**
3. **Settings ← Pages ← Source: GitHub Actions**.
4. בעמוד הראשי של ה-repository: **"uploading an existing file"** ← גרור את **כל** התוכן של התיקייה הזו (כולל `.github`, `site`, `www`, `scripts`, `assets`) ← **Commit changes**.
   > אם התיקייה `.github` לא עולה בגרירה: Add file ← Create new file ← כתוב בשם
   > `.github/workflows/deploy.yml` והדבק את התוכן של הקובץ.
5. לשונית **Actions**: הבנייה לוקחת בערך 10 דקות. כשמופיע ✓ ירוק, האתר באוויר:
   **`https://<שם-המשתמש-שלך>.github.io/hed-game/`**

זה הקישור ששולחים לכולם. הוא מזהה לבד מאיזה מכשיר נכנסו ומציג את ההתקנה המתאימה.

## חלק 2 – שיופיע בגוגל
1. ב-`site/robots.txt` וב-`site/sitemap.xml` החלף את `USERNAME` בשם המשתמש שלך ב-GitHub, והעלה שוב.
2. היכנס ל-**search.google.com/search-console** ← Add property ← URL prefix ← הדבק את כתובת האתר.
3. אימות: בחר "HTML tag", העתק את שורת ה-`<meta ...>`, הדבק אותה ב-`site/index.html` מתחת ל-`<title>` והעלה שוב ← Verify.
4. בתפריט **Sitemaps** הוסף `sitemap.xml` ← Submit.
   גוגל בדרך כלל מתחיל להציג אתר חדש בתוצאות תוך כמה ימים עד כמה שבועות.

## חלק 3 – מדיניות פרטיות
פתח את `site/privacy.html` והשלם את כל מה שמסומן ב-[סוגריים מרובעים]: שם, מייל ותאריך.
זה נדרש בשביל התחברות דרך Facebook ובשביל החנויות.

## חלק 4 – התחברות אמיתית (Google ו-Facebook)
1. ב-**console.firebase.google.com** צור פרויקט ← **Authentication** ← הפעל Google.
2. **Firestore Database** ← Create ← בלשונית Rules הדבק ולחץ Publish:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /players/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}
```
3. Project settings ← הוסף **Web app** ← העתק את הערכים ל-`www/firebase-config.js` במקום ה-PASTE.
4. Authentication ← Settings ← **Authorized domains** ← הוסף `<שם-המשתמש-שלך>.github.io`.
5. Project settings ← הוסף **Android app**: Package `com.hed.game`, SHA-1: `31:AB:EB:C2:0C:55:EB:ED:EB:8A:C1:58:4D:1F:ED:F4:7E:08:D8:9F` ←
   הורד את `google-services.json` ← הוסף ב-GitHub Secret בשם `GOOGLE_SERVICES_JSON` עם כל התוכן שלו.
6. העלה שוב. מעכשיו גם האתר וגם ה-APK מתחברים באמת.

**Facebook (אופציונלי):** developers.facebook.com ← צור אפליקציה עם Facebook Login ←
הפעל את Facebook ב-Firebase עם ה-App ID וה-App Secret ← הוסף את ה-redirect URI שמופיע ב-Firebase ←
הוסף פלטפורמת Android (`com.hed.game`) ← הוסף את ה-Secrets `FB_APP_ID` ו-`FB_CLIENT_TOKEN` ←
העבר את אפליקציית הפייסבוק למצב **Live**, עם קישור ל-privacy.html.

## עדכון המשחק
מחליפים את `www/index.html` בגרסה חדשה ומעלים. האתר, דף המשחק וה-APK מתעדכנים לבד.

## מה כל מכשיר מקבל
| מכשיר | איך מתקינים |
|---|---|
| אייפון ואייפד | ספארי ← שיתוף ← הוסף למסך הבית (האתר מסביר בשלבים) |
| סמסונג ואנדרואיד | כפתור "התקן" מהדפדפן, או הורדת קובץ APK |
| Windows | Chrome או Edge ← "התקן" ← נכנס לתפריט התחל |
| מק | ספארי ← קובץ ← הוסף ל-Dock, או Chrome ← "התקן" |

## אם משהו לא עובד
- הבנייה נכשלה: Actions ← הריצה האדומה ← לחץ על השלב האדום והעתק את השגיאה.
- כפתור "התקן" לא מופיע במחשב: ודא שאתה ב-Chrome או ב-Edge ושהאתר נפתח ב-https.
- התחברות Google באנדרואיד נותנת "Developer error": בדוק שה-SHA-1 ב-Firebase זהה לזה שלמעלה, ושהוספת את KEYSTORE_B64.
