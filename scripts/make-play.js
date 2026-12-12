// יוצר את site/play.html מתוך המשחק (www/index.html) ומוסיף לו התקנה כאפליקציה ועבודה בלי אינטרנט
const fs = require('fs');
let h = fs.readFileSync('www/index.html', 'utf8');
const tags = `<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#12071a">
<link rel="icon" href="img/favicon.png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="הד">
<script>if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})</script>`;
h = h.replace('</head>', tags + '\n</head>');
fs.writeFileSync('site/play.html', h);
console.log('site/play.html ready');
