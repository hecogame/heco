// מכין את פרויקט האנדרואיד: מסך לאורך, התחברות Google/Facebook, google-services.json
const fs = require('fs');
const fb = process.env.FB_APP_ID, tok = process.env.FB_CLIENT_TOKEN, gs = process.env.GOOGLE_SERVICES_JSON;

const mf = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(mf, 'utf8');
m = m.replace('<activity', '<activity android:screenOrientation="portrait"');

if (gs) {
  fs.writeFileSync('android/app/google-services.json', gs);
  const v = 'android/variables.gradle';
  let add = '\n    rgcfaIncludeGoogle = true\n    androidxCredentialsVersion = "1.3.0"';
  if (fb) add += '\n    rgcfaIncludeFacebook = true';
  fs.writeFileSync(v, fs.readFileSync(v, 'utf8').replace(/ext\s*\{/, x => x + add));
  console.log('Login enabled: Google' + (fb ? ' + Facebook' : ''));
} else {
  console.warn('No GOOGLE_SERVICES_JSON secret: building without real login');
}

if (gs && fb) {
  m = m.replace(/<application([^>]*)>/, `<application$1>
        <meta-data android:name="com.facebook.sdk.ApplicationId" android:value="@string/facebook_app_id"/>
        <meta-data android:name="com.facebook.sdk.ClientToken" android:value="@string/facebook_client_token"/>
        <activity android:name="com.facebook.FacebookActivity" android:configChanges="keyboard|keyboardHidden|screenLayout|screenSize|orientation"/>
        <activity android:name="com.facebook.CustomTabActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.VIEW"/>
                <category android:name="android.intent.category.DEFAULT"/>
                <category android:name="android.intent.category.BROWSABLE"/>
                <data android:scheme="@string/fb_login_protocol_scheme"/>
            </intent-filter>
        </activity>`);
  const sx = 'android/app/src/main/res/values/strings.xml';
  fs.writeFileSync(sx, fs.readFileSync(sx, 'utf8').replace('</resources>',
    `    <string name="facebook_app_id">${fb}</string>\n    <string name="fb_login_protocol_scheme">fb${fb}</string>\n    <string name="facebook_client_token">${tok || ''}</string>\n</resources>`));
}
fs.writeFileSync(mf, m);
