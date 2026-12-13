(function(){
var LANGS=[['en','English'],['he','עברית'],['es','Español'],['fr','Français'],['de','Deutsch'],['ru','Русский'],['ar','العربية']];
var RTL={he:1,ar:1,ur:1,fa:1},VER='1';
var L='en';try{L=localStorage.getItem('hed_lang')||'en'}catch(e){}
if(!LANGS.some(function(x){return x[0]===L}))L='en';
var D=null;
if(L==='en')D=window.HED_EN||{};
else if(L!=='he'){try{var c=JSON.parse(localStorage.getItem('hed_dict_'+L)||'null');if(c&&c.v===VER)D=c.d}catch(e){}
  if(!D)D=window.HED_EN||{};
  var base=(window.HED_LANG_BASE||'lang/');
  fetch(base+L+'.json?v='+VER).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){var had=false;try{var c=JSON.parse(localStorage.getItem('hed_dict_'+L)||'null');had=c&&c.v===VER;localStorage.setItem('hed_dict_'+L,JSON.stringify({v:VER,d:d}))}catch(e){}
    if(!had){try{if(!sessionStorage.getItem('hed_lr')){sessionStorage.setItem('hed_lr','1');location.reload();return}}catch(e){}D=d;HEDI.redo()}}).catch(function(){});
}
var HEB=/[֐-׿]/,NUM=/\d[\d,.]*/g;
var SPLIT=/(\d[\d,.:]*|[A-Za-z][\w.@\-\/]*|[\s]*[·•|()\[\]"“”«»!?:;,\.\-–—+×%₪$\/\\…✓✕★💎🔒👀🔥⚡💬]+[\s]*|^\s+|\s+$)/;
function lookup(k){return D&&Object.prototype.hasOwnProperty.call(D,k)?D[k]:null}
function full(t){var nums=[];var k=t.replace(/\s+/g,' ').trim().replace(NUM,function(m){nums.push(m);return '{'+(nums.length-1)+'}'});var v=lookup(k);if(v==null)return null;
  var lead=t.match(/^\s*/)[0],trail=t.match(/\s*$/)[0];return lead+v.replace(/\{(\d+)\}/g,function(_,i){return nums[+i]!=null?nums[+i]:''})+trail}
function words(seg){var w=seg.split(' '),out=[],i=0;while(i<w.length){var done=false;for(var j=w.length;j>i;j--){var k=w.slice(i,j).join(' ');var v=lookup(k);if(v!=null){out.push(v);i=j;done=true;break}}if(!done){out.push(w[i]);i++}}return out.join(' ')}
function fine(core){var parts=core.split(SPLIT);for(var i=0;i<parts.length;i++){var p=parts[i];if(!p||!HEB.test(p))continue;var c=p.trim();var v=lookup(c);if(v==null)v=full(c);if(v==null)v=words(c);parts[i]=p.replace(c,v)}return parts.join('')}
function piece(p){var core=p.trim();if(!core||!HEB.test(core))return p;var v=lookup(core);if(v==null)v=full(core);
  if(v==null){var m=core.match(/^([\s\S]*?)([.!?…:,]*)$/);if(m&&m[2]){var v2=lookup(m[1]);if(v2==null)v2=full(m[1]);if(v2!=null)v=v2+m[2]}}
  if(v==null)v=fine(core);return p.replace(core,v)}
function tr(t){if(L==='he'||t==null)return t;t=String(t);if(!HEB.test(t))return t;var f=full(t);if(f!=null)return f;
  var parts=t.split(/(\s*["“”«»·|]\s*)/);for(var i=0;i<parts.length;i++){if(parts[i]&&HEB.test(parts[i]))parts[i]=piece(parts[i])}
  var r=parts.join('');if(window.HEDI_MISS&&HEB.test(r))HEDI_MISS(t);return r}
function skip(e){return !e||e.tagName==='SCRIPT'||e.tagName==='STYLE'||(e.closest&&e.closest('[translate=no]'))}
function node(n){if(n.nodeType===3){if(skip(n.parentNode))return;var v=n.nodeValue;if(v&&HEB.test(v)){var t=tr(v);if(t!==v)n.nodeValue=t}return}
  if(n.nodeType!==1)return;if(n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
  ['aria-label','placeholder','title','alt'].forEach(function(a){var v=n.getAttribute&&n.getAttribute(a);if(v&&HEB.test(v)){var t=tr(v);if(t!==v)n.setAttribute(a,t)}});
  var w=document.createTreeWalker(n,5,{acceptNode:function(z){var pn=z.nodeType===3?z.parentNode:z;return skip(pn)?2:1}}),x;while((x=w.nextNode())){if(x.nodeType===3){var v2=x.nodeValue;if(v2&&HEB.test(v2)){var t2=tr(v2);if(t2!==v2)x.nodeValue=t2}}else if(x!==n){['aria-label','placeholder','title','alt'].forEach(function(a){var v3=x.getAttribute(a);if(v3&&HEB.test(v3)){var t3=tr(v3);if(t3!==v3)x.setAttribute(a,t3)}})}}}
var LOCMAP={'zh-CN':'zh-CN','zh-TW':'zh-TW',fil:'fil-PH',no:'nb-NO'};
window.HEDI={lang:L,langs:LANGS,rtl:!!RTL[L],loc:LOCMAP[L]||L,tr:tr,node:node,
  set:function(code){try{localStorage.setItem('hed_lang',code)}catch(e){}
    if(code==='en'||code==='he'){location.reload();return}
    var done=function(){location.reload()};var tm=setTimeout(done,6000);
    fetch((window.HED_LANG_BASE||'lang/')+code+'.json?v='+VER).then(function(r){return r.json()}).then(function(d){try{localStorage.setItem('hed_dict_'+code,JSON.stringify({v:VER,d:d}))}catch(e){}clearTimeout(tm);done()}).catch(function(){clearTimeout(tm);done()})},
  redo:function(){node(document.documentElement);if(document.title)document.title=tr(document.title)},
  skin:function(fx,col){if(L==='he')return fx+' '+col;var p=lookup('SKIN_PATTERN')||'{c} {e}';return p.replace('{c}',tr(col)).replace('{e}',tr(fx))}};
document.documentElement.lang=L;document.documentElement.dir=RTL[L]?'rtl':'ltr';
if(L!=='he'){
  var C=CanvasRenderingContext2D.prototype;['fillText','strokeText','measureText'].forEach(function(f){var o=C[f];var nf=function(t){if(typeof t==='string'&&HEB.test(t)){arguments[0]=tr(t);if(!RTL[L]&&f!=='measureText')this.direction='ltr';if(f!=='measureText'&&arguments[3]==null&&this.canvas){var sc=this.getTransform?this.getTransform().a:1;var mw=this.canvas.width*0.92/(sc||1);if(C.measureText.__o.call(this,arguments[0]).width>mw)arguments[3]=mw}}return o.apply(this,arguments)};nf.__o=o;C[f]=nf});
  new MutationObserver(function(ms){for(var i=0;i<ms.length;i++){var m=ms[i];if(m.type==='characterData')node(m.target);else if(m.type==='attributes')node(m.target);else for(var j=0;j<m.addedNodes.length;j++)node(m.addedNodes[j])}})
   .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder','title','alt']});
  document.addEventListener('DOMContentLoaded',function(){HEDI.redo()});HEDI.redo();
}
})();
