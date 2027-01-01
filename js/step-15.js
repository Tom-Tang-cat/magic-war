
(function(){"use strict";const O="gojo yuji higuruma kashimo toji hakari yuta ryomen jogo mahito megumi megumi_maho geto naoya miwa todo uraume yuki choso ishigori".split(" "),b=[[],["gojo"],["yuji","megumi","yuta","miwa","todo","hakari","megumi_maho"],["higuruma","kashimo","naoya","yuki","choso","ishigori"],["ryomen","toji","geto","uraume"],["jogo","mahito"]],d="kd ku td tu ks ax hold tap yrtap emote".split(" "),M=[null,"left","right","jump","blink","atk","q","e","f","r","tdswap","A","B","domain"],a=Number.isSafeInteger;function o(t){if(!t)throw Error("film")}function k(t,m,n){o(t&&t.version===1&&a(m)&&m>=1&&m<=5&&a(n)&&n>=0&&n<=16776199&&t.board===m&&t.raw===n);const h=1001*600*27,c=n>=h?b[m][(n-h)%7]:O[n%27];o(c&&b[m].includes(c));const{seed:g,frames:e,hp:y,inputs:l,diff:C,skin:w,manual:K,simple:S,bgm:p}=t;o(a(g)&&(g|0)===g&&a(e)&&e>0&&e<36e3),o(["megumi","miwa","uraume","yorozu","abyss"].includes(C)&&["","summer","gojoCat","youth","yukata","maoniang","naoko","yunyi","uraumeWinter"].includes(w)),o(typeof K=="boolean"&&typeof S=="boolean"&&a(p)&&p>=-1&&p<=512),o(Array.isArray(y)&&y.length===Math.floor(e/300)*3&&y.every((s,u)=>a(s)&&(u%3?Math.abs(s)<1e7:s===(u/3+1)*300))),o(Array.isArray(l)&&l.length%4===0&&l.length<=48e3);let j=0,v=0;const _=[];for(let s=0;s<l.length;s+=4){const u=l[s],i=l[s+1],r=l[s+2],f=l[s+3];if(o(a(u)&&u>=j&&u>=1&&u<=e+1&&a(i)&&i>=0&&i<d.length&&a(r)&&a(f)),v=u===j?v+1:1,o(v<=96),j=u,i<5){const q=i===2||i===3;o((r>=1&&r<=9||q&&(r===10||r===13))&&(f===0||i===4&&f===1))}else o(i===9?(r===11||r===12)&&f>=0&&f<4096:r===0&&(f===0||i===5&&Math.abs(f)===1||i===6&&f===1));_.push({f:u,t:d[i],a:M[r],v:f})}return{seed:g,frames:e,hp:y,ev:_,capped:!1,cfg:{charKey:c==="megumi_maho"?"megumi":c,diff:C,storySkin:w,simpleClash:S,aimMode:K?"manual":"auto",bgm:p,bgmCaptured:!0}}}function A(t,m,n){o(t&&!t.capped);const h=t.cfg,c=[];for(const e of t.ev){if(e.t==="cfg"){o(!e.v);continue}e.a==="trainReset"||e.a==="restart"||/^emote/.test(e.a)||c.push(e.f,d.indexOf(e.t),M.indexOf(e.a),e.v)}const g={version:1,board:m,raw:n,seed:t.seed,frames:t.frames,hp:t.hp,inputs:c,diff:h.diff,skin:h.storySkin||"",manual:h.aimMode==="manual",simple:!!h.simpleClash,bgm:h.bgm|0};return o(k(g,m,n).cfg.charKey===h.charKey),g}typeof window=="undefined"?module.exports={pack:A,unpack:k}:window.MonthFilm={pack:A,unpack:k}})();

;
(function(){"use strict";var J="data:text/javascript,void 0",Z="idle",re=null,m=!1,B=!1,N={orientation:"",viewport:null,safeArea:null,immersive:!1},U=null;function F(){return!!(window.toy&&(typeof window.toy.setContainerMode=="function"||typeof window.toy.onContainerChange=="function"||typeof window.toy.getContainerState=="function"))}function q(){return re||(re=new Promise(function(b){var E=!1;function P(A){E||(E=!0,Z=A,b(A))}function $(){if(Q(),typeof window.toy.setContainerMode!="function"){P("unsupported");return}Promise.resolve().then(function(){return!window.toy.isSupport||window.toy.isSupport("setContainerMode")}).then(function(A){P(A?"ready":"unsupported")}).catch(function(){P("unsupported")})}if(F()){$();return}if(location.protocol==="file:"||location.protocol==="about:"){P("unsupported");return}try{var xe=document.querySelector('script[src="'+J+'"]'),Y=xe||document.createElement("script");Y.addEventListener("load",function(){F()?$():P("unsupported")}),Y.addEventListener("error",function(){P("unsupported")}),xe||(Y.crossOrigin="anonymous",Y.src=J,Y.async=!0,document.head.appendChild(Y))}catch(A){P("unsupported");return}setTimeout(function(){P("unsupported")},5e3)}),re)}var D=0;function _(b){if(b&&(D++,b.orientation&&(N.orientation=b.orientation),b.viewport&&(N.viewport=b.viewport),b.safeArea&&(N.safeArea=b.safeArea),typeof b.immersive=="boolean"&&(N.immersive=b.immersive),!U&&window.__fitCanvasBox&&window.__fitCanvasBox(),U))try{U(N)}catch(E){}}function V(){var b=window.toy,E=++D;!b||typeof b.getContainerState!="function"||Promise.resolve().then(function(){return b.getContainerState()}).then(function(P){E===D&&_(P)}).catch(function(){})}function Q(){if(V(),!m&&!(!F()||typeof window.toy.onContainerChange!="function"))try{window.toy.onContainerChange(_),m=!0}catch(b){}}function G(b){try{var E=window.toy.setContainerMode(b);return E&&E.catch&&E.catch(function(){}),!0}catch(P){return!1}}function ce(){B||(B=!0,q().then(function(b){if(b!=="ready"){B=!1;return}G({orientation:"landscape",immersive:!0}),m||setTimeout(V,350)}))}function we(){B&&(B=!1,Z==="ready"&&G({orientation:"auto"}))}function ze(){ce()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",ze,{once:!0}):ze(),window.addEventListener("pagehide",function(){we()},!0),window.addEventListener("pageshow",function(b){b.persisted&&(ce(),V())}),window.addEventListener("resize",function(){m||V()}),window.ToyScreen={enter:ce,exit:we,get:function(){return N},status:function(){return Z},onChange:function(b){U=b},active:function(){return Z==="ready"}}})(),(function(){"use strict";const J="data:text/javascript,void 0",Z=[{id:1,name:"五条悟",keys:["gojo"]},{id:2,name:"高专",keys:["yuji","megumi","yuta","miwa","todo","hakari"]},{id:3,name:"咒术师",keys:["higuruma","kashimo","naoya","yuki","choso","ishigori"]},{id:4,name:"诅咒师",keys:["ryomen","toji","geto","uraume"]},{id:5,name:"咒灵",keys:["jogo","mahito"]}],re={},m={};for(const t of Z){re[t.id]=t.name;for(const r of t.keys)m[r]=t.id}const B=1;function N(t){return m[t==="megumi_maho"?"megumi":t]||2}function U(t){return re[t]||""}function F(t){for(const r of Z)if(r.id===t)return r.keys;return[]}const q=27,D=600,_=599,V=1001*D*q,Q=[[],["gojo"],["yuji","megumi","yuta","miwa","todo","hakari","megumi_maho"],["higuruma","kashimo","naoya","yuki","choso","ishigori"],["ryomen","toji","geto","uraume"],["jogo","mahito"]];function G(t){return(t.score>1e3&&t.secs>=250?"约":"")+Fe(t.secs)}const ce=12e4,we=3e4;function ze(t,r){try{const n=String(t||"");if(n==="file:"||n!=="http:"&&n!=="https:")return!0;const o=String(r||"");return o?o==="localhost"||o==="127.0.0.1"||o==="::1"||o==="[::1]"||/^10\./.test(o)||/^192\.168\./.test(o)||/^172\.(1[6-9]|2\d|3[01])\./.test(o)||/\.local$/.test(o):!0}catch(n){return!1}}const b=ze(location.protocol,location.hostname),E=["gojo","yuji","higuruma","kashimo","toji","hakari","yuta","ryomen","jogo","mahito","megumi","megumi_maho","geto","naoya","miwa","todo","uraume","yuki","choso","ishigori"],P={gojo:"五条悟",yuji:"虎杖悠仁",higuruma:"日车宽见",kashimo:"鹿紫云一",toji:"伏黑甚尔",hakari:"秤 金次",yuta:"乙骨忧太",ryomen:"两面宿傩",jogo:"漏 瑚",mahito:"真 人",megumi:"伏黑惠",megumi_maho:"伏黑惠",geto:"夏油杰",naoya:"禅院直哉",miwa:"三轮霞",todo:"东堂葵",uraume:"里梅",yuki:"九十九由基",choso:"胀相",ishigori:"石流龙"},$=[["day","日榜"],["week","周榜"],["month","月榜"]],xe={day:"日榜",week:"周榜",month:"月榜"},Y={day:"本日",week:"本周",month:"本月"};let A="idle",X=null,R=null,z=!1,M=!1;const l={open:!1,board:B,charKey:"",period:"day",loading:!1,error:"",rows:[],mine:null,cache:{},notice:"",champ:{},preview:!1,previewMe:{}};function ae(){return l.mine}const x=t=>document.getElementById(t);function C(t){return String(t==null?"":t).replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function Re(t){return t?t.indexOf("//")===0?"https:"+t:String(t).replace(/^http:\/\//i,"https://"):""}function Le(t){const n='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2b2244"/><text x="32" y="43" font-size="30" font-family="sans-serif" fill="#a99ae0" text-anchor="middle">'+(Array.from(String(t||"B").trim())[0]||"B").replace(/[&<>"']/g,"")+"</text></svg>";return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(n)}function le(t){t.onerror=null,t.src=Le(t.getAttribute("data-n")||"B")}function Fe(t){const r=Math.max(0,Math.round(t||0)),n=Math.floor(r/60),o=r%60;return(n<10?"0":"")+n+":"+(o<10?"0":"")+o}function ve(t,r,n){return new Promise((o,d)=>{let s=!1;const c=setTimeout(()=>{s||(s=!0,d(new Error(n+" 超时")))},r);Promise.resolve(t).then(p=>{s||(s=!0,clearTimeout(c),o(p))},p=>{s||(s=!0,clearTimeout(c),d(p))})})}function ee(t,r,n,o){let d=E.indexOf(o===!0?"megumi_maho":n);(d<0||d>=q)&&(d=0);const s=Math.max(0,Math.min(1250,Math.round(t||0))),c=Math.max(0,Math.min(_,Math.round(r||0)));if(s>1e3){const p=E[d],k=Q[N(p)].indexOf(p);if(k<0||k>=7)throw Error("未配置高分榜角色："+p);const g=c<250?c:250+Math.floor((c-250)/5);return V+((s-1001)*320+319-g)*7+k}return(s*D+(_-c))*q+d}function Pe(t,r){const n=Math.round(Number(t)||0);if(n>=V){const k=n-V,g=Math.floor(k/7),w=319-g%320,T=(Q[r]||[])[k%7],Se=T==="megumi_maho",K=1001+Math.floor(g/320),h=w<250?w:250+(w-250)*5;return K>1250||!T?{raw:n,score:0,secs:0,charKey:"",maho:!1,bad:!0}:{raw:n,score:K,secs:h,charKey:Se?"megumi":T,maho:Se,bad:!1}}if(n<0)return{raw:n,score:0,secs:0,charKey:"",maho:!1,bad:!0};const o=n%q,d=Math.floor(n/q),s=Math.floor(d/D),c=_-d%D,p=E[o]||"";return p==="megumi_maho"?{raw:n,score:s,secs:c,charKey:"megumi",maho:!0,bad:!1}:{raw:n,score:s,secs:c,charKey:p,maho:!1,bad:!1}}function de(){return!!(window.toy&&typeof window.toy.getRankList=="function")}function Ce(){return A==="offline"&&de()&&(X=null,A="idle"),X||(A="loading",X=new Promise(t=>{let r=!1;const n=c=>{r||(r=!0,A=c,t(c))},o=()=>{if(!de()){n("offline");return}ve(Promise.resolve().then(()=>!window.toy.isSupport||window.toy.isSupport("getRankList")),2500,"isSupport").then(c=>n(c?"ready":"offline")).catch(()=>n("offline"))};if(de()){o();return}if(b){n("offline");return}const d=document.querySelector('script[src="'+J+'"]'),s=d||document.createElement("script");s.addEventListener("load",o),s.addEventListener("error",()=>n("offline")),d||(s.crossOrigin="anonymous",s.src=J,s.async=!0,document.head.appendChild(s)),setTimeout(()=>n("offline"),4500)}),X)}async function ie(t,r){if(await Ce()!=="ready"){if(r)throw Error("sdk");return null}if(R&&!t)return R;try{const o=await ve(window.toy.getUserProfile(),1e4,"getUserProfile");if(!o||!o.nickname&&!o.toyOpenId&&!o.avatar)throw o||{};return R={nickname:o.nickname||"",avatar:Re(o.avatar)},o.toyOpenId&&window.dispatchEvent(new Event("xxjz-title-authorized")),i(),R}catch(o){if(r)throw o;return null}}function Ie(){const t=[["宿傩的刀",1e3,96,"gojo"],["六眼无双",986,118,"gojo"],["天上天下",940,132,"gojo"],["无量空处",905,176,"gojo"],["苍与赫",862,205,"gojo"],["茈之贯穿",820,233,"gojo"],["虎杖本人",978,105,"yuji"],["黑闪连击",921,148,"yuji"],["迳庭拳",855,190,"yuji"],["乙骨忧太",962,124,"yuta"],["纯爱大炮",900,167,"yuta"],["诅咒之王",990,101,"ryomen"],["伏魔御厨子",934,142,"ryomen"],["雷神降临",948,113,"kashimo"],["穿雷残影",886,158,"kashimo"],["天与暴君",915,129,"toji"],["咒具使",848,181,"toji"],["坐杀博徒",872,163,"hakari"],["领域展开",815,211,"hakari"],["诛伏赐死",838,195,"higuruma"],["所有人回来",772,246,"higuruma"],["盖棺铁围山",954,109,"jogo"],["火山咒灵",897,155,"jogo"],["极之番·陨",843,188,"jogo"],["无为转变",926,137,"mahito"],["自闭圆顿裹",806,218,"mahito"]];return t.sort((r,n)=>n[1]-r[1]),t.map((r,n)=>({board:N(r[3]),rank:n+1,raw:ee(r[1],r[2],r[3]),score:r[1],secs:r[2],charKey:r[3],nickname:r[0],avatar:""}))}const $e=["六眼","无量","苍","赫","茈","狱门疆","伏魔","御厨子","黑闪","迳庭","纯爱","雷影","火山","无为","自闭","天与","坐杀","诛伏","盖棺","反转","领域","宿傩","五条","虎杖","乙骨","秤","甚尔","夏油","鹿紫","日车"],rt=["的刀","无双","残影","使","本人","降临","展开","大炮","之拳","领域","爆","一闪","打工人","不睡觉"],Je=["伏魔御厨子·领域展开全程无伤通关","东京都立咒术高等专门学校二年生"],ue={},Me={},ne={},Te={},W={};let se=0,oe=0;const je="排行榜访问频繁，请稍后再试",fe=t=>Number(t&&t.code)===307044,I=(t,r=Date.now())=>{const n=new Date(r+288e5),o=Math.floor(n.getTime()/864e5);return t==="month"?n.getUTCFullYear()*12+n.getUTCMonth():t==="week"?Math.floor((o+3)/7):o},pe=(t,r,n=ce)=>t&&t.window===I(r)&&Date.now()-t.at<n;async function ke(t,r,n){if(Date.now()<se)throw Object.assign(new Error(je),{code:307044});try{const o=await ve(t(),r,n);return Date.now()>=se&&(oe=0),o}catch(o){throw fe(o)&&Date.now()>=se&&(oe=Math.min(oe+1,4),se=Date.now()+15e3*Math.pow(2,oe-1)+Math.random()*5e3),o}}function Ue(t,r,n,o,d){const s=t[r];if(!o&&pe(s,n))return Promise.resolve(s.value);const c=r+":"+I(n);if(ue[c])return ue[c];const p=I(n),k=d().then(g=>(t[r]={at:Date.now(),window:p,value:g},g));return ue[c]=k.then(g=>(delete ue[c],g),g=>{throw delete ue[c],g}),ue[c]}async function Ze(t,r){const n=t.filter(p=>p.podium&&!p.filmId&&p.nickname);if(!n.length||n.length>3||!window.ActivityProgress||!window.crypto||!crypto.subtle||!window.TextEncoder)return;const o=I("month"),d=await Promise.all(n.map(async p=>{const k=JSON.stringify(["mf1",o,r,p.raw,p.nickname]),g=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(k));return Array.from(new Uint8Array(g,0,16),w=>("0"+w.toString(16)).slice(-2)).join("")})),s=await ActivityProgress.monthFilm({action:"filmLinks",month:o,board:r,ids:d});if(!s||!Array.isArray(s.ids)||o!==I("month"))return;let c=!1;n.forEach((p,k)=>{!p.filmId&&s.ids.includes(d[k])&&(p.filmId=d[k],c=!0)}),c&&l.open&&l.rows===t&&l.period==="month"&&l.board===r&&!l.loading&&te(!0)}function Ve(t,r,n){const o=t+":"+r;return Ue(l.cache,o,t,n,async()=>{const d=window.toy,s={board:r,period:t,limit:100};t==="month"&&(s.withScoreNote=!0);let c=null;if(typeof d.getRankInfo=="function"&&typeof d.isSupport=="function"&&await ve(Promise.resolve().then(()=>d.isSupport("getRankInfo")),2e3,"rankSupport").catch(()=>!1))try{c=await ke(()=>d.getRankInfo(s),1e4,"getRankInfo")}catch(w){if(fe(w)||!/unsupported|not support/i.test([w&&w.type,w&&w.code,w&&w.message].join(" ")))throw w}const p=c&&Array.isArray(c.list)?c.list:await ke(()=>d.getRankList(s),1e4,"getRankList");if(!Array.isArray(p))throw new Error("榜单返回异常");const k=[];return c&&p===c.list&&Number.isSafeInteger(c.total)&&c.total>=p.length&&(k.total=c.total),p.forEach((g,w)=>{const T=Pe(g.score,r);!T.charKey||N(T.charKey)!==r||k.push({board:r,rank:g.rank||w+1,podium:t==="month"&&[1,2,3].includes(g.rank),filmId:t==="month"&&[1,2,3].includes(g.rank)&&typeof g.scoreNote=="string"&&/^mf1:[a-f0-9]{32}$/.test(g.scoreNote)?g.scoreNote.slice(4):"",raw:T.raw,score:T.score,secs:T.secs,charKey:T.charKey,maho:!!T.maho,nickname:g.nickname||"",avatar:Re(g.avatar),bad:T.bad})}),t==="month"&&Ze(k,r).catch(()=>{}),k})}function Qe(t,r,n){return R?Ue(Me,"mine:"+t+":"+r,t,n,async()=>{const o=await ke(()=>window.toy.getMyRank({board:r,period:t}),8e3,"getMyRank");return{ranked:!!o.ranked,rank:o.rank||0,raw:Math.round(Number(o.score)||0)}}):Promise.resolve(null)}const _e={},Ee={};async function De(t,r,n){const o=window.toy,d="month";if(!o||typeof o.getRankList!="function"||typeof o.getMyRank!="function"||[_e[t],Ee[t]].some(k=>pe(k,d,5e3)&&r<=k.raw))return!1;const s=await ke(()=>o.getRankList({board:t,period:d,limit:3}),3500,"filmTop");if(I(d)!==n||!Array.isArray(s)||s.length>3)return!1;for(let k=0;k<s.length;k++){const g=s[k];if(!g||g.rank!==k+1||!Number.isSafeInteger(g.score)||k&&g.score>s[k-1].score)return!1}if(s.length===3&&(_e[t]={window:n,at:Date.now(),raw:s[2].score},r<=s[2].score))return!1;if(!s.length)return{v:2,third:null};const c=await ke(()=>o.getMyRank({board:t,period:d}),3500,"filmMine");if(!c||I(d)!==n)return!1;const p={v:2,third:s.length===3?s[2].score:null};return c.ranked===!1?p:c.ranked!==!0||!Number.isSafeInteger(c.score)?!1:(Ee[t]={window:n,at:Date.now(),raw:c.score},r>c.score?p:!1)}async function Xe(t,r){if(await Ce()!=="ready")return{ok:!1,reason:"offline"};const o=ee(t.score,t.secs,t.charKey,t.maho===!0),d=t.maho===!0?"megumi_maho":t.charKey,s=N(d),c=I("day"),p=()=>Te[s]&&Te[s].day===c?Te[s].raw:-1,k=W[s];if(o<=p())return{ok:!0,skipped:!0};if(k&&k.day===c&&k.raw>=o)return k.promise;const g={day:c,raw:o};return W[s]=g,g.promise=(async()=>{if(k&&await k.promise,o<=p())return{ok:!0,skipped:!0};const w={board:s,score:o},T=I("month");if(t.record&&window.MonthFilm&&window.ActivityProgress)try{const K=await De(s,o,T);if(K){const h=MonthFilm.pack(t.record,s,o),L=await ve(ActivityProgress.monthFilm({action:"filmSave",board:s,raw:o,gate:K,film:h,nickname:R&&R.nickname||""}),9e3,"filmSave");L&&/^[a-f0-9]{32}$/.test(L.id)&&(w.scoreNote="mf1:"+L.id)}}catch(K){}const Se=()=>ke(()=>window.toy.submitScore(T===I("month")?w:{board:s,score:o}),1e4,"submitScore");try{let K;try{K=await Se()}catch(h){if(!fe(h)||r)throw h;j("排行榜访问频繁，成绩稍后重试一次",3e3),await new Promise(L=>setTimeout(L,Math.max(1e3,se-Date.now())+Math.random()*2e3)),K=await Se()}Te[s]={day:I("day"),raw:o},T===I("month")&&(!Ee[s]||Ee[s].window!==T||Ee[s].raw<o)&&(Ee[s]={window:T,at:Date.now(),raw:o});for(const[h]of $)delete Me["mine:"+h+":"+s];return w.scoreNote&&T===I("month")&&delete l.cache["month:"+s],j("成绩已提交 · "+U(s)+"榜",2600),{ok:!0,best:Pe(K&&K.score!=null?K.score:o,s),board:s}}catch(K){return j(fe(K)?"排行榜仍在限流，本次成绩未确认上传":"成绩没能上传（未登录或网络异常）",3e3),{ok:!1,reason:"fail",error:K}}})().then(w=>(W[s]===g&&delete W[s],w)),g.promise}let he=null,Ye=0;function et(t){he=t&&!t.brawl?t.rankUpload:null,ge()}function ge(){clearTimeout(Ye);const t=x("shareRetryUpload");if(!t)return;const r=he,n=r&&(r.state==="failed"||r.manual&&r.state==="pending");if(t.hidden=!n,!n)return;const o=Math.max(0,se-Date.now()),d=r.state==="pending";t.disabled=d||o>0,t.textContent=d?"正在上传…":o>0?"限流中 · 稍后重试":"重试上传",!d&&o>0&&(Ye=setTimeout(ge,o+10))}async function Ae(t,r){t.state="pending",t.manual=!!r,he===t&&ge();let n;try{n=await Xe(t.info,r)}catch(o){n={ok:!1,reason:"fail",error:o}}return t.state=n.ok?"done":n.reason==="offline"&&b&&!de()?"unavailable":"failed",r&&n.reason==="offline"&&j("当前无法连接 Toy 排行榜，请稍后再试",2800),r&&n.skipped&&j("同榜已有相同或更高成绩，无需重复上传",2600),he===t&&ge(),n}function We(){if(!(!he||he.state!=="failed")){if(Date.now()<se){ge();return}return Ae(he,!0)}}const tt=`
  /* =================== 排行榜 · 与选人界面 v2 同一套视觉 ===================
     直角 + 1px 细边 + 金色标题条 + 四角金转角 + UNIT LIST 式标牌，
     和 #start 的 .sel-* 共用同一批变量（--acc / --vio / --panel-rgb / --hdr-rgb），
     改主题色时两边一起变。
     尺寸一律按 960x540 设计像素写死，由 .rk-fit 的 zoom 整体缩放（fitRankScale）。
     老内核注意：不写 inset 简写（Chromium 87 才有）、不写 clip-path、不用 transform 摆位；
     sticky 前面补一份 -webkit-sticky。 */
  #rankPanel {
    z-index:30; display:none;
    --acc:#ffd76a; --acc-rgb:255,215,106;
    --vio:#a98cff; --vio-rgb:169,140,255;
    --txt:#e8e0ff; --dim:#a99ccc; --dim2:#7b6ba0;
    --panel-rgb:8,5,18; --hdr-rgb:22,13,42;
    border:1px solid rgba(var(--vio-rgb),.16);
    background:
      repeating-linear-gradient(90deg, rgba(var(--vio-rgb),.045) 0, rgba(var(--vio-rgb),.045) 1px, transparent 1px, transparent 96px),
      repeating-linear-gradient(0deg, rgba(var(--vio-rgb),.035) 0, rgba(var(--vio-rgb),.035) 1px, transparent 1px, transparent 96px),
      radial-gradient(720px 460px at 92% 106%, rgba(122,42,74,.16), transparent 62%),
      radial-gradient(560px 380px at 0% -10%, rgba(61,42,128,.22), transparent 60%),
      linear-gradient(180deg,#0d0820 0%,#080614 58%,#060410 100%);
  }
  /* 四角只做对角两枚，和选人界面的 .sel-actor 一致 */
  #rankPanel::before, #rankPanel::after {
    content:''; position:absolute; width:14px; height:14px; pointer-events:none;
  }
  #rankPanel::before { left:0; top:0; border-left:2px solid var(--acc); border-top:2px solid var(--acc); }
  #rankPanel::after { right:0; bottom:0; border-right:2px solid var(--acc); border-bottom:2px solid var(--acc); }
  #rankPanel .rk-fit {
    position:absolute; inset:0; top:0; right:0; bottom:0; left:0;
    display:flex; flex-direction:column; text-align:left;
  }

  /* ---------- 顶栏（= 选人界面的 .sel-topline） ---------- */
  #rankPanel .rk-head {
    display:flex; align-items:center; gap:12px; flex:none;
    height:44px; padding:0 14px; box-sizing:border-box;
    border-bottom:1px solid rgba(var(--vio-rgb),.26);
    background:linear-gradient(180deg, rgba(var(--hdr-rgb),.94), rgba(var(--hdr-rgb),.50));
  }
  #rankPanel .rk-mk {
    width:9px; height:9px; flex:none; border:1px solid var(--acc); transform:rotate(45deg);
    box-shadow:0 0 10px rgba(var(--acc-rgb),.55);
  }
  #rankPanel .rk-title {
    font-size:11px; letter-spacing:.34em; font-weight:normal; color:var(--txt); white-space:nowrap;
  }
  #rankPanel .rk-sys {
    font-family:Consolas,monospace; font-size:9px; letter-spacing:.18em; color:var(--dim2); white-space:nowrap;
  }
  #rankPanel .rk-sys em { font-style:normal; color:var(--acc); }
  #rankPanel .rk-id {
    margin-left:auto; display:flex; align-items:center; gap:6px;
    font-family:Consolas,monospace; font-size:10px; letter-spacing:.1em; color:var(--dim);
    max-width:300px; overflow:hidden;
  }
  #rankPanel .rk-id img {
    width:24px; height:24px; border-radius:0; object-fit:cover;
    border:1px solid rgba(var(--acc-rgb),.35);
  }
  #rankPanel .rk-id .rk-ava-ph {
    width:24px; height:24px; display:flex; align-items:center; justify-content:center;
    font-size:9px; color:var(--dim); background:rgba(var(--vio-rgb),.14); border:1px solid rgba(var(--vio-rgb),.32);
  }
  #rankPanel .rk-id .rk-name { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  /* 返回键放在页脚左下角（顶栏那个 × 已经拿掉）。
     字号/字体/高度照抄战绩卡的 .bw-back（「返 回」：10px、Consolas/PingFang 等宽、字距 .16em、24px 高），
     和页脚那行小字（10px 等宽）也是同一号，只保留排行榜自己的金色细边，不加箭头。 */
  #rankPanel .rk-back {
    flex:none; display:inline-flex; align-items:center; justify-content:center;
    height:24px; padding:0 14px; box-sizing:border-box; border-radius:0;
    font-family:Consolas,"PingFang SC",monospace;
    font-size:10px; letter-spacing:.16em; line-height:1; font-weight:normal;
    color:#fff; background:rgba(8,5,18,.74);
    border:1px solid rgba(var(--acc-rgb),.55); cursor:pointer;
  }
  #rankPanel .rk-back:hover { color:#130d04; background:var(--acc); border-color:var(--acc); }

  /* ---------- 周期条 ---------- */
  #rankPanel .rk-sub {
    display:flex; align-items:center; gap:8px; flex:none;
    height:34px; padding:0 14px; box-sizing:border-box;
    border-bottom:1px solid rgba(var(--vio-rgb),.16);
    background:rgba(var(--hdr-rgb),.30);
  }
  #rankPanel .rk-sub .rk-sp { margin-left:auto; }
  #rankPanel .rk-hint {
    font-family:Consolas,monospace; font-size:9px; letter-spacing:.14em; color:var(--dim2);
    margin-right:2px; white-space:nowrap;
  }
  #rankPanel .rk-tabs { display:flex; align-items:center; gap:6px; }
  #rankPanel .rk-boards {
    flex:none; height:30px; padding:0 14px; box-sizing:border-box;
    border-bottom:1px solid rgba(var(--vio-rgb),.10);
  }
  #rankPanel .rk-chars {
    flex:none; height:28px; padding:0 14px; box-sizing:border-box; overflow:hidden;
    border-bottom:1px solid rgba(var(--vio-rgb),.10);
  }
  /* 两排切页前面各挂一枚金色小标牌 —— 和选人界面的 UNIT LIST / DIFFICULTY 同一种做法
     （伪元素是 flex item，不会影响内部按钮的排布；QA 只读 .rk-chip，不受影响） */
  #rankPanel .rk-boards::before, #rankPanel .rk-chars::before {
    content:'BOARD'; flex:none; height:14px; margin-right:4px;
    display:flex; align-items:center; padding:0 5px; box-sizing:border-box;
    font-family:Consolas,monospace; font-size:8px; letter-spacing:.2em; color:var(--acc);
    background:rgba(var(--acc-rgb),.12); border:1px solid rgba(var(--acc-rgb),.32);
  }
  #rankPanel .rk-chars::before { content:'UNIT'; }

  /* ---------- 切页按钮（主档 = 阵营榜，次档 = 角色筛选） ---------- */
  #rankPanel .rk-chip {
    font-family:inherit; font-size:10px; letter-spacing:.12em; line-height:1;
    height:21px; padding:0 9px; box-sizing:border-box;
    border-radius:0; cursor:pointer; white-space:nowrap;
    background:rgba(var(--vio-rgb),.05); color:var(--dim);
    border:1px solid rgba(var(--vio-rgb),.18); transition:.14s;
  }
  #rankPanel .rk-chip:hover { color:#fff; border-color:var(--vio); }
  #rankPanel .rk-chip.on {
    color:var(--acc); background:rgba(var(--acc-rgb),.20); border-color:var(--acc);
    box-shadow:inset 2px 0 0 var(--acc), inset 0 0 12px rgba(var(--acc-rgb),.10);
  }
  #rankPanel .rk-chip .rk-cnt { font-style:normal; font-size:9px; margin-left:5px; opacity:.6; }
  #rankPanel .rk-chip.empty { opacity:.40; }
  #rankPanel .rk-chip.rk-btab { height:24px; padding:0 12px; font-size:11px; letter-spacing:.10em; }
  #rankPanel .rk-chip.rk-lv2 { height:20px; padding:0 8px; font-size:10px; letter-spacing:.06em; }

  /* ---------- 刷新 / 本地预览 ---------- */
  #rankPanel .rk-refresh {
    font-family:inherit; font-size:9.5px; letter-spacing:.14em; height:21px; padding:0 12px;
    box-sizing:border-box; border-radius:0; cursor:pointer;
    background:rgba(8,5,18,.74); color:var(--txt); border:1px solid rgba(var(--acc-rgb),.55);
    box-shadow:inset 0 0 12px rgba(var(--acc-rgb),.08);
  }
  #rankPanel .rk-refresh:hover { border-color:var(--acc); background:rgba(8,5,18,.92); }
  /* 本地测试专用：绿色虚线，和金色主题明显区分；发布环境里这个节点根本不会被创建 */
  #rankPanel .rk-preview {
    display:flex; align-items:center; gap:5px; flex:none;
    font-family:inherit; font-size:9.5px; letter-spacing:.10em;
    height:21px; padding:0 9px; box-sizing:border-box; border-radius:0; cursor:pointer;
    color:#8fe6c0; background:rgba(40,120,90,.16); border:1px dashed rgba(120,220,180,.55);
  }
  #rankPanel .rk-preview:hover { background:rgba(40,140,100,.30); border-style:solid; }
  #rankPanel .rk-preview i {
    font-style:normal; font-family:Consolas,monospace; font-size:7.5px; letter-spacing:.14em;
    line-height:10px; padding:1px 3px; color:#0b1a14; background:#8fe6c0;
  }
  #rankPanel .rk-preview.on { color:#0b1a14; background:#8fe6c0; border-color:#8fe6c0; border-style:solid; }
  #rankPanel .rk-preview.on i { color:#8fe6c0; background:rgba(0,0,0,.40); }

  /* ---------- 规则说明 ---------- */
  #rankPanel .rk-note {
    display:flex; align-items:center; gap:6px; flex:none;
    height:17px; padding:0 14px; box-sizing:border-box;
    font-size:9.5px; line-height:1; color:var(--dim2);
    white-space:nowrap; overflow:hidden;
  }
  #rankPanel .rk-note i { font-style:normal; color:var(--acc); flex:0 0 auto; }
  #rankPanel .rk-note b { color:var(--dim); font-weight:normal; }

  #rankPanel .rk-banner {
    flex:none; margin:6px 14px 0; padding:4px 10px;
    font-size:10px; line-height:1.5; color:#ffd98a;
    background:rgba(90,70,20,.30); border:1px solid rgba(255,210,120,.32); border-radius:0;
  }
  #rankPanel .rk-list { flex:1 1 auto; min-height:0; overflow-y:auto; overflow-x:hidden; }
  #rankPanel .rk-list::-webkit-scrollbar { width:6px; }
  #rankPanel .rk-list::-webkit-scrollbar-track { background:rgba(var(--vio-rgb),.06); }
  #rankPanel .rk-list::-webkit-scrollbar-thumb { background:rgba(var(--acc-rgb),.32); }

  /* ---------- 领奖台：前三名单独抬出来，滚动时吸顶常驻 ---------- */
  #rankPanel .rk-podwrap {
    position:-webkit-sticky; position:sticky; top:0; z-index:6;
    padding:11px 14px 6px; box-sizing:border-box;
    background:linear-gradient(180deg,
      rgba(10,6,22,.985) 0%, rgba(10,6,22,.965) 64%,
      rgba(10,6,22,.88) 90%, rgba(10,6,22,0) 100%);
  }
  #rankPanel .rk-podium {
    display:flex; align-items:flex-end; justify-content:center; gap:8px;
  }
  #rankPanel .rk-pod {
    position:relative; width:188px; padding:8px 6px 20px; box-sizing:border-box;
    display:flex; flex-direction:column; align-items:center; justify-content:center;
    border:1px solid rgba(var(--vio-rgb),.22); background:rgba(var(--panel-rgb),.72);
  }
  #rankPanel .rk-pod.p1 {
    width:224px; height:104px; border-color:rgba(var(--acc-rgb),.45);
    background:linear-gradient(180deg, rgba(var(--acc-rgb),.10), rgba(var(--panel-rgb),.72));
  }
  #rankPanel .rk-pod.p2 { height:94px; border-color:rgba(216,228,255,.28); }
  #rankPanel .rk-pod.p3 { height:92px; border-color:rgba(232,185,138,.28); }
  #rankPanel .rk-pod.me { box-shadow:inset 0 0 0 1px rgba(var(--acc-rgb),.75); }
  /* 冠军那一格补两枚金转角（选人界面的 .sel-actor 做法）—— 底部留给 GOLD 标牌 */
  #rankPanel .rk-pod.p1::before, #rankPanel .rk-pod.p1::after {
    content:''; position:absolute; width:10px; height:10px; pointer-events:none; z-index:2;
  }
  #rankPanel .rk-pod.p1::before { left:-1px; top:-1px; border-left:2px solid var(--acc); border-top:2px solid var(--acc); }
  #rankPanel .rk-pod.p1::after { right:-1px; top:-1px; border-right:2px solid var(--acc); border-top:2px solid var(--acc); }
  #rankPanel .rk-pod .big {
    position:absolute; right:6px; top:0; font-family:Consolas,monospace;
    font-size:24px; line-height:1; color:rgba(255,255,255,.06);
  }
  #rankPanel .rk-pod.p1 .big { color:rgba(255,215,106,.14); }
  #rankPanel .rk-pod .rk-ava, #rankPanel .rk-pod .rk-ava-ph {
    width:40px; height:40px; border-radius:0; border-color:rgba(var(--vio-rgb),.38);
  }
  #rankPanel .rk-pod.p1 .rk-ava, #rankPanel .rk-pod.p1 .rk-ava-ph {
    width:44px; height:44px; border-color:rgba(255,215,106,.62);
  }
  #rankPanel .rk-pod .rk-pn {
    margin-top:5px; max-width:100%; display:flex; align-items:baseline; justify-content:center; gap:5px;
    font-size:12.5px; line-height:1.1; color:var(--txt); white-space:nowrap;
  }
  #rankPanel .rk-pod.p1 .rk-pn { font-size:13.5px; }
  #rankPanel .rk-pod .rk-pn b {
    font-weight:normal; min-width:0; overflow:hidden; text-overflow:ellipsis;
  }
  #rankPanel .rk-pod .rk-pn em {
    font-style:normal; flex:none; font-size:9px; letter-spacing:.04em; color:var(--dim2);
  }
  #rankPanel .rk-pod .rk-ps {
    font-family:Consolas,monospace; font-size:16px; line-height:1; color:#ffdf8e; margin-top:3px;
    display:flex; align-items:baseline; justify-content:center;
  }
  #rankPanel .rk-pod .rk-pt { font-size:10px; color:var(--dim); margin-left:6px; letter-spacing:.04em; }
  #rankPanel .rk-pod.p2 .rk-ps { color:#dfe9f6; }
  #rankPanel .rk-pod.p3 .rk-ps { color:#eec9a4; }
  #rankPanel .rk-pod .rk-ps i { font-style:normal; font-size:8px; color:var(--dim2); margin-left:2px; }
  #rankPanel .rk-film {position:absolute;bottom:-1px;right:-1px;z-index:5;padding:2px 9px;background:#302438;color:#ffdf93;border:1px solid #caa467;font:bold 11px/15px sans-serif;cursor:pointer}
  #rankPanel .rk-film:disabled {color:#b3aabe;border-color:transparent;background:transparent;cursor:default}
  #rankPanel .rk-pod .rk-cap {
    position:absolute; left:-1px; bottom:-1px; height:15px; padding:0 7px;
    box-sizing:border-box; display:flex; align-items:center;
    font-family:Consolas,monospace; font-size:8px; letter-spacing:.18em;
  }
  #rankPanel .rk-pod.p1 .rk-cap { color:#241802; background:linear-gradient(90deg,#ffe9a8,#dcab3f); }
  #rankPanel .rk-pod.p2 .rk-cap { color:#101820; background:linear-gradient(90deg,#eef4fb,#b9c6d6); }
  #rankPanel .rk-pod.p3 .rk-cap { color:#241004; background:linear-gradient(90deg,#f4cda6,#c88a4d); }
  /* 领奖台上那排称号：卡片里已经写着角色名，这里只留「本日最强 / 本周最强 / 本月最强」，
     三枚并排居中，像一条绶带压在卡片上沿。 */
  #rankPanel .rk-pod .rk-hon {
    position:absolute; left:0; right:0; top:-9px; z-index:4;
    display:flex; justify-content:center; gap:4px;
  }
  #rankPanel .rk-pod .rk-champ { background:rgba(10,6,4,.94); }

  /* 滚动后领奖台收成一条 26px 的 TOP3 摘要 —— 500 行时把高度让给名录。
     两套 DOM 同时存在、只切 display，不做 transform／高度动画（老内核最稳）。 */
  #rankPanel .rk-podmini {
    display:none; align-items:center; gap:12px;
    height:26px; padding:0 10px; box-sizing:border-box;
    border:1px solid rgba(var(--acc-rgb),.32);
    background:linear-gradient(90deg, rgba(var(--acc-rgb),.14), rgba(var(--hdr-rgb),.55));
  }
  #rankPanel .rk-podwrap.lz .rk-podium { display:none; }
  #rankPanel .rk-podwrap.lz .rk-podmini { display:flex; }
  #rankPanel .rk-pm-tag {
    flex:none; font-family:Consolas,monospace; font-size:8px; letter-spacing:.2em; color:var(--acc);
  }
  #rankPanel .rk-pm { display:flex; align-items:center; gap:5px; min-width:0; font-size:10.5px; color:var(--txt); }
  #rankPanel .rk-pm b {
    font-family:Consolas,monospace; font-size:9px; font-weight:normal; color:var(--acc);
  }
  #rankPanel .rk-pm span.rk-pm-n {
    max-width:104px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;
  }
  #rankPanel .rk-pm i {
    font-style:normal; font-family:Consolas,monospace; font-size:10px; color:#ffdf8e;
  }

  /* ---------- 角色榜一：金色小标（可叠一排） ----------
     一枚 = 一个周期 + 一个角色，例如「本日最强·两面宿傩」。
     同一玩家同时拿下日/周/月第一时，三枚并排 —— 所以外面套一层 .rk-hon。 */
  #rankPanel .rk-hon {
    display:inline-flex; align-items:center; gap:4px; flex:none;
  }
  #rankPanel .rk-champ {
    display:inline-flex; align-items:center; gap:4px; flex:none; white-space:nowrap;
    font-style:normal; font-size:8px; letter-spacing:.06em; line-height:1; padding:3px 5px;
    color:#ffdf8e; background:rgba(255,215,106,.10); border:1px solid rgba(255,215,106,.55);
    font-family:Consolas,"PingFang SC",monospace;
  }
  #rankPanel .rk-champ::before { content:''; width:4px; height:4px; background:#ffd76a; transform:rotate(45deg); }
  #rankPanel .rk-maho {
    display:inline-block; margin-left:5px; padding:1px 4px;
    font-size:8px; line-height:12px; color:#c9b8ff;
    background:rgba(140,110,220,.22); border:1px solid rgba(176,140,255,.6);
  }

  /* ---------- 第 4 名起：紧凑名录 ---------- */
  #rankPanel .rk-row {
    display:grid; grid-template-columns:40px 30px 1fr 104px 66px;
    align-items:center; gap:9px; height:34px; margin:0; border-radius:0;
    padding:0 14px 0 12px; box-sizing:border-box;
    background:transparent; border:0; border-bottom:1px solid rgba(var(--vio-rgb),.10);
    border-left:2px solid transparent;
    font-size:13px; color:var(--txt);
  }
  #rankPanel .rk-row:hover { background:rgba(var(--acc-rgb),.05); border-left-color:rgba(var(--acc-rgb),.45); }
  #rankPanel .rk-row.me {
    background:rgba(var(--acc-rgb),.10); border-left-color:var(--acc);
    box-shadow:inset 0 0 0 1px rgba(var(--acc-rgb),.22);
  }
  #rankPanel .rk-no {
    font-family:Consolas,monospace; font-size:12px; font-weight:normal; color:var(--dim); text-align:center;
  }
  #rankPanel .rk-row.hi .rk-no { color:var(--acc); }
  #rankPanel .rk-ava {
    width:28px; height:28px; border-radius:0; object-fit:cover;
    border:1px solid rgba(var(--vio-rgb),.32); background:rgba(60,50,90,.9);
  }
  #rankPanel .rk-ava-ph {
    width:28px; height:28px; border-radius:0;
    display:flex; align-items:center; justify-content:center;
    font-size:11px; color:#cfc4ea; background:rgba(90,70,140,.55);
    border:1px solid rgba(var(--vio-rgb),.32);
  }
  #rankPanel .rk-nick {
    display:flex; align-items:center; gap:6px; min-width:0;
    overflow:hidden; white-space:nowrap;
  }
  /* 昵称到分数之间拉一条虚线导引 —— 不然长名单里中间空出半屏，像表格缺了一列 */
  #rankPanel .rk-nick::after {
    content:''; flex:1 1 auto; min-width:14px; margin:0 2px 1px;
    /* 1px 点线在实际缩放下只剩 0.9px，.20 的透明度会淡到看不见 —— 提到 .38 */
    border-bottom:1px dotted rgba(var(--vio-rgb),.38);
  }
  #rankPanel .rk-nick .rk-nm { flex:0 1 auto; font-weight:normal; min-width:0; overflow:hidden; text-overflow:ellipsis; }
  #rankPanel .rk-sc { text-align:right; font-family:Consolas,monospace; font-size:14px; color:var(--acc); }
  #rankPanel .rk-sc i { font-size:9px; font-style:normal; color:var(--dim2); margin-left:2px; }
  #rankPanel .rk-ti { text-align:right; font-family:Consolas,monospace; font-size:11px; color:var(--dim); }
  #rankPanel .rk-role {
    flex:none; padding:0 5px; line-height:14px;
    font-family:inherit; font-size:8.5px; letter-spacing:.10em; color:#b7a9d6;
    background:rgba(var(--vio-rgb),.10); border:1px solid rgba(var(--vio-rgb),.30);
  }

  #rankPanel .rk-empty, #rankPanel .rk-load {
    text-align:center; color:var(--dim); font-size:12px; padding:44px 0; letter-spacing:.1em;
  }
  #rankPanel .rk-err { text-align:center; color:#ff9a9a; font-size:12px; padding:32px 0; line-height:1.8; }

  /* ---------- 页脚 ---------- */
  #rankPanel .rk-foot {
    flex:none; height:40px; padding:0 14px 0 10px; box-sizing:border-box;
    display:flex; align-items:center; gap:9px;
    border-top:1px solid rgba(var(--vio-rgb),.22);
    background:linear-gradient(0deg, rgba(var(--hdr-rgb),.50), rgba(var(--hdr-rgb),0));
    font-family:Consolas,"PingFang SC",monospace; font-size:10px; letter-spacing:.04em; color:var(--dim);
    white-space:nowrap; overflow:hidden;
  }
  #rankPanel .rk-foot b { color:var(--acc); font-size:11px; font-weight:normal; }
  /* 左半截允许省略、右半截钉死 —— 两段都很长时以前会把右边的说明直接裁掉 */
  #rankPanel .rk-fl {
    display:block; min-width:0; flex:0 1 auto;
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  }
  #rankPanel .rk-foot .rk-hint { flex:none; margin-left:auto; font-size:8.5px; }
  #rankPanel .rk-link { color:var(--acc); cursor:pointer; text-decoration:underline; text-underline-offset:3px; }

  #rkToast {
    position:absolute; left:50%; bottom:9%; transform:translate(-50%,10px);
    background:rgba(8,6,16,.94); border:1px solid rgba(255,215,106,.6);
    color:#e8e0ff; font-size:13.5px; letter-spacing:.06em;
    padding:10px 20px; border-radius:0; white-space:nowrap;
    box-shadow:0 8px 26px rgba(0,0,0,.6); z-index:40;
    opacity:0; pointer-events:none; transition:opacity .22s, transform .22s;
  }
  #rkToast.show { opacity:1; transform:translate(-50%,0); }
  `,H='<button class="rk-back" id="rkBack" type="button" title="返回">返 回</button>',nt=`
  <div class="rk-fit">
    <div class="rk-head">
      <span class="rk-mk"></span>
      <div class="rk-title">排 行 榜</div>
      <span class="rk-sys">RANKING / <em id="rkPeriodEn">DAILY</em></span>
      <div class="rk-id" id="rkId"></div>
      <button type="button" class="rk-refresh" id="rkReconnect" style="flex:none;margin:0;white-space:nowrap">重新连接账号</button>
    </div>
    <div class="rk-sub">
      <div class="rk-tabs" id="rkPeriods" style="margin-bottom:0"></div>
      <span class="rk-hint rk-sp" id="rkSettle">每日 00:00 刷新</span>
      <button class="rk-refresh" id="rkRefresh">刷 新</button>
    </div>
    <div class="rk-tabs rk-boards" id="rkBoards"></div>
    <div class="rk-tabs rk-chars" id="rkChars"></div>
    <div class="rk-note" id="rkNote">
      <i>※</i><span>每条榜<b>每人只占一个榜位</b>，只保留你在这条榜上<b>评分最高</b>的一局（同分用时短的优先）</span>
    </div>
    <div class="rk-list" id="rkList"></div>
    <div class="rk-foot" id="rkFoot"></div>
  </div>
  `;function Be(){if(x("rankPanel"))return;const t=document.createElement("style");t.textContent=tt,document.head.appendChild(t);const r=x("wrap")||document.body,n=document.createElement("div");n.className="overlay",n.id="rankPanel",n.innerHTML=nt,r.appendChild(n);const o=document.createElement("div");o.id="rkToast",r.appendChild(o),x("rkList").addEventListener("scroll",()=>{const c=x("rkList"),p=x("rkPodWrap");if(!c||!p)return;const k=c.scrollTop>36;k!==p.classList.contains("lz")&&p.classList.toggle("lz",k)});const d=document.querySelector("#titleScreen .title-menu");if(d&&!x("rkTitleBtn")){const c=document.createElement("button");c.className="title-btn",c.id="rkTitleBtn",c.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" stroke-linejoin="round"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 13v4M9 20h6" stroke-linecap="round"/></svg><span class="lbl">排行榜</span>',c.addEventListener("click",()=>Ge());const p=x("titleStartBtn");d.insertBefore(c,p||null)}const s=document.querySelector("#sharePanel .share-acts");if(s&&!x("rkShareBtn")){const c=document.createElement("button");c.className="btn ghost",c.id="rkShareBtn",c.textContent="看 排 行 榜",c.addEventListener("click",()=>Ge()),s.insertBefore(c,s.lastElementChild)}n.addEventListener("click",c=>{c.target===n&&Ne()}),x("rkReconnect").onclick=a,x("rkRefresh").addEventListener("click",()=>Oe(!0)),x("rkBoards").addEventListener("click",c=>{const p=c.target.closest(".rk-chip");if(!p)return;const k=Number(p.dataset.b)||B;k!==l.board&&(l.board=k,l.charKey="",Oe(!1))}),x("rkChars").addEventListener("click",c=>{const p=c.target.closest(".rk-chip");p&&(l.charKey=p.dataset.k||"",y(),te(),ye())}),x("rkPeriods").addEventListener("click",c=>{const p=c.target.closest(".rk-chip");if(!p)return;const k=p.dataset.p||"day";k!==l.period&&(l.period=k,v(),Oe(!1))}),x("rkFoot").addEventListener("click",c=>{if(c.target.closest(".rk-back")){Ne();return}c.target.classList.contains("rk-link")&&a()})}function j(t,r){const n=x("rkToast");n&&(n.textContent=t,n.classList.add("show"),clearTimeout(j._t),j._t=setTimeout(()=>n.classList.remove("show"),r||2200))}function e(){const t=x("rankPanel");if(!t||!t.clientWidth)return;const r=t.querySelector(".rk-fit");if(!r)return;const n=Math.min(t.clientWidth,window.innerWidth||t.clientWidth),o=Math.min(t.clientHeight||540,window.innerHeight||540),d=Math.max(.35,Math.min(n/960,o/540,4));r.style.zoom=d.toFixed(4);const s=x("rkToast");if(s){const c=Math.max(12,Math.min(19,12*d));s.style.fontSize=c.toFixed(1)+"px",s.style.padding=(c*.72).toFixed(1)+"px "+(c*1.5).toFixed(1)+"px"}}async function a(){const t=x("rkReconnect");if(!t.disabled){t.disabled=!0,t.textContent="连接中…";try{A==="offline"&&(X=null,A="idle");try{await ie(!0,!0)}catch(d){const s=d||{},c=Number(s.code)===-101||["not_logged_in","not_login"].includes(s.type)||s.status==="unauthorized";c&&(R=null,i(),ye()),j(c?"请先在 B站登录原账号，再重新连接":s.message==="sdk"?"平台未就绪，请从 B站重新打开游戏":/超时|timeout/i.test(s.message||"")?"账号连接超时，请检查网络后重试":"未获取到账号信息，请检查授权和网络后重试",4e3);return}t.textContent="同步中…",l.open&&Oe(!1).catch(()=>{});const r=window.ToyProfileSync,[n,o]=await Promise.all([r&&r.manualSync().catch(()=>!1),window.ToyUnlock&&window.ToyUnlock.reconnectBenefits().catch(()=>!1)]);n?j(o?"账号已连接 · 云档和权益已刷新":"账号已连接 · 云档已同步，部分权益待核验",3500):j("账号已连接 · "+(r&&r.archiveStatus()||"云档待同步"),4500)}catch(r){j("账号已连接，进度刷新未完成，请稍后重试",4e3)}finally{t.disabled=!1,t.textContent="重新连接账号"}}}function i(){const t=x("rkId");t&&(R?t.innerHTML=(R.avatar?'<img src="'+C(R.avatar)+'" alt="" data-n="'+C(Array.from(R.nickname||"B")[0]||"B")+'" onerror="ToyRank._ava(this)">':'<div class="rk-ava-ph">B</div>')+'<span class="rk-name">'+C(R.nickname||"B站用户")+"</span>":t.innerHTML='<span class="rk-name" style="color:var(--dim2)">未连接</span>')}function f(){const t=l.rows.filter(r=>r.board===l.board);return l.charKey?t.filter(r=>r.charKey===l.charKey):t}function u(){const t=x("rkBoards");if(!t)return;const r={};if(A==="offline")for(const o of l.rows)r[o.board]=(r[o.board]||0)+1;else for(const o of Z){const d=l.cache[l.period+":"+o.id];d&&d.window===I(l.period)&&(r[o.id]=d.value.length)}let n="";for(const o of Z){const d=r[o.id]||0;n+='<button class="rk-chip rk-btab'+(l.board===o.id?" on":"")+(d?"":" empty")+'" data-b="'+o.id+'">'+C(o.name)+"榜"+(d?'<i class="rk-cnt">'+d+"</i>":"")+"</button>"}t.innerHTML=n}function y(){const t=x("rkChars");if(!t)return;const r=F(l.board);if(r.length<=1){t.innerHTML="",t.style.display="none";return}t.style.display="";const n={};for(const s of l.rows)s.board===l.board&&(n[s.charKey]=(n[s.charKey]||0)+1);let o="";const d=r.reduce((s,c)=>s+(n[c]||0),0);o+='<button class="rk-chip rk-lv2'+(l.charKey?"":" on")+(d?"":" empty")+'" data-k="">全部'+(d?'<i class="rk-cnt">'+d+"</i>":"")+"</button>";for(const s of r){const c=n[s]||0;o+='<button class="rk-chip rk-lv2'+(l.charKey===s?" on":"")+(c?"":" empty")+'" data-k="'+s+'">'+C(P[s])+(c?'<i class="rk-cnt">'+c+"</i>":"")+"</button>"}t.innerHTML=o}function v(){const t=x("rkPeriods");if(!t)return;let r="";for(const d of $)r+='<button class="rk-chip'+(l.period===d[0]?" on":"")+'" data-p="'+d[0]+'">'+d[1]+"</button>";t.innerHTML=r;const n=x("rkPeriodEn");n&&(n.textContent={day:"DAILY",week:"WEEKLY",month:"MONTHLY"}[l.period]||"DAILY");const o=x("rkSettle");o&&(o.textContent=l.period==="week"?"每周一 00:00 刷新":l.period==="month"?"每月 1 日 00:00 刷新":"每日 00:00 刷新")}function S(t){return(t<10?"0":"")+t}function me(t){return t.avatar?'<img class="rk-ava" src="'+C(t.avatar)+'" alt="" data-n="'+C(Array.from(t.nickname||"B")[0]||"B")+'" onerror="ToyRank._ava(this)">':'<div class="rk-ava-ph">'+C(Array.from(t.nickname||"?")[0]||"?")+"</div>"}function O(){const t={};for(const[n]of $){const o=l.cache[n+":"+l.board];pe(o,n)&&(t[n]=o.value)}t[l.period]=l.rows;const r={};for(const n of $){const o=t[n[0]];if(!(!o||!o.length))for(const d of o){if(d.bad)continue;const s=d.charKey==="megumi_maho"?"megumi":d.charKey,c=r[s]||(r[s]={});(!c[n[0]]||d.raw>c[n[0]].raw)&&(c[n[0]]=d)}}return r}function qe(t){if(!t.nickname)return[];const r=t.charKey==="megumi_maho"?"megumi":t.charKey,n=l.champ&&l.champ[r];if(!n)return[];const o=[];for(const d of $){const s=n[d[0]];s&&s.nickname===t.nickname&&o.push(d[0])}return o}function be(t,r){const n=qe(t);if(!n.length)return"";const o=r?"":"·"+(P[t.charKey]||"");return'<span class="rk-hon">'+n.map(function(d){return'<i class="rk-champ">'+C((Y[d]||"")+"最强"+o)+"</i>"}).join("")+"</span>"}function te(t){const r=x("rkList");if(!r)return;if(l.loading){r.innerHTML='<div class="rk-load">榜单加载中…</div>';return}if(l.error){r.innerHTML='<div class="rk-err">'+C(l.error)+"<br>点右上角「刷新」再试一次</div>";return}const n=f();if(!n.length){const h=l.charKey?"「"+C(P[l.charKey]||"")+"」":C(U(l.board))+"榜";r.innerHTML='<div class="rk-empty">还没有'+h+"的"+C(xe[l.period]||"")+'成绩<br><span style="color:var(--dim2);font-size:10px">用'+(l.charKey?"这个角色":"这个阵营的角色")+"打一局，你就是第一名</span></div>";return}const o=ae(),d=o&&o.raw?o.raw:null,s=!l.charKey&&F(l.board).length>1,c=h=>!!(o&&o.ranked&&h.raw===d&&(o.rank?o.rank===h.rank:R&&h.nickname===R.nickname)),p=(h,L)=>{const Ke=L===1?"GOLD":L===2?"SILVER":"BRONZE";return'<div class="rk-pod p'+L+(c(h)?" me":"")+'"><span class="big">'+S(L)+"</span>"+me(h)+'<span class="rk-pn"><b>'+C(h.nickname||"B站用户")+"</b>"+(h.maho?'<span class="rk-maho">魔虚罗</span>':"")+(P[h.charKey]?"<em>"+C(P[h.charKey])+"</em>":"")+'</span><span class="rk-ps">'+(h.bad?"—":h.score)+'<i>分</i><span class="rk-pt">· '+(h.bad?"—":G(h))+"</span></span>"+be(h,!0)+'<span class="rk-cap">'+Ke+"</span>"+(l.period==="month"&&h.podium?h.filmId?'<button class="rk-film" data-place="'+L+'">▶ 录像</button>':'<button class="rk-film" disabled>暂无录像</button>':"")+"</div>"},k=n.length>=3?[n[1],n[0],n[2]]:n.length===2?[n[1],n[0]]:[n[0]],g=n.length>=3?[2,1,3]:n.length===2?[2,1]:[1],w='<div class="rk-podmini"><span class="rk-pm-tag">TOP 3</span>'+n.slice(0,3).map((h,L)=>'<span class="rk-pm"><b>'+S(L+1)+'</b><span class="rk-pm-n">'+C(h.nickname||"B站用户")+"</span><i>"+(h.bad?"—":h.score)+"</i></span>").join("")+"</div>";let T='<div class="rk-podwrap" id="rkPodWrap"><div class="rk-podium">'+k.map((h,L)=>p(h,g[L])).join("")+"</div>"+w+"</div>";T+=n.slice(3).map((h,L)=>{const Ke=L+4;return'<div class="rk-row'+(c(h)?" me":"")+(Ke<=10?" hi":"")+'"><div class="rk-no">'+S(Ke)+"</div>"+me(h)+'<div class="rk-nick"><b class="rk-nm">'+C(h.nickname||"B站用户")+"</b>"+be(h,!1)+(h.maho?'<span class="rk-maho">魔虚罗</span>':"")+(s&&P[h.charKey]?'<span class="rk-role">'+C(P[h.charKey])+"</span>":"")+'</div><div class="rk-sc">'+(h.bad?"—":h.score)+'<i>分</i></div><div class="rk-ti">'+(h.bad?"—":G(h))+"</div></div>"}).join("");const Se=t?r.scrollTop:0;r.innerHTML=T,r.scrollTop=Se,r.querySelectorAll("[data-place]").forEach(h=>{const L=n[Number(h.dataset.place)-1];h.onclick=async()=>{if(!l.open||!L.filmId||l.period!=="month"||!L.podium)return;const Ke=He,it=()=>l.open&&Ke===He&&h.isConnected;h.disabled=!0,h.textContent="读取中…";try{const ot=await ActivityProgress.monthFilm({action:"filmRead",id:L.filmId,board:L.board,raw:L.raw});if(!it())return;const lt=MonthFilm.unpack(ot,L.board,L.raw);Ne();const st=()=>{l.open=!0,x("rankPanel").style.display="flex",e(),h.focus()};playMonthFilm(lt,st)||(st(),j("当前无法播放录像",2400))}catch(ot){it()&&j(ot.message==="expired"?"录像已过期，请刷新月榜":"录像暂不可用，请稍后重试",2600)}finally{h.disabled=!1,h.textContent="▶ 录像"}}});const K=x("rkPodWrap");K&&(Se>36?K.classList.add("lz"):K.classList.remove("lz"))}function ye(){const t=x("rkFoot");if(!t)return;const r=xe[l.period]||"",n=U(l.board),o=ae(),d=l.charKey?P[l.charKey]||"":n+"榜";let s="";if(!R)s='<span class="rk-link">授权 B站账号</span><span style="color:var(--dim2)">后成绩才能上榜</span>';else if(o&&o.ranked){const p=Pe(o.raw,l.board),k='<span style="color:var(--dim2)">　'+p.score+" 分 · "+G(p)+"</span>";if(!l.charKey||p.charKey===l.charKey){const g=f().findIndex(w=>w.rank===o.rank&&w.raw===o.raw);if(!l.charKey&&Number.isSafeInteger(o.rank)&&o.rank>0){const w=l.rows.total,T=w>1&&w>=o.rank?" · 前 "+Math.ceil(o.rank*1e3/w)/10+"%":"";s="我的"+C(d)+"排名 <b>第 "+o.rank+" 名</b>"+T+k}else s=g>=0?"前 100 中 · "+C(d)+" <b>第 "+(g+1)+" 名</b>"+k:"我的"+C(d)+"成绩"+k+'<span style="color:var(--dim2)">　未在前 100 中找到</span>'}else s="我在这条榜上的最佳成绩来自「"+C(P[p.charKey]||"未知角色")+"」"+k+'<span style="color:var(--dim2)">　点上方切过去看</span>'}else A==="ready"&&!o?s=l.loading?"正在读取你的成绩…":"暂未读取到你的成绩":s=({day:"今天",week:"本周",month:"本月"}[l.period]||"本周期")+"还没有你的"+C(r)+"成绩，打完一局就上榜";let c="";A==="offline"?c="本地演示数据":c=!l.loading&&!l.error&&Number.isSafeInteger(l.rows.total)?r+" · 本榜 "+l.rows.total+" 人参与 · 展示前 100":r+"各榜前 100 名 · 同分用时短者靠前",t.innerHTML=H+'<span class="rk-fl">'+s+'</span><span class="rk-hint">'+C(c)+"</span>"}function at(){const t=x("rkList");if(!t)return;const r=x("rkBanner");r&&r.remove();let n="";if(A==="offline"?n="当前不在 B站 Toy 环境里，下面显示的是演示数据；发布到 Toy 后会自动读真实榜单。":l.notice&&(n=l.notice),!n)return;const o=document.createElement("div");o.id="rkBanner",o.className="rk-banner",o.textContent=n,t.parentNode.insertBefore(o,t)}let He=0;async function Oe(t){const r=++He,n=l.period,o=l.board,d=n+":"+o,s=()=>r===He&&l.open,c=(k,g)=>{l.rows=k,l.mine=g,l.champ=O(),l.loading=!1,at(),u(),y(),te(),ye(),i()};l.loading=!0,l.error="",l.notice="",l.mine=null,te(),ye();const p=await Ce();if(s()){if(p==="offline"){c(Ie(),null);return}t&&(Date.now()-(ne[d]||0)<we||pe(l.cache[d],n,we))&&(t=!1,j("刚刷新过，暂用缓存榜单",2200)),t&&(ne[d]=Date.now());try{const k=await Ve(n,o,t);if(!s())return;c(k,null);try{const g=await Qe(n,o,t);if(!s())return;l.mine=g}catch(g){if(!s())return;l.notice=fe(g)?je+"，个人成绩暂未更新":"暂未读取到个人成绩"}at(),te(!0),ye()}catch(k){if(!s())return;const g=fe(k)?je:"读取榜单失败",w=l.cache[d],T=Me["mine:"+d];w&&w.window===I(n)?(l.notice=g+" · 显示上次读取的榜单",c(w.value,T&&T.window===w.window?T.value:null)):(l.error=g,c([],null))}}}function Ge(){Be();const t=x("rankPanel");t&&(l.open=!0,t.style.display="flex",e(),u(),y(),v(),i(),l.loading=!0,l.error="",te(),ye(),(async()=>{try{await ie(!1)}catch(r){}i(),await Oe(!1)})())}function Ne(){const t=x("rankPanel");t&&(t.style.display="none"),l.open=!1,He++}const ct={async onEnterGame(){const t="xxjz_auth_ok";let r=!1;try{r=localStorage.getItem(t)==="1"}catch(o){}if(r){if(R)return;try{await ie(!1)}catch(o){}return}if(M)return;if(M=!0,await ie(!1).catch(()=>null))try{localStorage.setItem(t,"1")}catch(o){}},onStoryEnd(t,r){if(!t||!r||r.brawl||r.rankUpload)return;const n={info:Object.freeze({record:t.record||null,score:t.score||0,secs:t.secs||0,charKey:t.charKey||"",maho:t.maho===!0})};return r.rankUpload=n,Ae(n,!1)},showStoryUpload:et,retryStoryUpload:We,open:Ge,close:Ne,_ava:le,_nick:()=>R&&R.nickname||"",_warmNick:()=>{ie(!1).catch(()=>null)}};window.ToyRank=ct,window.openRank=Ge,window.closeRank=Ne,window.addEventListener("resize",()=>{l.open&&e()}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{z||(z=!0,Be())}):(z=!0,Be()),Ce().catch(()=>{})})(),(function(){"use strict";const J="282585016",Z="data:text/javascript,void 0",re="xxjz.unlock.dailyReview",m={ryomen:{key:"ryomen",name:"两面宿傩",seal:"封",kicker:"隐 藏 角 色",lockedDesc:"诅咒之王，默认封印。<br>关注 UP 主后<b>永久解锁</b>，剧情模式与死灭洄游都能使用。",doneDesc:"诅咒之王已解封。<br>剧情模式与死灭洄游都能选择他出战。",goText:"前往关注 UP 主",verifyText:"我已关注 · 验证解锁",goHint:"已跳转 UP 主主页，点「关注」后回到这里点「验证解锁」。",goFail:"无法直接跳转：请在 B站 搜索 UID "+J+" 并关注。",navType:"space",navId:J,webUrl:"https://space.bilibili.com/"+J,tagText:"B站 UID "+J+" · 点此复制",copyText:J,lsKey:"xxjz.sukuna.unlock.v1",cloudKey:"sukuna_unlock",probe:Ue},geto:B("geto","夏油杰","咒灵操术使","BV1JU4H6PEWh"),naoya:B("naoya","禅院直哉","投射咒法使","BV1tDypzkEYF"),naoko:Object.assign(B("naoko","禅院直子 · 全都是杂口","禅院直哉的皮肤「全都是杂口」和 4 个直子表情","BV1muUmzHEE7"),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"皮肤和 4 个直子表情已解锁。<br>在禅院直哉的皮肤菜单中选择「全都是杂口」即可使用。",authorDesc:"UP 主本人无需给自己投币。<br>可直接使用禅院直子皮肤和 4 个直子表情。"}),miwa:B("miwa","三轮霞","新阴流剑士","BV1eKyLz8E5h"),todo:B("todo","东堂葵","不义游戏","BV1fY1JznE4D"),uraume:B("uraume","里梅","冰凝咒法","BV1Vh1VzbEZu"),yuki:B("yuki","九十九由基","星之怒","BV1u91kzKEBj"),choso:B("choso","胀相","赤血操术","BV1t7kWzTEGk"),ishigori:B("ishigori","石流龙","咒力放出","BV18h24zfEUV"),uraumeWinter:Object.assign(B("uraumeWinter","里梅 · 冬夜奉礼","里梅的圣诞皮肤「冬夜奉礼」","BV1Rk2tzgEQ5"),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"已解锁「冬夜奉礼」，可在里梅的皮肤菜单中装备。",authorDesc:"UP 主本人无需给自己投币。<br>在里梅的皮肤菜单中选择「冬夜奉礼」即可使用。"}),miwaSwimsuit:Object.assign(B("miwaSwimsuit","泳装三轮霞 · 水色绮遇","三轮霞的泳装皮肤","BV1oBCEz3EfW"),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"皮肤已解锁。<br>在三轮霞的皮肤菜单中选择「水色绮遇」即可使用。",authorDesc:"UP 主本人无需给自己投币。<br>在皮肤菜单中选择「水色绮遇」即可使用。"}),miwaCatYukata:Object.assign(B("miwaCatYukata","三轮霞 · 夏祭猫影","联动皮肤「夏祭猫影」和 3 个猫猫表情","BV12qyAzSEmi"),{skin:!0,kicker:"联 动 解 锁",doneDesc:"夏祭猫影已解锁。<br>「猫猫惊喜」「猫猫失败」「猫猫得吃」可在表情管理中装备。",authorDesc:"UP 主本人无需给自己投币。<br>可直接使用联动皮肤和 3 个猫猫表情。"})};function B(e,a,i,f){return{key:e,name:a,seal:"封",kicker:"视 频 福 利",lockedDesc:i+"，默认封印。<br>给 UP 主这条视频<b>一键三连</b>（点赞 + 投币 + 收藏）后解锁，游戏会每日复核。",doneDesc:"术式解封。<br>剧情模式与死灭洄游都能选择"+a+"出战。",authorDesc:"UP 主本人，无需给自己投币。<br>"+a+"已直接解封，剧情与死灭洄游都能使用。",goText:"前往视频 · 一键三连",verifyText:"我已三连 · 验证解锁",goHint:"已打开视频，点赞 + 投币 + 收藏后回到这里点「验证解锁」。",goFail:"无法直接跳转：请在 B站 搜索 "+f+" 观看。",navType:"video",navId:f,webUrl:"https://www.bilibili.com/video/"+f,tagText:"视频 "+f+" · 点此复制",copyText:f,lsKey:"xxjz."+e+".unlock.v1",cloudKey:e+"_unlock",probe:()=>Ze(f,a)}}const N="BV1z92LzLEEY";/^BV[0-9A-Za-z]{10}$/.test(N)&&(m.gojoHy=Object.assign(B("gojoHy","五条悟 · 苍蓝所栖","五条悟的高专制服皮肤",N),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"已解锁「苍蓝所栖」，可在五条悟的皮肤菜单中装备。"}));const U=Object.keys(m);let F="idle",q=null;const D={};for(const e of U)D[e]=!1;let _="ryomen",V=!1,Q=null,G=!1,ce=null,we=null,ze=!1,b=null,E=!1,P=!1,$=!1,xe=1200;const Y=1800;let A=null,X=0,R=0;const z={hint:"",kind:"info",trio:null},M=e=>document.getElementById(e);function l(e){return String(e==null?"":e).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a])}function ae(e,a,i){return new Promise((f,u)=>{let y=!1;const v=setTimeout(()=>{y||(y=!0,u(new Error(i+" 超时")))},a);Promise.resolve(e).then(S=>{y||(y=!0,clearTimeout(v),f(S))},S=>{y||(y=!0,clearTimeout(v),u(S))})})}function x(e){try{return localStorage.getItem(e)==="1"}catch(a){return!1}}function C(e,a){try{a?localStorage.setItem(e,"1"):localStorage.removeItem(e)}catch(i){}}function Re(){return!!(window.toy&&typeof window.toy.getAuthorRelation=="function")}function Le(){return F==="offline"&&Re()&&(q=null,F="idle"),q||(F="loading",q=new Promise(e=>{let a=!1;const i=v=>{a||(a=!0,F=v,e(v),v==="offline"&&W())},f=()=>{if(!Re()){i("offline");return}ae(Promise.resolve().then(()=>!window.toy.isSupport||window.toy.isSupport("getAuthorRelation")),2500,"isSupport").then(v=>i(v===!1?"offline":"ready")).catch(()=>i("ready"))};if(Re()){f();return}try{const v=location.protocol;if(v==="file:"||v==="blob:"||v==="about:"){i("offline");return}}catch(v){}const u=document.querySelector('script[src="'+Z+'"]'),y=u||document.createElement("script");u||(y.crossOrigin="anonymous",y.src=Z,y.async=!0,document.head.appendChild(y)),y.addEventListener("load",f),y.addEventListener("error",()=>i("offline")),setTimeout(()=>i("offline"),4500)}),q)}function le(e){if(e==="gojoHy"&&!m.gojoHy)return!1;const a=typeof e=="string"&&m[e]?e:"ryomen";return Fe()||!!D[a]||!m[a].skin&&!1}function Fe(){return E||$}const ve=!!(document.body&&document.body.dataset&&document.body.dataset.publication==="bilibili-toy")||/(^|\.)(bilibilitoy|bilibili)\.com$/i.test(location.hostname),ee=Object.create(null);let Pe=!1,de=!1,Ce=!1;function ie(){const e=document.getElementById&&M("ecCharge");e&&(e.hidden=!ee.openChargePanel||!ee.getChargeUnlock||E||P,e.disabled=de,e.onclick=Je)}let Ie=null;function $e(e,a){const i=e&&e.status,f=i==="ok"&&e.data?e.data.unlocked:void 0,u=typeof f=="boolean",y=$,v=P;if(u||i==="unauthorized"){const S=f===!0;(a===1200||S||i==="unauthorized")&&($=S),(a===Y||!S)&&(P=S),u&&(a===Y||!S)&&Ie!==S&&(Ie=S,window.dispatchEvent(new Event("xxjz-title-charge"))),(y!==$||v!==P)&&Me()}return{known:u,ok:f===!0,status:i}}function rt(){const e=window.toy;if(e&&(["openChargePanel","getChargeUnlock","navigate.space","navigate.video","getIdentityToken"].forEach(a=>{if(typeof e[a.split(".")[0]]!="function"){ee[a]=!1;return}if(typeof e.isSupport!="function"){ee[a]=a!=="openChargePanel"&&a!=="getIdentityToken";return}ae(Promise.resolve().then(()=>e.isSupport(a)),2500,a).then(i=>{ee[a]=!!i,(a==="getChargeUnlock"||a==="openChargePanel")&&ie()}).catch(()=>{})}),!Pe&&typeof e.onChargeUnlockChange=="function"))try{e.onChargeUnlockChange(a=>{const i=xe,f=++X,u=$e(a,i);u.known&&(i===1200&&u.ok||i===Y&&!u.ok)&&Promise.resolve(A).then(()=>{f===X&&ne(!0)})}),Pe=!0}catch(a){}}function Je(e){if(de)return!0;if(E||P||!ee.openChargePanel||!ee.getChargeUnlock)return!1;const a=typeof e=="function"?e:f=>{typeof setEmoteBenefitStatus=="function"&&setEmoteBenefitStatus(f)};de=!0,ie();let i;try{i=window.toy.openChargePanel({minPrice:Y})}catch(f){i=Promise.reject(f)}return ae(i,15e3,"openChargePanel").then(()=>{Ce=!Pe,a("包月权益以 B 站核验为准，返回后自动更新。")}).catch(()=>a("未能打开充电面板，请在 B 站 App 内重试。")).then(()=>{de=!1,ie()}),!0}function ue(){const e=Ce;Ce=!1,(e||!Pe)&&ne(e)}function Me(){ie(),W();try{H()}catch(e){}window.dispatchEvent(new Event("xxjz-author-preview-change"))}function ne(e){if(A)return A;const a=window.toy;if(!a||typeof a.getChargeUnlock!="function")return Promise.resolve({known:!1,status:"charge_api_missing"});if(!e&&Date.now()-R<15e3)return Promise.resolve({known:!1,status:"recent"});R=Date.now();const i=X,f=async u=>{xe=u;const y=await ae(a.getChargeUnlock({minPrice:u}),8e3,"getChargeUnlock");return i===X?$e(y,u):{known:!1,status:"superseded"}};return A=Promise.resolve().then(async()=>{const u=await f(1200);if(!u.ok)return u;let y;try{y=await f(Y)}catch(v){y={known:!1,status:"unavailable"}}return i===X&&y.status!=="unauthorized"&&(y.room=u),y}).catch(()=>({known:!1,status:"unavailable"})).then(u=>(A=null,u)),A}function Te(e){if(m[e].skin&&E){H();return}D[e]||(D[e]=!0,C(m[e].lsKey,!0),fe(e),W(),e==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),e==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change"))),H()}function W(){try{window.applyCharLock?window.applyCharLock():window.applySukunaLock&&window.applySukunaLock()}catch(e){}}const se="xxjz.toy.unlock.pending.v1";let oe={};try{const e=JSON.parse(localStorage.getItem(se));if(e&&typeof e=="object")for(const a of U){const i=e[m[a].cloudKey];(i==="0"||i==="1")&&(oe[m[a].cloudKey]=i)}}catch(e){}function je(){try{localStorage.setItem(se,JSON.stringify(oe))}catch(e){}}function fe(e,a=!0){oe[m[e].cloudKey]=a?"1":"0",je(),window.ToyProfileSync&&window.ToyProfileSync.notify()}async function I(){return F!=="ready"?!1:ze&&!(window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem())?!0:window.ToyProfileSync?window.ToyProfileSync.sync(!1):!1}window.ToyUnlockArchive={keys:U.map(e=>m[e].cloudKey),merge(e,a){const i=Object.assign({},oe);for(const f of U){const u=m[f].cloudKey;if(u in i){e[u]!==i[u]&&(a[u]=i[u]);continue}e[m[f].cloudKey]==="1"&&!D[f]&&(D[f]=!0,C(m[f].lsKey,!0),f==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),f==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change")))}return W(),ze=!0,()=>{for(const f of Object.keys(i))oe[f]===i[f]&&delete oe[f];je()}}};function pe(){if(b)return b;if(!window.toy||typeof window.toy.getAuthorRelation!="function")return Promise.resolve(null);const e=ae(Promise.resolve().then(()=>window.toy.getAuthorRelation()),1e4,"getAuthorRelation").then(a=>{if(b===e){(!a||a.status!=="ok"||!a.data)&&(b=null);const i=!!(a&&a.status==="ok"&&a.data&&a.data.isAuthor===!0);E!==i&&(E=i,Me())}return a||null},a=>{throw b===e&&(b=null,E&&(E=!1,Me())),a});return b=e,e}async function ke(){let e=null;try{e=await pe()}catch(a){e=null}return!!(e&&e.status==="ok"&&e.data&&e.data.isAuthor===!0)}async function Ue(){if(!window.toy||typeof window.toy.getAuthorRelation!="function")return{ok:!1,hint:`当前环境不支持关注状态查询。
请把 B站 App 更新到最新版本后再试。`};const e=await pe(),a=e&&e.data||null,i=e&&e.status||"";return a&&(a.isFollowing||a.isAuthor)?{ok:!0,author:a.isAuthor===!0,toast:a.isAuthor?"作者本人：宿傩已解锁":"关注成功 · 宿傩已解锁"}:i==="unauthorized"?{ok:!1,hint:`还没登录 B站账号。
请先在 App 内登录，再回来点「验证解锁」。`}:i==="unsupported"?{ok:!1,hint:`当前环境无法读取关注状态。
请用 B站 App 打开本游戏。`}:i==="ok"||a?{ok:!1,confirmedMissing:i==="ok"&&!!a&&a.isFollowing===!1&&a.isAuthor===!1,hint:`还没检测到关注。
关注后再点一次「验证解锁」就行。`}:{ok:!1,hint:"暂时读不到关注状态（"+(i||"未知")+"），稍后再试。"}}async function Ze(e,a){if(await ke())return{ok:!0,author:!0,toast:"UP 主本人 · "+a+"已解锁",trio:{liked:!0,coined:!0,faved:!0}};if(!window.toy||typeof window.toy.getVideoUserActions!="function")return{ok:!1,hint:`当前环境不支持视频互动查询。
请把 B站 App 更新到最新版本后再试。`};const i=await ae(window.toy.getVideoUserActions({videos:[{bvid:e}]}),1e4,"getVideoUserActions"),f=i&&i.status||"",u=i&&Array.isArray(i.items)&&i.items[0]||null,y=u&&u.status||f;if(!u||y&&y!=="ok")return y==="unauthorized"?{ok:!1,hint:`还没登录 B站账号。
请先在 App 内登录，再回来点「验证解锁」。`}:y==="unsupported"?{ok:!1,hint:`当前环境读不到视频互动数据。
请用 B站 App 打开本游戏。`}:{ok:!1,hint:"暂时读不到这条视频的互动状态（"+(y||"未知")+"），稍后再试。"};const v={liked:!!u.liked,coined:Number(u.coinCount||0)>0||!!u.coined,faved:!!u.favorited};if(v.liked&&v.coined&&v.faved)return{ok:!0,toast:"三连达成 · "+a+"已解锁",trio:v};const S=[];v.liked||S.push("点赞"),v.coined||S.push("投币"),v.faved||S.push("收藏");const me=u.liked===!1&&v.coined&&u.favorited===!0;return{ok:!1,trio:v,likeOnly:me,confirmedMissing:(!f||f==="ok")&&(u.liked===!1||u.favorited===!1||(u.coinCount===0||u.coined===!1)&&!v.coined),hint:me?`暂未读到点赞状态。
如果视频已显示点赞，请稍后回来重试验证。`:"还差 "+S.join(" + ")+`。
回到视频补齐后，再点一次「验证解锁」。`}}function Ve(e){if(Q)return Q;if(le(_))return Promise.resolve(!0);const a=_,i=m[a];return G=!0,e||(z.hint="正在核对……",z.kind="info",H()),Q=(async()=>{if(await Le()!=="ready")return e||(z.hint=`当前不在 B站 App 内，无法核对。
请从 B站 App 打开本游戏后再试。`,z.kind="err",H()),!1;let u=null;try{u=await i.probe()}catch(y){return e||(z.hint="网络不太稳定，没能核对成功，稍后再试一次。",z.kind="err",H()),!1}return u&&u.ok?(Te(a),e||(Ae(u.toast||i.name+" 已解锁"),setTimeout(j,900)),!0):(e?u&&u.trio&&(z.trio=u.trio):(z.hint=u&&u.hint||"还没达成条件，再来一次。",z.kind="err",z.trio=u&&u.trio||null),H(),!1)})().then(f=>(Q=null,G=!1,H(),f),()=>(Q=null,G=!1,H(),!1)),Q}function Qe(e,a){const i=m[e].lsKey+".likeMissingDay";try{const f=localStorage.getItem(i);return localStorage.setItem(i,a),!!f&&f!==a}catch(f){return!1}}function _e(e){try{localStorage.removeItem(m[e].lsKey+".likeMissingDay")}catch(a){}}async function Ee(){if(F!=="ready")return;const e=new Date,a=[e.getFullYear(),e.getMonth()+1,e.getDate()].join("-");if(we!==a){try{if(localStorage.getItem(re)===a)return}catch(i){}we=a;try{localStorage.setItem(re,a)}catch(i){}b=null;for(const i of U)if(!(m[i].skin&&!D[i]))try{const f=await m[i].probe();if(f.ok)_e(i),Te(i);else if(f.confirmedMissing&&D[i]){const u=await pe();if(!u||u.status!=="ok"||!u.data||u.data.isAuthor!==!1||f.likeOnly&&!Qe(i,a))continue;_e(i),D[i]=!1,C(m[i].lsKey,!1),fe(i,!1),i==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),i==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change"))}}catch(f){}W(),H()}}function De(e){try{if(window.toy&&typeof window.toy.navigate=="function"&&ee["navigate."+e.navType]!==!1)return Promise.resolve(window.toy.navigate({type:e.navType,id:e.navId})).then(()=>!0,()=>!1);if(!ve){const a=window.open(e.webUrl,"_blank");return a&&(a.opener=null),Promise.resolve(!!a)}}catch(a){}return Promise.resolve(!1)}function Xe(){const e=m[_];De(e).then(a=>{!V||e!==m[_]||(z.hint=a?e.goHint:e.goFail,z.kind=a?"info":"err",H())})}function he(){const e=m[_],a=e.copyText,i=()=>Ae((e.navType==="video"?"BV 号已复制：":"UID 已复制：")+a);navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(a).then(i,f):f();function f(){const u=document.createElement("textarea");u.value=a,u.style.position="fixed",u.style.opacity="0",document.body.appendChild(u),u.select();try{document.execCommand("copy"),i()}catch(y){}document.body.removeChild(u)}}const Ye=`
  #unlockPanel {
    z-index:32; display:none;
    /* 盖掉 .overlay 的 padding / overflow：.su-fit 是 inset:0 的整块自适应，
       留着 padding 会多出十几像素横向滚动条 */
    padding:0; overflow:hidden;
    background:radial-gradient(circle at 50% 30%, rgba(52,12,18,.975) 0%, rgba(10,5,12,.99) 62%, rgba(3,2,6,.995) 100%);
    backdrop-filter:blur(3px);
  }
  #unlockPanel .su-fit {
    position:absolute; inset:0; top:0; right:0; bottom:0; left:0; display:flex; align-items:center; justify-content:center;
    padding:14px 22px; box-sizing:border-box; text-align:left;
  }
  #unlockPanel .su-card {
    position:relative; width:760px; max-width:100%; box-sizing:border-box;
    display:flex; align-items:center; gap:26px; padding:24px 28px;
    background:linear-gradient(158deg, rgba(44,18,26,.94) 0%, rgba(14,9,20,.96) 100%);
    border:1px solid rgba(255,120,100,.30); border-radius:16px;
    box-shadow:0 0 46px rgba(255,60,40,.14), inset 0 0 70px rgba(120,20,30,.12);
  }
  #unlockPanel .su-visual { position:relative; flex:0 0 auto; width:132px; }
  #unlockPanel .su-visual canvas { width:132px; height:164px; display:block;
    filter:grayscale(.55) contrast(1.05) brightness(.9); }
  #unlockPanel .su-seal {
    position:absolute; inset:0; top:0; right:0; bottom:0; left:0; display:flex; align-items:center; justify-content:center;
    font-size:44px; font-weight:bold; color:rgba(255,90,74,.85);
    letter-spacing:4px; text-shadow:0 0 22px rgba(255,60,40,.65);
    border:2px solid rgba(255,90,74,.35); border-radius:10px;
    background:rgba(20,4,8,.28); pointer-events:none;
  }
  #unlockPanel .su-body { flex:1 1 auto; min-width:0; }
  #unlockPanel .su-kicker {
    font-size:11px; letter-spacing:.34em; color:#ff8a7a; margin-bottom:5px;
  }
  #unlockPanel .su-name {
    font-size:30px; font-weight:bold; letter-spacing:6px; margin-bottom:8px;
    background:linear-gradient(90deg,#ffb199,#ff5a4a,#c58cff);
    -webkit-background-clip:text; background-clip:text; color:transparent;
  }
  #unlockPanel .su-desc {
    font-size:13px; line-height:1.85; color:#cbb6c6; margin-bottom:16px;
  }
  #unlockPanel .su-desc b { color:#ffd76a; font-weight:normal; }
  #unlockPanel .su-trio { display:none; gap:8px; margin:-6px 0 14px; }
  #unlockPanel .su-trio i {
    font-style:normal; font-size:11.5px; letter-spacing:.12em;
    padding:3px 11px; border-radius:20px;
    border:1px solid rgba(200,150,180,.32); color:#8b7f96;
  }
  #unlockPanel .su-trio i.on {
    color:#ffd76a; border-color:rgba(255,200,90,.62); background:rgba(255,200,90,.10);
    box-shadow:0 0 12px rgba(255,200,90,.14);
  }
  #unlockPanel .su-actions { display:flex; gap:10px; flex-wrap:wrap; }
  #unlockPanel .su-btn {
    font-family:inherit; font-size:14px; letter-spacing:.06em; cursor:pointer;
    padding:9px 20px; border-radius:9px; transition:.15s;
    background:rgba(255,255,255,.06); color:#e6dcf0;
    border:1px solid rgba(200,150,180,.4);
  }
  #unlockPanel .su-btn:hover { background:rgba(255,255,255,.12); border-color:rgba(255,170,150,.7); }
  #unlockPanel .su-btn.gold {
    background:linear-gradient(180deg,#ff8f6e,#c9382a); color:#fff;
    border-color:#ffb199; box-shadow:0 0 16px rgba(255,80,60,.35);
  }
  #unlockPanel .su-btn.gold:hover { filter:brightness(1.1); }
  #unlockPanel .su-btn[disabled] { opacity:.5; cursor:default; }
  #unlockPanel .su-hint {
    margin-top:12px; font-size:12.5px; line-height:1.7; min-height:18px;
    white-space:pre-line; color:#a99bb0;
  }
  #unlockPanel .su-update { margin-top:6px; font-size:12.5px; line-height:1.7; color:#d7c6dc; }
  #unlockPanel .su-hint.err { color:#ff9a9a; }
  #unlockPanel .su-hint.ok { color:#8ee6a8; }
  #unlockPanel .su-uid {
    margin-top:10px; font-size:11.5px; color:#7f7388; cursor:pointer;
    text-decoration:underline; text-underline-offset:3px; display:inline-block;
  }
  #unlockPanel .su-uid:hover { color:#c9b7d8; }
  #unlockPanel .su-x {
    position:absolute; top:12px; right:12px; width:30px; height:30px; border-radius:50%;
    background:rgba(255,255,255,.06); border:1px solid rgba(200,150,160,.4);
    color:#d8ccd8; font-size:17px; line-height:1; cursor:pointer; font-family:inherit;
  }
  #unlockPanel .su-x:hover { background:rgba(255,90,74,.28); }
  #unlockPanel .su-card.done { border-color:rgba(140,240,170,.5); box-shadow:0 0 46px rgba(80,220,140,.18); }
  #unlockPanel .su-card.done .su-seal { display:none; }
  #unlockPanel .su-card.done .su-visual canvas { filter:none; }
  #unlockPanel .su-card.done .su-kicker { color:#8ee6a8; }

  .char-btn.locked, .bw-rb.locked { position:relative; }
  .char-btn.locked canvas, .bw-rb.locked canvas { filter:grayscale(1) brightness(.42) contrast(1.1); }
  .char-btn.locked .char-name, .bw-rb.locked div { color:#7d7590 !important; }
  .ck-mask {
    position:absolute; left:0; right:0; top:0; bottom:22px;
    display:flex; flex-direction:column; gap:3px;
    align-items:center; justify-content:center; pointer-events:none;
  }
  .ck-mask svg { width:17px; height:17px; stroke:#ffd76a; fill:none; stroke-width:1.8;
    filter:drop-shadow(0 0 6px rgba(255,200,90,.6)); }
  .ck-tip { font-size:8.5px; color:#ffd76a; letter-spacing:0; white-space:nowrap;
    text-shadow:0 1px 3px rgba(0,0,0,.85); }
  .bw-rb .ck-mask { bottom:14px; }
  .bw-rb .ck-mask svg { width:13px; height:13px; }
  .bw-rb .ck-tip { display:none; }

  #suToast {
    position:absolute; left:50%; bottom:11%; transform:translate(-50%,10px);
    background:rgba(10,5,14,.95); border:1px solid rgba(255,150,120,.6);
    color:#ffe6dc; font-size:13px; letter-spacing:.06em;
    padding:9px 20px; border-radius:22px; white-space:nowrap;
    box-shadow:0 8px 26px rgba(0,0,0,.6); z-index:41;
    opacity:0; pointer-events:none; transition:opacity .22s, transform .22s;
  }
  #suToast.show { opacity:1; transform:translate(-50%,0); }
  `,et=`
  <div class="su-fit">
    <div class="su-card" id="suCard">
      <div class="su-visual">
        <canvas id="suPortrait" width="132" height="164"></canvas>
        <div class="su-seal" id="suSeal">封</div>
      </div>
      <div class="su-body">
        <div class="su-kicker" id="suKicker">隐 藏 角 色</div>
        <div class="su-name" id="suName">两面宿傩</div>
        <div class="su-desc" id="suDesc"></div>
        <div class="su-trio" id="suTrio"></div>
        <div class="su-actions">
          <button class="su-btn gold" id="suGo">前往关注 UP 主</button>
          <button class="su-btn" id="suVerify">我已关注 · 验证解锁</button>
        </div>
        <div class="su-hint" id="suHint"></div>
        <div class="su-update" id="suUpdate">如果已经关注或三连后还是无法解锁，请更新 B 站 App 版本。</div>
        <span class="su-uid" id="suTag"></span>
      </div>
      <button class="su-x" id="suClose" title="关闭">×</button>
    </div>
  </div>
  `;function ge(){if(M("unlockPanel"))return;const e=document.createElement("style");e.textContent=Ye,document.head.appendChild(e);const a=M("wrap")||document.body,i=document.createElement("div");i.className="overlay",i.id="unlockPanel",i.innerHTML=et,a.appendChild(i);const f=document.createElement("div");f.id="suToast",a.appendChild(f),M("suClose").addEventListener("click",j),i.addEventListener("click",u=>{u.target===i&&j()}),M("suGo").addEventListener("click",Xe),M("suTag").addEventListener("click",he),window.addEventListener("resize",()=>{V&&We()})}function Ae(e,a){const i=M("suToast");i&&(i.textContent=e,i.classList.add("show"),clearTimeout(Ae._t),Ae._t=setTimeout(()=>i.classList.remove("show"),a||2400))}function We(){const e=M("unlockPanel");if(!e||!e.clientWidth)return;const a=e.querySelector(".su-fit");if(!a)return;const i=Math.min(e.clientWidth,window.innerWidth||e.clientWidth),f=Math.min(e.clientHeight||window.innerHeight||540,window.innerHeight||540),u=Math.max(.38,Math.min(1.25,Math.min(i/900,f/480)));a.style.zoom=u.toFixed(4)}function tt(e,a){const i=M("suTrio");if(!i)return;const f=z.trio;if(e.navType!=="video"||a||!f){i.style.display="none";return}i.style.display="flex",i.innerHTML='<i class="'+(f.liked?"on":"")+'">点赞</i><i class="'+(f.coined?"on":"")+'">投币</i><i class="'+(f.faved?"on":"")+'">收藏</i>'}function H(){if(!V)return;const e=m[_],a=M("suCard"),i=M("suHint"),f=M("suKicker"),u=M("suName"),y=M("suDesc"),v=M("suGo"),S=M("suVerify"),me=M("suTag"),O=le(_);a&&a.classList.toggle("done",O);const qe=M("suUpdate");if(qe&&(qe.hidden=O),u&&(u.textContent=e.name),f&&(f.textContent=O?"已 解 锁":e.kicker),y&&(y.innerHTML=O?E&&e.authorDesc?e.authorDesc:e.doneDesc:e.lockedDesc),tt(e,O),v&&(v.textContent=e.goText,v.style.display=O?"none":""),S&&(S.textContent=O?"返 回":G?"正在核对……":e.verifyText,S.disabled=G,S.classList.toggle("gold",O),S.onclick=O?j:()=>Ve(!1)),me&&(me.textContent=e.tagText,me.style.display=O?"none":""),i){let be=z.hint,te=z.kind;const ye=window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem();!O&&ye&&(be=ye+"。尚未确认云端角色记录，不代表角色已丢失。",te="info"),O&&!be&&(be=E&&e.navType==="video"?"UP 主本人已识别，自动跳过投币校验。":e.skin?"已加入可选皮肤。":e.name+" 已加入可选角色。",te="ok"),!O&&!be&&F==="offline"&&(be="连接不到 B站 服务，请检查网络后重试。",te="info"),i.textContent=be||"",i.className="su-hint"+(te==="err"?" err":te==="ok"?" ok":"")}}function nt(){const e=M("suPortrait");if(!(!e||!window.drawCharPortrait))try{window.drawCharPortrait(e,_)}catch(a){}}function Be(e){if(window.ActivityHub&&ActivityHub.openItem(typeof e=="string"?e:"ryomen"))return;_=typeof e=="string"&&m[e]?e:"ryomen",ge();const a=M("unlockPanel");a&&(V=!0,z.hint="",z.kind="info",z.trio=null,a.style.display="flex",We(),H(),nt(),Ve(!0).then(()=>{le(_)||H()}))}function j(){const e=M("unlockPanel");e&&(e.style.display="none"),V=!1,z.hint="",z.kind="info",z.trio=null}window.ToyUnlock={async reconnectBenefits(){if(await Le()!=="ready")return!1;b=null;const[e,a]=await Promise.all([pe(),ne(!0)]);return W(),!!(e&&e.status==="ok"&&e.data&&a&&a.known)},youthAvailable(){return!!m.gojoHy},activityGo(e){return m[e]&&De(m[e])},async activityVerify(e){const a=m[e];if(!a||G||Q)return{hint:"正在核对，请稍后再试"};if(le(e))return{ok:!0};if(await Le()!=="ready")return{hint:"请从 B站 打开游戏并登录后验证"};const i=await a.probe();return i&&i.ok&&Te(e),i||{hint:"未能核对，请稍后再试"}},activityList(){return U.map(e=>({key:e,name:m[e].name,skin:!!m[e].skin,condition:m[e].navType==="video"?"给指定视频点赞、投币并收藏":"关注作者",available:le(e)}))},isAuthorPreview(){return E},titleChargeState(){return E?!0:Ie},hasFullAccess:Fe,hasMonthlyCharge(){return P},async checkRoomCharge(){const e=await ne(!0);return e.room||e},openMonthlyPanel:Je,refreshMonthlyCharge:ne,checkFollow(e){return e&&(b=null),Ue()},async checkEmoteBenefit(e){if(e==="charge")return ne(!0);const a=window.toy,i=e==="medal"?"getAuthorRelation":"";if(!a||!i||typeof a[i]!="function")return{known:!1,status:"unsupported"};try{const f=await ae(a.getAuthorRelation(),8e3,i),u=f&&f.status==="ok"&&f.data?f.data.hasFanMedal:void 0;return{known:typeof u=="boolean",ok:u===!0,status:f&&f.status}}catch(f){return{known:!1,status:"unavailable"}}},openAuthorProfile(){return De(m.ryomen)},openNaokoVideo(){return De(m.naoko)},identityCapability(){return{supported:ee.getIdentityToken===!0,bound:!1}},isUnlocked:le,isLocked(e){return!le(e)},keys:U.slice(),open:Be,close:j,onEnterGame(){ne(!1),!ce&&(ce=Le().then(()=>I()).then(e=>e?Ee():void 0).catch(()=>{}).then(()=>{ce=null}))}},window.openCharUnlock=Be,window.openSukunaUnlock=()=>Be("ryomen");for(const e of U)D[e]=x(m[e].lsKey);document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{ge(),W()}):(ge(),W()),ve&&document.querySelectorAll&&document.querySelectorAll("a.credit-link").forEach(e=>{e.removeAttribute("href"),e.removeAttribute("target"),e.setAttribute("role","link"),e.tabIndex=0,e.style.cursor="pointer",e.addEventListener("keydown",a=>{a.key==="Enter"&&(a.preventDefault(),e.click())}),e.addEventListener("click",a=>{a.preventDefault(),a.stopPropagation(),window.ToyUnlock.openAuthorProfile().then(i=>{!i&&typeof sysToast=="function"&&sysToast("请在 B 站搜索 UID "+J,3e3)})})}),window.XXJZToyStartup=Le().then(e=>(rt(),e!=="ready"?!1:(ke(),ne(!1),window.dispatchEvent(new Event("xxjz-toy-ready")),I()))).then(e=>(W(),e)).catch(()=>!1),typeof window.addEventListener=="function"&&window.addEventListener("focus",ue),document.addEventListener("visibilitychange",()=>{document.hidden||ue()})})();

;
var __HY_CSS=`
/* ============================================================
   怀玉篇 · 剧情运行时样式
   ------------------------------------------------------------
   设计分辨率 960 × 540，整块用 zoom 等比铺满窗口（与主菜单一致）。
   对话框 = 设计稿 A1「经典黑条」；轮盘 = 设计稿 B1「扇形」。

   ⚠ 定位铺满一律写成「inset: 0; top: 0; right: 0; bottom: 0; left: 0;」，别只留 inset。
     inset 简写是 Chromium 87+ 才有的，vivo X9 Plus / 部分华为机的老 WebView 会整条丢弃
     → 覆盖层塌成 0×0，表现就是「轮盘被钉在左上角、标题挤成一列竖字、背景全黑」。
     四向长写是兜底，顺序不能反。
   ============================================================ */

#hyRoot {
  position: fixed; inset: 0; top: 0; right: 0; bottom: 0; left: 0; z-index: 9000;
  display: none; align-items: center; justify-content: center;
  background: radial-gradient(120% 100% at 50% 46%, #0b0a12 0%, #040308 72%);
  overflow: hidden;
  font-family: "Microsoft YaHei", "PingFang SC", "Noto Sans SC", sans-serif;
  -webkit-tap-highlight-color: transparent;
}
#hyRoot.on { display: flex; }

.hy-stage {
  position: relative; width: 960px; height: 540px; overflow: hidden;
  background: #07060b; isolation: isolate; user-select: none;
  box-shadow: 0 26px 70px rgba(0, 0, 0, .7);
}

/* ---------------- 场景底（CSS 版，纯对白时用） ---------------- */
.hy-scene {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; overflow: hidden;
  background: linear-gradient(180deg, var(--s1, #0a0c18), var(--s2, #191428) 58%, var(--s3, #08060e));
  transition: opacity .45s ease;
}
.hy-scene[data-scene="night"] { --s1: #090b16; --s2: #171227; --s3: #07050c; --glow: rgba(126, 203, 255, .16); }
.hy-scene[data-scene="dusk"]  { --s1: #1a1020; --s2: #3a2338; --s3: #0d0810; --glow: rgba(255, 164, 110, .20); }
.hy-scene[data-scene="roof"]  { --s1: #0b0a17; --s2: #241a36; --s3: #08060e; --glow: rgba(185, 163, 255, .20); }
.hy-scene[data-scene="blood"] { --s1: #180a10; --s2: #2c1018; --s3: #0a0508; --glow: rgba(255, 90, 90, .18); }
.hy-scene .glow {
  position: absolute; left: -10%; top: -40%; width: 74%; height: 140%;
  background: radial-gradient(closest-side, var(--glow, rgba(255, 255, 255, .1)), transparent 78%);
}
.hy-scene .bld {
  position: absolute; left: 0; right: 0; bottom: 0; height: 46%;
  background: repeating-linear-gradient(90deg,
    #0a0a12 0 54px, #05050a 54px 62px, #0d0d18 62px 116px,
    #05050a 116px 124px, #08080f 124px 190px, #05050a 190px 198px);
  -webkit-mask-image: linear-gradient(180deg, transparent, #000 26%);
  mask-image: linear-gradient(180deg, transparent, #000 26%);
  opacity: .9;
}
.hy-scene .bld::before {
  content: ''; position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  background-image: radial-gradient(rgba(255, 220, 150, .42) 1px, transparent 1.6px);
  background-size: 27px 23px; opacity: .28;
}
.hy-scene .bld::after {
  content: ''; position: absolute; left: 0; right: 0; top: 0; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255, 215, 106, .4), transparent);
}
.hy-scene .vig {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  background: radial-gradient(120% 92% at 50% 42%, transparent 38%, rgba(0, 0, 0, .62));
}

/* 实景底图（bg/ 目录）：盖住渐变场景，只剩一层压暗与暗角保证立绘 / 文字读得清 */
.hy-photo {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  background-position: center center; background-size: cover; background-repeat: no-repeat;
  opacity: 0;
  transition: opacity .55s ease, filter .45s ease, transform .45s ease;
}
.hy-scene.has-photo { background: #0a0a10; }
.hy-scene.has-photo .hy-photo { opacity: 1; }
.hy-scene.has-photo .glow,
.hy-scene.has-photo .bld { display: none; }
.hy-scene.has-photo .vig {
  background: radial-gradient(118% 96% at 50% 40%, transparent 32%, rgba(0, 0, 0, .5));
}
/* 轮盘当主体时的底图：模糊 + 压暗（放大一点点，避免模糊把边缘啃出白边） */
.hy-scene.is-wheel .hy-photo {
  filter: blur(13px) brightness(.46) saturate(.9);
  transform: scale(1.1);
}
.hy-scene.is-wheel .vig {
  background: radial-gradient(112% 96% at 50% 44%, transparent 26%, rgba(0, 0, 0, .62));
}

/* 战斗底图（huaiyu-maps 的 canvas，已去掉所有平台） */
#hyMapCv {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; width: 960px; height: 540px;
  display: none; opacity: 0; transition: opacity .5s ease;
}
#hyMapCv.on { display: block; opacity: 1; }

/* ---------------- 剧情 CG 关键帧 ----------------
   全屏大图压在景物（0）与立绘（3）之上、点击层（5）与对话条（6）之下。
   挂上时缓慢推近，做一点电影感的 Ken Burns；上下留一道很淡的暗角，底部台词才压得住。
   -------------------------------------------------------- */
.hy-cg {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; z-index: 4; overflow: hidden;
  background: #05040a; opacity: 0; pointer-events: none;
  transition: opacity .55s ease;
}
.hy-cg.on { opacity: 1; }
.hy-cg img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  transform: scale(1);
  transition: transform 9s cubic-bezier(.25, .55, .3, 1);
}
.hy-cg img.kb { transform: scale(1.055); }
.hy-cg::after {
  content: ''; position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none;
  background: linear-gradient(180deg, rgba(4, 3, 8, .34) 0%, transparent 16%,
    transparent 58%, rgba(4, 3, 8, .52) 100%);
}

/* ---------------- 立绘 ---------------- */
.hy-ch {
  position: absolute; bottom: 0; height: 575px; width: auto; z-index: 3;
  filter: drop-shadow(0 12px 26px rgba(0, 0, 0, .6));
  transition: filter .32s ease, opacity .32s ease, transform .38s cubic-bezier(.2, .9, .25, 1);
  pointer-events: none; opacity: 0;
}
.hy-ch.on { opacity: 1; }
/* 入场位移不超过贴边的 24px，否则会在舞台右侧撑出 2px 的横向溢出 */
.hy-ch-l { left: 28px; transform: translateX(-24px); }
.hy-ch-l.on { transform: translateX(0); }
.hy-ch-r { right: 28px; transform: translateX(24px); }
.hy-ch-r.on { transform: translateX(0); }

/* ---------------- A1 · 暗毛玻璃对话框 ----------------
   几何沿用 A1（满宽底条 / 金线 / 梯形姓名牌），材质换成暗色毛玻璃：
   背板压暗 + 大半径模糊，底图与立绘只透出一团柔和的光，不再抢台词。
   -------------------------------------------------------- */
.hy-dlg {
  position: absolute; left: 22px; right: 22px; bottom: 16px; height: 138px;
  padding: 0 120px 0 44px;
  display: flex; align-items: center;
  z-index: 6;
  /* 对话框本身不接事件：整块让给下面的「点击推进层」，点在字上也能继续剧情 */
  pointer-events: none;
  background:
    linear-gradient(180deg, rgba(13, 11, 22, .012) 0%, rgba(8, 7, 15, .05) 55%, rgba(6, 5, 11, .11) 100%);
  -webkit-backdrop-filter: blur(10px) saturate(1.02) brightness(.62);
  backdrop-filter: blur(10px) saturate(1.02) brightness(.62);
  border: 1px solid rgba(255, 226, 172, .14);
  /* 四角同半径：之前上圆下直 + 底部悬空，两个下角是直角悬在半空，看着像圆角没做完 */
  border-radius: 18px;
  box-shadow: 0 10px 26px rgba(0, 0, 0, .22), 0 -10px 26px rgba(0, 0, 0, .16),
    inset 0 1px 0 rgba(255, 255, 255, .08);
  transition: opacity .3s ease, left .3s ease, right .3s ease, bottom .3s ease, height .3s ease,
    padding .3s ease, border-radius .3s ease;
}
/* 顶上那道金光：细线 + 上方一抹柔光，玻璃边缘才立得住。
   两端内收到 30px，避开四角的圆弧，否则线头会从弧线外飘出去。 */
.hy-dlg::before {
  content: ''; position: absolute; left: 30px; right: 30px; top: -1px; height: 1px;
  background: linear-gradient(90deg, transparent 2%, rgba(255, 226, 172, .5) 32%,
    rgba(255, 240, 205, .8) 50%, rgba(255, 226, 172, .5) 68%, transparent 98%);
}
/* 玻璃质感：上方一抹外发光 + 一道极淡的斜向反光，材质才立得住。
   border-radius: inherit 必须加 —— 这层 inset:0 的绝对定位子层不会被父级圆角自动裁掉，
   不继承半径的话四角会顶出四个直角，正是圆角看着"毛"的原因。 */
.hy-dlg::after {
  content: ''; position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; pointer-events: none; z-index: -1;
  border-radius: inherit;
  background:
    linear-gradient(115deg, rgba(255, 255, 255, .07) 0%, rgba(255, 255, 255, 0) 30%,
      rgba(255, 255, 255, 0) 64%, rgba(255, 255, 255, .035) 100%),
    linear-gradient(180deg, rgba(255, 226, 172, .09) 0%, transparent 22%);
}
.hy-who {
  position: absolute; left: 34px; top: -30px; height: 30px; line-height: 30px;
  padding: 0 22px 0 16px; font-size: 15px; letter-spacing: .1em; color: #241a12;
  background: linear-gradient(180deg, #ffeaa8, #d3a447);
  clip-path: polygon(0 0, 100% 0, calc(100% - 14px) 100%, 0 100%);
  font-weight: 700; white-space: nowrap;
  box-shadow: 0 8px 20px rgba(0, 0, 0, .45);
}
.hy-tx {
  font-size: 18px; line-height: 1.82; letter-spacing: .02em; max-width: 800px;
  color: #f6f2ff;
  text-shadow: 0 1px 2px rgba(0, 0, 0, .82), 0 0 12px rgba(0, 0, 0, .66), 0 3px 22px rgba(0, 0, 0, .5);
}
.hy-nx {
  position: absolute; right: 40px; bottom: 20px; width: 26px; height: 26px;
  display: grid; place-items: center; color: #ffd76a; font-size: 14px;
  animation: hy-bob 1.2s ease-in-out infinite;
}
@keyframes hy-bob { 0%, 100% { transform: translateY(0); opacity: .65 } 50% { transform: translateY(5px); opacity: 1 } }

/* 旁白（场上有立绘）：名字牌收起，台词偏灰 */
.hy-stage[data-state="narr"] .hy-who { display: none; }
.hy-stage[data-state="narr"] .hy-tx { color: #cfc7e2; font-style: normal; }

/* 无人物态：黑条收成居中的浮动毛玻璃卡 */
.hy-stage[data-state="none"] .hy-dlg {
  left: 120px; right: 120px; bottom: 58px; height: auto; padding: 21px 34px;
  border: 1px solid rgba(255, 226, 172, .2); border-radius: 14px;
  background: linear-gradient(180deg, rgba(16, 14, 28, .015), rgba(7, 6, 14, .12));
  box-shadow: 0 22px 54px rgba(0, 0, 0, .34), inset 0 1px 0 rgba(255, 255, 255, .09);
  overflow: hidden; text-align: center; display: block;
}
.hy-stage[data-state="none"] .hy-dlg::before { display: none; }
.hy-stage[data-state="none"] .hy-who { display: none; }
.hy-stage[data-state="none"] .hy-tx { max-width: none; margin: 0 auto; font-size: 17px; color: #ded7ef; }
.hy-stage[data-state="none"] .hy-nx { display: none; }

/* ---------------- CG 观影模式 · 电影字幕 ----------------
   播 CG 时不再摆整块玻璃面板（太挡画面），改成贴底的字幕：
   没有边框 / 圆角 / 毛玻璃，只有一道向上淡出的暗色压边；
   姓名牌收成小号金字，和台词上下叠放，画面整块留给 CG。
   -------------------------------------------------------- */
.hy-stage.cg-on .hy-dlg {
  left: 0; right: 0; bottom: 0; height: auto; padding: 54px clamp(56px, 9%, 150px) 30px;
  display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-end;
  gap: 8px; border: 0; border-radius: 0; text-align: left;
  background: linear-gradient(180deg, rgba(4, 3, 9, 0) 0%, rgba(4, 3, 9, .34) 32%,
    rgba(4, 3, 9, .72) 70%, rgba(4, 3, 9, .9) 100%);
  -webkit-backdrop-filter: none; backdrop-filter: none;
  box-shadow: none;
}
.hy-stage.cg-on .hy-dlg::before,
.hy-stage.cg-on .hy-dlg::after { display: none; }
.hy-stage.cg-on .hy-who {
  position: static; height: auto; line-height: 1;
  padding: 2px 0 2px 14px; font-size: 13px; letter-spacing: .22em; font-weight: 600;
  color: #ffd98a; background: none; clip-path: none; box-shadow: none;
  border-left: 2px solid rgba(255, 210, 130, .72);
  text-shadow: 0 1px 6px rgba(0, 0, 0, .85);
}
.hy-stage.cg-on .hy-tx {
  max-width: min(820px, 78%); margin: 0; font-size: 17px; line-height: 1.72; text-align: left;
  text-shadow: 0 1px 3px rgba(0, 0, 0, .92), 0 0 22px rgba(0, 0, 0, .72);
}
.hy-stage.cg-on .hy-nx { right: 24px; bottom: 16px; }

/* 立绘四态 */
.hy-stage[data-state="none"] .hy-ch { opacity: 0; }
.hy-stage[data-state="solo-l"] .hy-ch-r { opacity: 0; }
.hy-stage[data-state="solo-r"] .hy-ch-l { opacity: 0; }
/* 非说话方：压暗而不是变半透明 —— 实景底图下 opacity 会让人物透出背景，像幽灵 */
.hy-stage[data-state="duo-l"] .hy-ch-r,
.hy-stage[data-state="duo-r"] .hy-ch-l {
  opacity: .9;
  filter: brightness(.68) saturate(.58) drop-shadow(0 12px 26px rgba(0, 0, 0, .65));
}
/* 旁白：只闻其声，两侧立绘全部退场（不再压暗留着）。
   transform 固定在 0，退场只做淡出 —— 否则每次旁白都会把人物往两侧推一下再滑回来，很晃。 */
.hy-stage[data-state="narr"] .hy-ch { opacity: 0; }
.hy-stage[data-state="narr"] .hy-ch-l,
.hy-stage[data-state="narr"] .hy-ch-r { transform: translateX(0); }

/* ---------------- HUD：跳过 / 退出 ---------------- */
.hy-hud { position: absolute; top: 0; left: 0; right: 0; z-index: 12; pointer-events: none; }
.hy-hud > * { pointer-events: auto; }
.hy-exit {
  position: absolute; left: 16px; top: 14px; width: 34px; height: 34px;
  border-radius: 50%; cursor: pointer; font-family: inherit; font-size: 17px; line-height: 1;
  color: #cfc7e2; background: rgba(12, 10, 18, .72);
  border: 1px solid rgba(255, 255, 255, .16);
  display: grid; place-items: center; transition: .18s;
}
.hy-exit:hover { color: #ffd76a; border-color: rgba(255, 215, 106, .55); background: rgba(30, 24, 40, .9); }
.hy-skip {
  position: absolute; right: 16px; top: 14px; height: 32px; padding: 0 16px;
  border-radius: 999px; cursor: pointer; font-family: inherit;
  font-size: 13px; letter-spacing: .18em; color: #ffe6a8;
  background: rgba(12, 10, 18, .74);
  border: 1px solid rgba(255, 215, 106, .45);
  display: none; align-items: center; gap: 6px; transition: .18s;
}
.hy-skip.on { display: flex; }
.hy-skip:hover { background: rgba(255, 215, 106, .16); border-color: #ffd76a; color: #fff3cc; }
.hy-skip i { font-style: normal; font-size: 11px; opacity: .85; }

/* ---------------- 退出二次确认 ----------------
   叉号贴着屏幕左上角，很容易误触；退出又不保留任何进度，先问一句。
   ------------------------------------------------ */
.hy-confirm {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; z-index: 20; display: none;
  align-items: center; justify-content: center;
  background: rgba(4, 3, 8, .62);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
}
.hy-confirm.on { display: flex; }
.hy-confirm-box {
  width: 340px; padding: 26px 26px 20px; text-align: center;
  border-radius: 16px;
  background: linear-gradient(180deg, rgba(26, 21, 38, .97), rgba(14, 11, 22, .97));
  border: 1px solid rgba(255, 226, 172, .24);
  box-shadow: 0 18px 50px rgba(0, 0, 0, .55);
}
.hy-confirm-tx {
  font-size: 15px; line-height: 1.9; color: #ece6fb; letter-spacing: .04em;
}
.hy-confirm-btns { display: flex; gap: 10px; margin-top: 20px; }
.hy-confirm-btns button {
  flex: 1; height: 38px; border-radius: 999px; cursor: pointer; font-family: inherit;
  font-size: 13px; letter-spacing: .16em; transition: .18s;
  background: rgba(255, 255, 255, .06); color: #d8d1ea;
  border: 1px solid rgba(255, 255, 255, .18);
}
.hy-confirm-btns button:hover { background: rgba(255, 255, 255, .13); color: #fff; }
.hy-confirm-btns .danger { color: #ffe6a8; border-color: rgba(255, 215, 106, .5); }
.hy-confirm-btns .danger:hover { background: rgba(255, 215, 106, .16); border-color: #ffd76a; color: #fff3cc; }

/* ---------------- 轮盘 · B1 扇形 ---------------- */
/* 实景底图上的轮盘：底图已经模糊压暗过了，这里只补两条上下暗带 */
.hy-scene.has-photo ~ .hy-wheel::before {
  content: ''; position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; z-index: 1;
  background:
    linear-gradient(180deg, rgba(4, 3, 8, .58) 0%, transparent 24%,
      transparent 66%, rgba(4, 3, 8, .62) 100%),
    radial-gradient(56% 56% at 50% 46%, rgba(4, 3, 8, .34), transparent 78%);
  pointer-events: none;
}
.hy-wheel { position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; display: none; }
.hy-wheel.on { display: block; }

.w-head {
  position: absolute; left: 0; right: 0; top: 18px; text-align: center; z-index: 5;
  font-size: 26px; letter-spacing: .34em; color: #f7f0dd;
  text-shadow: 0 0 34px rgba(255, 215, 106, .38);
}
.w-head small { display: block; margin-top: 2px; font-size: 11.5px; letter-spacing: .26em; color: #9b93a8; }

/* 用 auto margin 居中，不走 50% + 负 margin —— 手机上 zoom 时百分比会被算偏 */
.w-frame { position: absolute; left: 0; right: 0; top: 78px; width: 400px; height: 400px; margin: 0 auto; z-index: 4; }
.w-frame svg { display: block; width: 100%; height: 100%; }
/* 盘面与名字都【不】用 CSS transform 做旋转 —— 角度直接烘进扇区的 path、分隔线和名字锚点（见 applyRot）。
   踩过的坑，别再走回头路：
   · CSS transform + transform-box/transform-origin：老内核（Chromium < 64）没有 transform-box，
     原点按包围盒算，盘会绕错的圆心甩出去。
   · 改用 SVG 属性 transform="rotate(deg cx cy)"：浏览器会把它解析成「已用的 CSS transform」，
     于是元素上残留的任何 transform-origin 都会【再叠加一次原点】—— 圆心随角度漂移，
     实测转 180° 时盘心从 (540,341) 跑到 (990,791)，整块盘飞出屏幕。
   · 烘进几何就完全没有「原点」这回事，新旧内核一律绕 (200,200)，且不需要任何 CSS 辅助。 */
.w-lab { pointer-events: none; }

.w-foot {
  position: absolute; left: 0; right: 0; bottom: 14px; z-index: 6; min-height: 42px;
  display: flex; align-items: center; justify-content: center; gap: 18px;
}
.w-res {
  font-size: 15px; letter-spacing: .2em; color: #8f88a0;
  opacity: .6; transition: .35s;
}
.w-res.on { color: #ffd76a; opacity: 1; text-shadow: 0 0 26px rgba(255, 215, 106, .5); }
.w-res b { font-size: 22px; letter-spacing: .12em; margin-right: 8px; }

/* 中心「转」直接画在 SVG 用户坐标里：和盘面同心，不受 zoom / 百分比定位影响 */
.w-hub-g { cursor: pointer; }
.w-hub-g .hub-halo { fill: rgba(255, 215, 106, .055); transition: .2s; }
.w-hub-g .hub-face { transition: .2s; }
.w-hub-g .hub-word { transition: .2s; }
.w-hub-g:hover .hub-halo { fill: rgba(255, 215, 106, .16); }
.w-hub-g:hover .hub-face { stroke: rgba(255, 232, 160, .95); }
.w-hub-g.off { cursor: default; }
.w-hub-g.off .hub-halo { fill: transparent; }
.w-hub-g.off .hub-face { stroke: rgba(120, 108, 150, .8); }
.w-hub-g.off .hub-word { fill: #6b6187; }

.w-next {
  height: 40px; padding: 0 30px; border-radius: 999px; cursor: pointer;
  font-family: inherit; font-size: 14px; letter-spacing: .22em; color: #1a1218;
  background: linear-gradient(180deg, #ffe89a, #c99a34);
  border: none; opacity: 0; pointer-events: none; transition: .28s;
}
.w-next.on { opacity: 1; pointer-events: auto; }
.w-next:hover { filter: brightness(1.08); }

/* 粉丝特权：盘左侧竖排。没有对应权益时整块不渲染，
   未关注者只看到一条「重掷 · 关注解锁」的引导。 */
.w-priv {
  position: absolute; left: 40px; top: 178px; width: 196px; z-index: 6;
  display: flex; flex-direction: column; gap: 9px;
}
.w-priv-t {
  font-size: 10.5px; letter-spacing: .32em; color: rgba(255, 215, 106, .62);
  text-align: center; margin-bottom: 1px;
}
.w-pv {
  display: flex; align-items: center; justify-content: space-between; gap: 8px;
  height: 40px; padding: 0 13px; border-radius: 10px; cursor: pointer;
  font-family: inherit; font-size: 13.5px; letter-spacing: .2em; color: #ffe9a8;
  background: linear-gradient(180deg, rgba(56, 43, 30, .9), rgba(22, 17, 14, .92));
  border: 1px solid rgba(255, 215, 106, .4);
  box-shadow: 0 6px 18px rgba(0, 0, 0, .45), inset 0 1px 0 rgba(255, 230, 160, .14);
  transition: .18s;
}
.w-pv span { pointer-events: none; }
.w-pv em { font-style: normal; font-size: 11.5px; letter-spacing: .04em; color: #ffd76a; pointer-events: none; }
.w-pv:hover { filter: brightness(1.12); }
.w-pv.on {
  border-color: rgba(255, 215, 106, .95);
  box-shadow: 0 0 22px rgba(255, 215, 106, .32), inset 0 1px 0 rgba(255, 230, 160, .25);
}
.w-pv.dim {
  opacity: .45; cursor: default; color: #b4abc2;
  background: rgba(18, 15, 26, .68); border-color: rgba(255, 255, 255, .1);
  box-shadow: none;
}
.w-pv.dim em { color: #978ea6; }
.w-priv-tip {
  margin-top: 2px; font-size: 10.5px; line-height: 1.5; letter-spacing: .06em;
  color: rgba(200, 190, 215, .6); text-align: center;
}
/* 选中（偏向 / 定命）的扇区描金 */
.w-frame svg .w-sel { stroke: #ffd76a; stroke-width: 3.2; }

/* ---------------- 战前页（街机 VS 风） ----------------
   构图全部按 .hy-stage 的 960×540 舞台像素固定摆位，不随窗口变 ——
   舞台整体由 fit() 用 zoom 缩放，这里只要摆一次就能在任何屏幕上对上。
   左右两块斜切色域 + 中间一道光缝把画面劈成「咒力（冷）」与「杀气（暖）」两半。 */
.hy-battle {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  display: none; z-index: 7; overflow: hidden;
}
.hy-battle.on { display: block; }

/* 底：把 canvas 画的地图压成暗底，再叠一层很重的暗角，人物才跳得出来。
   底边压到 .88 就够 —— 底部不再挂技能条，压太死会留一条无内容的死黑带。 */
.hy-battle .b-veil {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  background:
    radial-gradient(66% 58% at 50% 44%, rgba(4, 3, 8, .1) 0%, rgba(4, 3, 8, .74) 100%),
    linear-gradient(180deg, rgba(4, 3, 8, .8) 0%, rgba(4, 3, 8, .48) 26%,
      rgba(4, 3, 8, .44) 60%, rgba(4, 3, 8, .88) 100%);
}
/* 斜切色域：clip-path 用 -webkit- 前缀兜住老内核 */
.b-half { position: absolute; left: 0; top: 0; right: 0; bottom: 0; pointer-events: none; }
.b-half.l {
  background: linear-gradient(115deg, rgba(10, 42, 74, .92) 0%, rgba(10, 42, 74, .34) 62%, rgba(10, 42, 74, 0) 100%);
  -webkit-clip-path: polygon(0 0, 54% 0, 46% 100%, 0 100%);
  clip-path: polygon(0 0, 54% 0, 46% 100%, 0 100%);
}
.b-half.r {
  background: linear-gradient(245deg, rgba(74, 12, 18, .94) 0%, rgba(74, 12, 18, .34) 62%, rgba(74, 12, 18, 0) 100%);
  -webkit-clip-path: polygon(54% 0, 100% 0, 100% 100%, 46% 100%);
  clip-path: polygon(54% 0, 100% 0, 100% 100%, 46% 100%);
}
.b-seam {
  position: absolute; left: 0; top: 0; right: 0; bottom: 0; pointer-events: none;
  background: linear-gradient(180deg, rgba(160, 224, 255, .95), rgba(255, 255, 255, .62) 48%, rgba(255, 120, 96, .95));
  -webkit-clip-path: polygon(53.5% 0, 54.05% 0, 46.55% 100%, 46% 100%);
  clip-path: polygon(53.5% 0, 54.05% 0, 46.55% 100%, 46% 100%);
  filter: drop-shadow(0 0 20px rgba(255, 255, 255, .4));
}

/* 顶部斜切标题带：战斗 / 地图名 / 副题 */
.b-banner {
  position: absolute; left: 50%; top: 26px; z-index: 7;
  transform: translateX(-50%) skewX(-8deg);
  display: flex; align-items: center; white-space: nowrap;
  padding: 8px 24px;
  background: rgba(8, 6, 12, .82);
  border-top: 1px solid rgba(255, 215, 106, .5);
  border-bottom: 1px solid rgba(255, 215, 106, .22);
  box-shadow: 0 10px 34px rgba(0, 0, 0, .6);
}
.b-banner > * { transform: skewX(8deg); }
.b-kick {
  margin-right: 14px; padding-bottom: 3px; font-size: 10px; letter-spacing: .28em; color: #ffd76a;
  border-bottom: 1px solid rgba(255, 215, 106, .4);
}
.b-name {
  margin: 0; font-family: "Source Han Serif SC", "Noto Serif SC", "Songti SC", SimSun, serif;
  font-size: 21px; font-weight: 700; letter-spacing: .1em; color: #fff8ea;
  text-shadow: 0 0 22px rgba(255, 215, 106, .28);
}
.b-sub { margin-left: 14px; font-size: 9px; letter-spacing: .22em; color: rgba(226, 214, 236, .72); }

/* 人物：左右各占半边，立绘贴底、名字压在立绘下缘（街机那种人名压腿上的排法） */
.b-vs { position: absolute; left: 0; top: 0; right: 0; bottom: 0; z-index: 5; }
.b-vs .side { position: absolute; top: 0; bottom: 0; width: 50%; }
.b-vs .side.l { left: 0; }
.b-vs .side.r { right: 0; }
.b-vs .side img {
  position: absolute; bottom: 132px; height: 322px; width: auto; display: block;
  filter: drop-shadow(0 18px 30px rgba(0, 0, 0, .9)) drop-shadow(0 0 44px rgba(120, 200, 255, .18));
}
.b-vs .side.r img {
  filter: drop-shadow(0 18px 30px rgba(0, 0, 0, .9)) drop-shadow(0 0 44px rgba(255, 90, 70, .2));
}
.b-vs .side.l img { left: 78px; }
.b-vs .side.r img { right: 78px; }
/* 人名：Arial Black 打底（无 CJK 字模时逐字回落到雅黑 900），靠双色错位投影做街机的「撞色描边」 */
.b-vs .side span {
  position: absolute; bottom: 74px; display: block; white-space: nowrap;
  font-family: "Arial Black", Impact, "Microsoft YaHei", sans-serif; font-weight: 900;
  font-size: 44px; line-height: 1; letter-spacing: .04em; color: #fff;
  transform: skewX(-8deg);
  text-shadow:
    3px 0 0 rgba(255, 60, 90, .55), -3px 0 0 rgba(60, 190, 255, .55),
    0 5px 0 rgba(0, 0, 0, .55), 0 12px 26px rgba(0, 0, 0, .8);
}
.b-vs .side.l span { left: 62px; }
.b-vs .side.r span {
  right: 62px;
  text-shadow:
    3px 0 0 rgba(255, 120, 60, .55), -3px 0 0 rgba(120, 60, 255, .5),
    0 5px 0 rgba(0, 0, 0, .55), 0 12px 26px rgba(0, 0, 0, .8);
}
/* 中间大字 VS */
.b-vs .vs {
  position: absolute; left: 50%; top: 214px; transform: translateX(-50%) skewX(-8deg);
  font-family: "Arial Black", Impact, sans-serif; font-weight: 900; text-align: center;
  font-size: 92px; line-height: .9; letter-spacing: .02em; color: #fff8ea;
  text-shadow:
    -5px 0 0 rgba(255, 70, 70, .85), 5px 0 0 rgba(70, 190, 255, .85),
    0 0 46px rgba(255, 255, 255, .4), 0 10px 0 rgba(0, 0, 0, .45);
}
.b-vs .vs::after {
  content: ""; display: block; height: 3px; margin: 8px auto 0; width: 118px;
  background: linear-gradient(90deg, transparent, #ffd76a, transparent);
}

/* 开战：PRESS TO START + 斜切厚底金按钮（样式只在战前页生效，结局卡的 .b-btn 不受影响） */
.b-act {
  position: absolute; left: 50%; bottom: 34px; z-index: 9;
  transform: translateX(-50%); text-align: center;
}
.b-press {
  margin-bottom: 7px; font-size: 8px; letter-spacing: .5em; text-indent: .5em;
  color: rgba(255, 215, 106, .78);
  animation: b-blink 1.15s steps(1, end) infinite;
}
@keyframes b-blink { 0%, 55% { opacity: 1 } 56%, 100% { opacity: .18 } }
.hy-battle .b-btn {
  display: block; height: 42px; padding: 0 64px; border: none; border-radius: 0; cursor: pointer;
  font-family: inherit; font-size: 17px; letter-spacing: .34em; color: #170f08;
  background: linear-gradient(180deg, #ffe9a8, #d9a63a);
  transform: skewX(-10deg);
  box-shadow: 0 8px 0 rgba(120, 80, 20, .55), 0 16px 34px rgba(0, 0, 0, .62);
  transition: transform .12s, box-shadow .12s, filter .2s;
}
.hy-battle .b-btn > span { display: block; transform: skewX(10deg); text-indent: .34em; }
.hy-battle .b-btn:hover {
  filter: brightness(1.1);
  transform: skewX(-10deg) translateY(-2px);
  box-shadow: 0 10px 0 rgba(120, 80, 20, .55), 0 20px 40px rgba(0, 0, 0, .65);
}
.hy-battle .b-btn:active {
  transform: skewX(-10deg) translateY(3px);
  box-shadow: 0 4px 0 rgba(120, 80, 20, .55), 0 8px 20px rgba(0, 0, 0, .6);
}
.b-btn {
  height: 44px; padding: 0 34px; border-radius: 999px; cursor: pointer; font-family: inherit;
  font-size: 15px; letter-spacing: .22em; transition: .18s;
  color: #1a1218; background: linear-gradient(180deg, #ffe89a, #c99a34); border: none;
}
.b-btn:hover { filter: brightness(1.08); transform: translateY(-1px); }
.b-btn.ghost {
  background: rgba(14, 11, 20, .82); color: #d9d2e8;
  border: 1px solid rgba(255, 255, 255, .22);
}
.b-btn.ghost:hover { border-color: rgba(255, 215, 106, .6); color: #ffe6a8; }

/* 入场：左右对撞 + VS 砸下。
   一律用 animation + both 而不在基础规则里写 opacity: 0 ——
   万一老内核不支持 @keyframes，元素照常显示，不会整块消失。 */
.b-vs .side { animation: b-inL .5s cubic-bezier(.2, .8, .2, 1) both; }
.b-vs .side.r { animation-name: b-inR; }
@keyframes b-inL { from { opacity: 0; transform: translateX(-64px); } to { opacity: 1; transform: none; } }
@keyframes b-inR { from { opacity: 0; transform: translateX(64px); } to { opacity: 1; transform: none; } }
.b-vs .vs { animation: b-slam .5s cubic-bezier(.2, 1.6, .4, 1) .24s both; }
@keyframes b-slam {
  from { opacity: 0; transform: translateX(-50%) skewX(-8deg) scale(2.4); }
  to   { opacity: 1; transform: translateX(-50%) skewX(-8deg) scale(1); }
}
.b-banner { animation: b-fade .5s ease .1s both; }
.b-warn { animation: b-fade .5s ease .52s both; }
.b-act { animation: b-fade .5s ease .62s both; }
@keyframes b-fade { from { opacity: 0 } to { opacity: 1 } }

/* 占位结果面板 */
.b-res {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; display: none; place-items: center; z-index: 3;
  background: rgba(4, 3, 8, .58);
  -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px);
}
.b-res.on { display: grid; }
.b-res .box {
  width: 520px; padding: 26px 30px 24px; border-radius: 14px; text-align: center;
  background: rgba(9, 8, 14, .9); border: 1px solid rgba(255, 215, 106, .32);
  box-shadow: 0 24px 60px rgba(0, 0, 0, .7);
}
.b-res .box h4 { font-size: 13px; letter-spacing: .4em; color: #9b93a8; font-weight: 400; }
.b-res .box p { margin: 10px 0 20px; font-size: 13px; letter-spacing: .06em; color: #8b8399; line-height: 1.8; }

/* 进入战斗的状态提示（被偷袭 / 察觉）：斜切小标签挂在 VS 下方 */
.b-warn {
  position: absolute; left: 50%; top: 336px; z-index: 6;
  transform: translateX(-50%) skewX(-8deg);
  padding: 6px 20px; white-space: nowrap;
  background: rgba(10, 22, 34, .82); border-left: 3px solid #6fd0ff;
  font-size: 11px; letter-spacing: .1em; color: #bcd8ea;
}
.b-warn > span { display: inline-block; transform: skewX(8deg); }
.b-warn b { margin-right: 10px; letter-spacing: .26em; color: #8fd8ff; }
.b-warn.bad { background: rgba(40, 10, 12, .84); border-left-color: #ff6a5a; color: #f2bdb5; }
.b-warn.bad b { color: #ff7a6a; }


/* ---------------- 结局卡 ---------------- */
.hy-end { position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; display: none; z-index: 10; }
.hy-end.on { display: block; animation: hy-fade .7s ease both; }
@keyframes hy-fade { from { opacity: 0 } to { opacity: 1 } }
.hy-end .veil {
  position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0;
  background: radial-gradient(80% 70% at 50% 42%, rgba(20, 14, 26, .82), rgba(3, 2, 6, .97));
}
/* 有实景底图时改成从左往右的压暗，让右侧还能看见一点场景 */
.hy-end.has-photo .veil {
  background:
    linear-gradient(100deg, rgba(4, 3, 8, .97) 0%, rgba(4, 3, 8, .92) 40%,
      rgba(4, 3, 8, .62) 70%, rgba(4, 3, 8, .46) 100%);
}
/* 底图本身就是那一幕、又不叠立绘时（E2），遮罩可以轻一大截：
   画面里的石壁和血迹要看得见，左侧只要压到白字读得清就够。 */
.hy-end.has-photo.no-cast .veil {
  background:
    linear-gradient(100deg, rgba(4, 3, 8, .84) 0%, rgba(4, 3, 8, .70) 36%,
      rgba(4, 3, 8, .30) 66%, rgba(4, 3, 8, .10) 100%);
}
/* 有实景底图时立绘必须实心：半透明会透出背后的光带，像挖了个洞 */
.hy-end.has-photo .portrait {
  opacity: 1;
  filter: brightness(.94) drop-shadow(0 0 34px rgba(0, 0, 0, .9)) drop-shadow(0 18px 44px rgba(0, 0, 0, .8));
}
.hy-end .portrait {
  position: absolute; right: 40px; bottom: 0; height: 470px; width: auto; opacity: .5;
  filter: blur(1px) brightness(.8);
}
.hy-end .card {
  position: absolute; left: 78px; top: 84px; width: 560px;
}
.hy-end .kick { font-size: 11.5px; letter-spacing: .52em; color: rgba(255, 215, 106, .62); }
.hy-end .kick i { font-style: normal; color: #6f6785; }
.hy-end h2 {
  margin: 12px 0 6px; font-size: 46px; letter-spacing: .1em; font-weight: 700; color: #f7f0dd;
  text-shadow: 0 0 46px rgba(255, 215, 106, .3);
}
.hy-end .sub { font-size: 15px; letter-spacing: .3em; color: #b3aac6; }
.hy-end .line {
  margin-top: 26px; padding-left: 18px; border-left: 2px solid rgba(255, 215, 106, .55);
  font-size: 17px; line-height: 2; color: #ded7ef; max-width: 480px;
}
.hy-end .acts { margin-top: 34px; display: flex; gap: 14px; }

/* 底图本身就是结局画面（no-cast）时，背景多为明亮大图：
   字要压得住，金色小标、副标题这些弱色文字都得补一层暗晕。 */
.hy-end.no-cast h2 {
  text-shadow: 0 2px 14px rgba(0, 0, 0, .6), 0 0 46px rgba(255, 215, 106, .34);
}
.hy-end.no-cast .kick { color: rgba(255, 215, 106, .92); text-shadow: 0 1px 8px rgba(0, 0, 0, .85); }
.hy-end.no-cast .kick i { color: rgba(226, 218, 242, .78); }
.hy-end.no-cast .sub { color: #d8cfe8; text-shadow: 0 1px 8px rgba(0, 0, 0, .85); }
.hy-end.no-cast .line { text-shadow: 0 1px 8px rgba(0, 0, 0, .7); }

/* ---------------- 提示条 ---------------- */
.hy-toast {
  position: absolute; left: 50%; top: 62px; transform: translateX(-50%) translateY(-8px);
  z-index: 20; padding: 9px 20px; border-radius: 999px; white-space: nowrap;
  background: rgba(12, 10, 18, .92); border: 1px solid rgba(255, 215, 106, .34);
  color: #ffe6a8; font-size: 13px; letter-spacing: .14em;
  opacity: 0; pointer-events: none; transition: .3s;
}
.hy-toast.on { opacity: 1; transform: translateX(-50%) translateY(0); }

/* 点击推进的透明层 */
.hy-hit { position: absolute; inset: 0; top: 0; right: 0; bottom: 0; left: 0; z-index: 5; display: none; cursor: pointer; }
.hy-hit.on { display: block; }
`;(function(P){"use strict";var f=document.getElementById("hyStyle");f||(f=document.createElement("style"),f.id="hyStyle",document.head.appendChild(f)),f.textContent=__HY_CSS})(window),(function(P){"use strict";const f={W:1440,H:810,GROUND:740,VW:1200,VH:675,MAX_CAM_X:240,MAX_CAM_Y:135},ue={wood:{name:"木栈道",h:26,edge:"#d8a86a"},stone:{name:"石台",h:28,edge:"#cfc8b4"},roof:{name:"瓦檐",h:32,edge:"#e0c9a0"},rope:{name:"注连绳",h:30,edge:"#efe3c8"},mono:{name:"巨石块",h:36,edge:"#d9cdb2"},grass:{name:"草坡",h:26,edge:"#9ec06a"},ofuda:{name:"咒符浮板",h:22,edge:"#bfe8dc"}},K=[{id:"kyoto-1",theme:"kyoto",v:1,map:"京都结界",name:"千本鸟居",desc:"朱红鸟居夹出的参道，石阶一路向上",platforms:[{x:150,y:560,w:230,style:"wood"},{x:470,y:462,w:260,style:"wood"},{x:800,y:560,w:240,style:"wood"},{x:1120,y:430,w:200,style:"wood"}]},{id:"kyoto-2",theme:"kyoto",v:2,map:"京都结界",name:"结界石阶",desc:"层层石阶与半透明结界壁，落点错开",platforms:[{x:110,y:600,w:190,style:"stone"},{x:360,y:508,w:165,style:"stone"},{x:600,y:415,w:205,style:"stone"},{x:880,y:508,w:185,style:"stone"},{x:1140,y:372,w:190,style:"stone"}]},{id:"kyoto-3",theme:"kyoto",v:3,map:"京都结界",name:"咒符回廊",desc:"垂满咒符的木回廊，中段悬着符板",platforms:[]},{id:"kyoto-4",theme:"kyoto",v:4,map:"京都结界",name:"断崖参道",desc:"断崖残柱，踏石跳跃跨度最大",platforms:[{x:95,y:600,w:175,style:"stone"},{x:330,y:495,w:155,style:"stone"},{x:560,y:615,w:165,style:"stone"},{x:770,y:462,w:175,style:"stone"},{x:1015,y:555,w:175,style:"stone"},{x:1240,y:420,w:180,style:"stone"}]},{id:"hoju-1",theme:"hoju",v:1,map:"薨星宫",name:"星之胎",desc:"注连绳缠绕的巨木树心，夜灯环伺",platforms:[{x:160,y:555,w:235,style:"roof"},{x:520,y:445,w:245,style:"rope"},{x:880,y:555,w:225,style:"roof"},{x:1160,y:425,w:200,style:"rope"}]},{id:"hoju-2",theme:"hoju",v:2,map:"薨星宫",name:"薨星回廊",desc:"瓦檐连绵的屋顶回廊，一路向上登高",platforms:[{x:130,y:520,w:215,style:"roof"},{x:415,y:415,w:185,style:"roof"},{x:695,y:335,w:205,style:"roof"},{x:980,y:435,w:195,style:"roof"},{x:1225,y:540,w:180,style:"roof"}]},{id:"hoju-3",theme:"hoju",v:3,map:"薨星宫",name:"星之井",desc:"竖直井道，绳索垂落，中央一汪星水",platforms:[{x:245,y:600,w:155,style:"stone"},{x:470,y:500,w:145,style:"stone"},{x:690,y:400,w:145,style:"stone"},{x:915,y:500,w:145,style:"stone"},{x:1140,y:600,w:155,style:"stone"}]},{id:"hoju-4",theme:"hoju",v:4,map:"薨星宫",name:"天元之间",desc:"内殿悬挂注连绳，烛火照着木质高台",platforms:[{x:170,y:540,w:245,style:"rope"},{x:535,y:435,w:265,style:"rope"},{x:920,y:540,w:245,style:"rope"},{x:1155,y:395,w:200,style:"stone"}]},{id:"bousei-1",theme:"bousei",v:1,map:"盘星教",name:"巨石参道",desc:"两列巨石碑夹道，斜阳拉出长影",platforms:[{x:145,y:555,w:205,style:"mono"},{x:430,y:465,w:185,style:"mono"},{x:700,y:375,w:185,style:"mono"},{x:980,y:465,w:185,style:"mono"},{x:1245,y:555,w:165,style:"mono"}]},{id:"bousei-2",theme:"bousei",v:2,map:"盘星教",name:"光柱广场",desc:"光柱穿云而下，开阔石板广场",platforms:[]},{id:"bousei-3",theme:"bousei",v:3,map:"盘星教",name:"内殿",desc:"列柱环绕的内殿，正中一尊石像",platforms:[{x:120,y:555,w:205,style:"mono"},{x:395,y:455,w:175,style:"mono"},{x:655,y:355,w:195,style:"stone"},{x:925,y:455,w:175,style:"mono"},{x:1195,y:555,w:205,style:"mono"}]},{id:"bousei-4",theme:"bousei",v:4,map:"盘星教",name:"后山庭",desc:"草坡与残柱，最贴近野地的一张",platforms:[{x:175,y:600,w:185,style:"grass"},{x:420,y:498,w:205,style:"grass"},{x:715,y:600,w:205,style:"grass"},{x:1e3,y:498,w:195,style:"grass"},{x:1250,y:415,w:170,style:"grass"}]}];function H(e){let o=2166136261;for(let l=0;l<e.length;l++)o^=e.charCodeAt(l),o=Math.imul(o,16777619);return o>>>0}function X(e){let o=e>>>0;return function(){o|=0,o=o+1831565813|0;let l=Math.imul(o^o>>>15,1|o);return l=l+Math.imul(l^l>>>7,61|l)^l,((l^l>>>14)>>>0)/4294967296}}function Le(e,o,l,t){const a=e.createLinearGradient(0,o,0,l);for(const n of t)a.addColorStop(n[0],n[1]);return a}function p(e,o,l,t,a,n){e.fillStyle=n,e.fillRect(o,l,t,a)}function se(e,o,l){e.beginPath(),e.moveTo(o[0][0],o[0][1]);for(let t=1;t<o.length;t++)e.lineTo(o[t][0],o[t][1]);e.closePath(),e.fillStyle=l,e.fill()}function Ee(e,o,l,t,a,n){e.save(),e.globalAlpha=a===void 0?1:a;const s=n&&n.dim||0,d=m=>{if(!s)return m;const i=parseInt(m.slice(1),16),g=1-s;return"rgb("+Math.round((i>>16&255)*g)+","+Math.round((i>>8&255)*g)+","+Math.round((i&255)*g)+")"},k=n&&n.w||132*t,c=168*t,h=n&&n.pw||16*t;p(e,o-k/2,l-c,h,c,d("#c9412d")),p(e,o+k/2-h,l-c,h,c,d("#a72c21")),p(e,o-k/2,l-c,3*t,c,d("#e8704b")),p(e,o+k/2-h,l-c,3*t,c,d("#cd5638")),p(e,o-k/2-2*t,l-11*t,h+4*t,11*t,d("#948c76")),p(e,o+k/2-h-2*t,l-11*t,h+4*t,11*t,d("#7f7864")),se(e,[[o-k/2-22*t,l-c-7*t],[o+k/2+22*t,l-c-7*t],[o+k/2+16*t,l-c+6*t],[o-k/2-16*t,l-c+6*t]],d("#c8432c")),p(e,o-k/2-6*t,l-c+7*t,k+12*t,8*t,d("#ab2f21")),p(e,o-7*t,l-c+13*t,14*t,17*t,d("#bd3928")),p(e,o-k/2+4*t,l-c+30*t,k-8*t,7*t,d("#a92e22")),e.restore()}function Pe(e,o,l,t,a){e.save(),e.globalAlpha=.28+a*.5;const n=e.createRadialGradient(o,l,2,o,l,52*t);n.addColorStop(0,"rgba(255,190,110,.9)"),n.addColorStop(1,"rgba(255,150,70,0)"),e.fillStyle=n,e.beginPath(),e.arc(o,l,52*t,0,Math.PI*2),e.fill(),e.restore(),p(e,o-9*t,l-12*t,18*t,22*t,"#f3d9a4"),p(e,o-9*t,l-14*t,18*t,4*t,"#3a2620"),p(e,o-9*t,l+9*t,18*t,3*t,"#3a2620"),p(e,o-1*t,l-11*t,2*t,20*t,"rgba(150,90,50,.5)")}function Ge(e,o,l,t){p(e,o-30*t,l-10*t,60*t,10*t,"#8b8571"),p(e,o-30*t,l-10*t,60*t,3*t,"#a8a28a"),p(e,o-20*t,l-18*t,40*t,9*t,"#948e79"),p(e,o-9*t,l-66*t,18*t,50*t,"#9e9782"),p(e,o-9*t,l-66*t,5*t,50*t,"#b6b096"),p(e,o-24*t,l-74*t,48*t,9*t,"#8b8571"),p(e,o-19*t,l-108*t,38*t,35*t,"#6f6a58");const a=e.createRadialGradient(o,l-92*t,2,o,l-92*t,54*t);a.addColorStop(0,"rgba(255,214,146,.85)"),a.addColorStop(1,"rgba(255,166,80,0)"),e.fillStyle=a,e.beginPath(),e.arc(o,l-92*t,54*t,0,Math.PI*2),e.fill(),p(e,o-12*t,l-103*t,24*t,25*t,"#f7e2b0"),p(e,o-12*t,l-103*t,24*t,3*t,"#e2c184"),se(e,[[o-35*t,l-108*t],[o+35*t,l-108*t],[o+15*t,l-128*t],[o-15*t,l-128*t]],"#77725e"),p(e,o-35*t,l-110*t,70*t,4*t,"#5f5b4a"),e.fillStyle="#8c8670",e.beginPath(),e.arc(o,l-133*t,5*t,0,Math.PI*2),e.fill()}function Ue(e,o,l,t,a){if(!(l-o<12)){p(e,o,t,l-o,a,"#9a9481"),e.save(),e.strokeStyle="rgba(92,88,70,.4)",e.lineWidth=1.4;for(let n=t+13;n<t+a-2;n+=14)e.beginPath(),e.moveTo(o,n),e.lineTo(l,n),e.stroke();e.restore(),p(e,o,t,l-o,6,"#b0aa92");for(let n=o+6;n<=l;n+=62)p(e,n-5,t-36,10,42,"#8d8771"),p(e,n-5,t-36,3.5,42,"#aaa48b"),p(e,n-8,t-40,16,5,"#a09a82");p(e,o,t-32,l-o,7,"#8d8771"),p(e,o,t-17,l-o,6,"#96907a")}}function Re(e,o,l,t,a,n){const s=(n-.5)*6;se(e,[[o-t/2+s,l],[o+t/2+s,l],[o+t/2-5+s*.6,l-a],[o-t/2+5+s*.6,l-a]],"#c6b992"),se(e,[[o-t/2+s,l],[o-t/2+t*.34+s,l],[o-t/2+t*.34+2+s*.6,l-a],[o-t/2+5+s*.6,l-a]],"#ded2ac"),e.strokeStyle="rgba(120,104,70,.28)",e.lineWidth=1.5;for(let d=1;d<5;d++){const k=l-a*(d/5);e.beginPath(),e.moveTo(o-t/2+4+s*.6,k),e.lineTo(o+t/2-4+s*.6,k),e.stroke()}p(e,o-t/2+s,l-16,t,5,"rgba(96,124,64,.5)")}function ze(e,o,l,t,a){e.save(),e.globalAlpha=a===void 0?1:a,e.fillStyle="#f2ece0",e.beginPath(),e.moveTo(o,l),e.lineTo(o+7*t,l),e.lineTo(o+3*t,l+9*t),e.lineTo(o+8*t,l+9*t),e.lineTo(o+4*t,l+18*t),e.lineTo(o-4*t,l+18*t),e.lineTo(o,l+9*t),e.lineTo(o-5*t,l+9*t),e.closePath(),e.fill(),e.restore()}function Ae(e,o,l,t,a,n){e.save(),e.globalAlpha=a,e.translate(o,l),e.rotate(n||0),p(e,-7,0,14,t,"#f6efdd"),p(e,-7,0,14,5,"#d9c7a0"),p(e,-2.5,10,5,t-22,"rgba(178,40,44,.72)"),p(e,-4.5,t-12,9,2.5,"rgba(178,40,44,.5)"),e.restore()}function Xe(e,o,l){e.save(),e.globalAlpha=.22,e.fillStyle="#000",e.beginPath(),e.ellipse(o.x+o.w/2,o.y+66,o.w*.5,11,0,0,Math.PI*2),e.fill(),e.restore()}function Oe(e,o,l){const t=ue[o.style]||ue.stone,a=o.h||t.h,n=o.y,s=o.x,d=o.w,k=X(H(o.style+Math.round(s)+"_"+Math.round(n)+"_"+Math.round(d)));if(o.style==="ofuda"&&(e.save(),e.globalAlpha=.35,e.strokeStyle="#cfe8df",e.lineWidth=1,e.beginPath(),e.moveTo(s+14,0),e.lineTo(s+14,n-6),e.stroke(),e.beginPath(),e.moveTo(s+d-14,0),e.lineTo(s+d-14,n-6),e.stroke(),e.restore()),o.style==="wood"){p(e,s,n,d,a,"#6b3a24"),p(e,s,n,d,a*.42,"#8d4f30"),p(e,s,n,d,4,"#b06a3e");for(let c=0;c<d;c+=46)p(e,s+c,n+a*.2,1.5,a*.8,"rgba(40,20,12,.35)");for(let c=18;c<d-10;c+=72)p(e,s+c,n+a,7,9,"#5a2f1e");p(e,s-3,n-6,9,a+10,"#9d2228"),p(e,s+d-6,n-6,9,a+10,"#9d2228"),p(e,s-3,n-6,3,a+10,"#c04a44"),p(e,s+d-6,n-6,3,a+10,"#c04a44")}else if(o.style==="stone"){p(e,s,n,d,a,"#8d8776"),p(e,s,n,d,5,"#b9b2a0"),p(e,s,n+5,d,3,"rgba(70,66,54,.35)");for(let c=0;c<d;c+=58)p(e,s+c,n+8,1.5,a-8,"rgba(60,56,46,.3)");for(let c=0;c<d;c+=22)k()>.55&&p(e,s+c,n-3,10+k()*12,4,"rgba(90,124,58,.75)");p(e,s,n+a,d,6,"#6b6656")}else if(o.style==="roof"){e.beginPath(),e.moveTo(s-10,n+2),e.quadraticCurveTo(s+4,n-8,s+22,n),e.lineTo(s+d-22,n),e.quadraticCurveTo(s+d-4,n-8,s+d+10,n+2),e.lineTo(s+d+10,n+12),e.quadraticCurveTo(s+d-4,n+6,s+d-22,n+12),e.lineTo(s+22,n+12),e.quadraticCurveTo(s+4,n+6,s-10,n+12),e.closePath(),e.fillStyle="#4a2b2e",e.fill(),p(e,s-4,n+12,d+8,a-12,"#332024"),e.strokeStyle="rgba(150,120,110,.4)",e.lineWidth=1;for(let c=14;c<d;c+=18)e.beginPath(),e.moveTo(s+c,n+12),e.lineTo(s+c,n+a),e.stroke();p(e,s+6,n+2,d-12,3,"rgba(210,180,160,.45)")}else if(o.style==="rope"){p(e,s,n,d,a,"#6d4a2c"),p(e,s,n,d*.5,a,"#795333"),p(e,s,n,d,4,"#a3764a"),e.fillStyle="#cbb894";for(let c=0;c<d;c+=24)e.beginPath(),e.ellipse(s+c+12,n+9,11,6,0,0,Math.PI*2),e.fill();e.strokeStyle="rgba(120,100,70,.5)",e.lineWidth=1;for(let c=0;c<d;c+=24)e.beginPath(),e.moveTo(s+c+4,n+4),e.lineTo(s+c+20,n+14),e.stroke();for(let c=34;c<d-20;c+=96)ze(e,s+c,n+15,1,.95)}else if(o.style==="mono"){p(e,s,n,d,a,"#b3a681"),p(e,s,n,d,6,"#d7cba6"),p(e,s,n+6,d,4,"rgba(80,70,48,.3)");for(let c=0;c<d;c+=74)p(e,s+c,n+10,2,a-10,"rgba(90,80,58,.35)");e.strokeStyle="rgba(110,96,68,.45)",e.lineWidth=2,e.beginPath();for(let c=0;c<d;c+=74)e.moveTo(s+c+30,n+14),e.lineTo(s+c+30,n+a-6);e.stroke(),p(e,s,n+a,d,5,"#8a7f5f")}else if(o.style==="grass"){p(e,s,n,d,a,"#5b6b3a"),p(e,s,n,d,7,"#6e8244"),e.strokeStyle="#8fae5c",e.lineWidth=2;for(let c=3;c<d;c+=7){const h=4+k()*9;e.beginPath(),e.moveTo(s+c,n),e.lineTo(s+c+(k()-.5)*6,n-h),e.stroke()}p(e,s,n+a,d,5,"#43361f")}else if(o.style==="ofuda"){e.save(),e.globalAlpha=.9,p(e,s,n,d,a,"rgba(210,240,232,.22)"),e.strokeStyle="rgba(190,232,220,.85)",e.lineWidth=1.5,e.strokeRect(s+.5,n+.5,d-1,a-1),p(e,s,n,d,3,"rgba(220,250,242,.9)");const c=e.createLinearGradient(0,n,0,n+40);c.addColorStop(0,"rgba(160,230,215,.28)"),c.addColorStop(1,"rgba(160,230,215,0)"),e.fillStyle=c,e.fillRect(s,n,d,40);for(let h=16;h<d-10;h+=44)Ae(e,s+h,n+a,26,.6,Math.sin(l*.04+h)*.1);e.restore()}}function De(e,o,l){for(const t of o.platforms)Xe(e,t);for(const t of o.platforms)Oe(e,t,l)}function pe(e,o,l,t,a,n){e.fillStyle=Le(e,0,f.H,[[0,"#c2d794"],[.32,"#93b56d"],[.62,"#5f8443"],[1,"#2b3d22"]]),e.fillRect(0,0,a,n);const s=300-l.x*.08,d=70-l.y*.05,k=e.createRadialGradient(s,d,10,s,d,560);if(k.addColorStop(0,"rgba(255,248,206,.62)"),k.addColorStop(.4,"rgba(240,240,170,.22)"),k.addColorStop(1,"rgba(190,210,130,0)"),e.fillStyle=k,e.fillRect(0,0,a,n),o.v===2){e.save(),e.globalAlpha=.13+Math.sin(t*.02)*.03,e.strokeStyle="#bfe9d8",e.lineWidth=1;const c=-l.x*.5,h=-l.y*.5;for(let m=-40;m<f.H;m+=44)for(let i=-40;i<f.W*.8;i+=50){const g=i+c+(m/44%2?25:0),T=m+h;e.beginPath();for(let S=0;S<6;S++){const R=Math.PI/3*S+Math.PI/6,G=g+Math.cos(R)*25,E=T+Math.sin(R)*25;S?e.lineTo(G,E):e.moveTo(G,E)}e.closePath(),e.stroke()}e.restore()}}function Ie(e,o,l){const t=e.createLinearGradient(0,0,0,560);t.addColorStop(0,"rgba(232,246,238,.95)"),t.addColorStop(.3,"rgba(206,228,196,.62)"),t.addColorStop(.72,"rgba(158,186,132,.16)"),t.addColorStop(1,"rgba(120,148,92,0)"),e.fillStyle=t,e.fillRect(0,0,f.W,560);const a=X(H(o.id+"ray"));e.save(),e.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const g=470+i*190+a()*40,T=46+a()*26;e.beginPath(),e.moveTo(g,-30),e.lineTo(g+T,-30),e.lineTo(g+T+230,f.GROUND-60),e.lineTo(g+150,f.GROUND-60),e.closePath(),e.fillStyle="rgba(255,240,184,.085)",e.fill()}e.restore();const n=e.createLinearGradient(0,260,0,f.GROUND);n.addColorStop(0,"rgba(150,180,120,0)"),n.addColorStop(.55,"rgba(120,150,96,.18)"),n.addColorStop(1,"rgba(70,94,58,.34)"),e.fillStyle=n,e.fillRect(0,260,f.W,f.GROUND-260);const s=X(H(o.id+"leafbg"));for(let i=0;i<64;i++){const g=s()*f.W,T=40+s()*520,S=50+s()*95,R=T/620;e.fillStyle="rgba("+Math.round(38+R*18+s()*18)+","+Math.round(72+R*22+s()*30)+","+Math.round(34+s()*16)+","+(.1+s()*.14).toFixed(2)+")",e.beginPath(),e.ellipse(g,T,S,S*.66,0,0,Math.PI*2),e.fill()}const d=X(H(o.id+"far"));for(let i=0;i<7;i++){const g=70+i*210+d()*46,T=20+d()*22;p(e,g,150,T,f.GROUND-140,"rgba(34,32,20,.55)"),p(e,g,150,3.5,f.GROUND-140,"rgba(150,158,104,.32)"),p(e,g+T-3,150,3,f.GROUND-140,"rgba(20,24,14,.35)")}const k=X(H(o.id+"crown")),c=[[-50,56,205,128],[175,-18,195,112],[368,-54,180,98],[548,-96,160,78],[700,-108,130,62],[860,-100,150,72],[1020,-92,172,86],[1206,-44,190,104],[1404,22,210,134],[-40,190,130,120],[1478,200,132,124]];for(const i of c){const g=i[0],T=i[1],S=i[2],R=i[3];e.fillStyle="rgba(18,36,18,.94)",e.beginPath(),e.ellipse(g,T,S,R,0,0,Math.PI*2),e.fill();for(let G=0;G<11;G++){const E=k()*Math.PI*2,te=k(),q=g+Math.cos(E)*S*.62*te,ce=T+Math.sin(E)*R*.5*te-R*.1,ge=S*(.13+k()*.14);e.fillStyle="rgba("+Math.round(54+k()*30)+","+Math.round(92+k()*42)+","+Math.round(38+k()*24)+",.82)",e.beginPath(),e.ellipse(q,ce,ge,ge*.7,0,0,Math.PI*2),e.fill()}for(let G=0;G<6;G++){const E=g+(k()-.4)*S*1.15,te=T+(k()-.15)*R*1,q=S*(.07+k()*.08);e.fillStyle="rgba("+Math.round(160+k()*40)+","+Math.round(190+k()*40)+","+Math.round(96+k()*40)+",.5)",e.beginPath(),e.ellipse(E,te,q,q*.62,0,0,Math.PI*2),e.fill()}}const h=[[38,236,96,170],[1402,262,104,186]];for(const i of h){const g=i[0],T=i[1],S=i[2],R=i[3];e.fillStyle="rgba(16,32,16,.9)",e.beginPath(),e.ellipse(g,T,S,R,0,0,Math.PI*2),e.fill();for(let G=0;G<9;G++){const E=g+(k()-.5)*S*1.7,te=T+(k()-.5)*R*1.7,q=S*(.2+k()*.2);e.fillStyle="rgba("+Math.round(40+k()*26)+","+Math.round(74+k()*34)+","+Math.round(32+k()*20)+",.85)",e.beginPath(),e.ellipse(E,te,q,q*.78,0,0,Math.PI*2),e.fill()}}const m=e.createRadialGradient(760,90,10,760,90,430);m.addColorStop(0,"rgba(255,247,208,.42)"),m.addColorStop(1,"rgba(255,236,168,0)"),e.fillStyle=m,e.fillRect(320,0,900,560)}function w(e,o,l){const t=X(H(o.id+"mid"));if(o.v===1){const a=e.createLinearGradient(0,f.GROUND-320,0,f.GROUND);a.addColorStop(0,"rgba(232,240,196,0)"),a.addColorStop(1,"rgba(232,240,196,.20)"),e.fillStyle=a,e.fillRect(0,f.GROUND-320,f.W,320)}else if(o.v===2)for(let a=0;a<7;a++){const n=60+a*220;p(e,n,f.GROUND-256,22,256,"#48503f"),p(e,n,f.GROUND-256,7,256,"#6b7359"),p(e,n-9,f.GROUND-268,40,15,"#5c6450"),Ae(e,n+11,f.GROUND-206,52,.85,Math.sin(l*.03+a)*.06),Pe(e,n+11,f.GROUND-292,.7,.35+Math.sin(l*.05+a)*.15)}else if(o.v===3){p(e,0,f.GROUND-268,f.W,16,"#4a2d1a");for(let a=0;a<10;a++){const n=30+a*152;p(e,n,f.GROUND-268,24,268,"#5a3a22"),p(e,n,f.GROUND-268,7,268,"#7d5331"),Ae(e,n+12,f.GROUND-210,58,.85,Math.sin(l*.028+a*.7)*.07)}}else{for(let a=0;a<4;a++){const n=150+a*350+t()*60;e.save(),e.translate(n,f.GROUND-30-t()*30),e.rotate(-.26-t()*.2),Ee(e,0,0,.82+t()*.2,.42),e.restore()}for(let a=0;a<9;a++){const n=40+a*170+t()*50,s=90+t()*150;se(e,[[n,f.GROUND],[n+30,f.GROUND],[n+23,f.GROUND-s],[n+9,f.GROUND-s-18]],"rgba(54,52,40,.78)"),p(e,n+2,f.GROUND-s,6,s,"rgba(96,92,70,.35)")}}}function ne(e,o,l){const t=f.GROUND,a=720,n=6,d={1:560,2:520,3:540,4:480}[o.v]||560,k=1020*(d/560),c=56,h=.7,m=e.createRadialGradient(a,t-150,30,a,t-150,540);m.addColorStop(0,"rgba(26,22,14,.32)"),m.addColorStop(.55,"rgba(26,22,14,.15)"),m.addColorStop(1,"rgba(26,22,14,0)"),e.fillStyle=m,e.fillRect(0,0,f.W,t);const i=d*Math.pow(h,n-1),g=t+2,T=t-3-(n-1)*c,S=k*.15,R=k/2*(i/d)+6,G=W=>T+(g-T)*Math.pow(1-W,1.35),E=W=>S+(R-S)*((W-g)/(T-g)),te=[];for(let W=0;W<n;W++){const N=d*Math.pow(h,W);te.push({h:N,s:N/168,baseY:t-3-W*c,w:k*(N/d),pw:Math.max(5,17*(N/168))})}for(let W=n-1;W>=1;W--){const N=te[W],_=E(N.baseY)-2,D=N.w/2+N.pw/2+14;if(D-_<8)continue;const B=N.baseY,Q=W===1?t:te[W-1].baseY+6;for(const $ of[-1,1]){const Ce=a+$*_,Ye=a+$*D,me=Math.min(Ce,Ye),Ne=Math.abs(Ye-Ce);p(e,me,B,Ne,Q-B,"#8f8a75"),p(e,me,B,Ne,8,"#b3ac95"),p(e,me,B+8,Ne,4,"rgba(46,42,30,.22)"),e.strokeStyle="rgba(76,72,56,.18)",e.lineWidth=1;for(let Te=B+30;Te<Q-4;Te+=22)e.beginPath(),e.moveTo(me,Te),e.lineTo(me+Ne,Te),e.stroke()}}const q=X(H(o.id+"bush")),ce=(W,N,_,D)=>{e.fillStyle="rgba(22,40,20,.95)",e.beginPath(),e.ellipse(W,N-D*.4,_,D*.62,0,0,Math.PI*2),e.fill();for(let B=0;B<8;B++){const Q=W+(q()-.5)*_*1.6,$=N-D*.42+(q()-.5)*D*.8,Ce=D*(.2+q()*.2);e.fillStyle=B%2?"rgba(58,96,40,.92)":"rgba(94,136,56,.78)",e.beginPath(),e.ellipse(Q,$,Ce,Ce*.72,0,0,Math.PI*2),e.fill()}for(let B=0;B<5;B++)e.fillStyle="rgba(176,206,104,.34)",e.beginPath(),e.ellipse(W+(q()-.5)*_*1.2,N-D*.68+(q()-.5)*D*.5,D*.13,D*.085,0,0,Math.PI*2),e.fill()};ce(a-S-62,t+4,104,84),ce(a-S-196,t+4,78,62),ce(a+S+62,t+4,104,84),ce(a+S+196,t+4,78,62);const ge=t-42;Ue(e,0,a-S-4,ge,42),Ue(e,a+S+4,f.W,ge,42);const Se=16;for(let W=0;W<Se;W++){const N=G(W/Se),_=G((W+1)/Se),D=E(N),B=E(_),Q=1-W/Se*.58,$=Math.max(2,Math.min(10,(N-_)*.42));e.beginPath(),e.moveTo(a-D,N-$),e.lineTo(a+D,N-$),e.lineTo(a+B,_),e.lineTo(a-B,_),e.closePath(),e.fillStyle="rgb("+Math.round(146*Q)+","+Math.round(139*Q)+","+Math.round(118*Q)+")",e.fill(),p(e,a-D,N-$,D*2,$,"rgb("+Math.round(82*Q)+","+Math.round(78*Q)+","+Math.round(66*Q)+")"),e.strokeStyle="rgba(242,236,212,"+(.62*Q).toFixed(3)+")",e.lineWidth=1.8,e.beginPath(),e.moveTo(a-D,N-$),e.lineTo(a+D,N-$),e.stroke(),e.strokeStyle="rgba(72,68,54,"+(.4*Q).toFixed(3)+")",e.lineWidth=2.4,e.beginPath(),e.moveTo(a-D,N-$),e.lineTo(a-B,_),e.stroke(),e.beginPath(),e.moveTo(a+D,N-$),e.lineTo(a+B,_),e.stroke()}const he=e.createLinearGradient(0,g,0,T);he.addColorStop(0,"rgba(235,228,205,.10)"),he.addColorStop(1,"rgba(235,228,205,0)"),e.beginPath(),e.moveTo(a-S*.42,g),e.lineTo(a+S*.42,g),e.lineTo(a+R*.42,T),e.lineTo(a-R*.42,T),e.closePath(),e.fillStyle=he,e.fill();for(let W=te.length-1;W>=0;W--){const N=te[W];Ee(e,a,N.baseY,N.s,.97,{dim:W*.045,w:N.w,pw:N.pw})}const F=e.createRadialGradient(a,T-40,6,a,T-40,210);F.addColorStop(0,"rgba(255,216,156,.34)"),F.addColorStop(1,"rgba(255,190,120,0)"),e.fillStyle=F,e.beginPath(),e.arc(a,T-40,210,0,Math.PI*2),e.fill(),Ge(e,a-S-112,t-4,1.18),Ge(e,a+S+112,t-4,1.18)}function ye(e,o,l){const t=f.GROUND;if(p(e,0,t,f.W,f.H-t,"#20261a"),o.v===1){for(let n=t;n<f.H;n+=34){const s=(n-t)/34;p(e,0,n,f.W,31,Math.round(s)%2?"#a49c86":"#b3ab93"),p(e,0,n,f.W,4,"#cfc6ab"),p(e,0,n+31,f.W,3,"rgba(48,44,34,.42)");for(let d=s%2?26:60;d<f.W;d+=96)p(e,d,n,2,31,"rgba(64,60,46,.22)")}p(e,0,t-6,f.W,6,"#c3bba0");for(let n=0;n<f.W;n+=30)p(e,n,t-4,18,4,"rgba(96,132,58,.62)");const a=X(H(o.id+"sun"));e.save(),e.globalCompositeOperation="lighter";for(let n=0;n<9;n++){const s=40+a()*(f.W-80),d=t+18+a()*(f.H-t-34),k=e.createRadialGradient(s,d,4,s,d,96);k.addColorStop(0,"rgba(255,246,196,.26)"),k.addColorStop(1,"rgba(255,240,170,0)"),e.fillStyle=k,e.beginPath(),e.ellipse(s,d,110,28,0,0,Math.PI*2),e.fill()}e.restore()}else if(o.v===2){p(e,0,t,f.W,f.H-t,"#4a4a3c");for(let a=t;a<f.H;a+=26)p(e,0,a,f.W,24,"#7c7866"),p(e,0,a,f.W,3,"#96917c");p(e,0,t-5,f.W,5,"#a49d86")}else if(o.v===3){p(e,0,t,f.W,f.H-t,"#3a2618");for(let a=0;a<f.W;a+=66)p(e,a,t,60,44,"#6b462a"),p(e,a,t,60,4,"#8a5c37"),p(e,a,t+40,60,4,"rgba(30,18,10,.5)");p(e,0,t-4,f.W,4,"#8a5c37");for(let a=0;a<f.W;a+=330)p(e,a,t-120,22,120,"#5c3a22"),p(e,a,t-120,6,120,"#7d5231")}else{p(e,0,t,f.W,f.H-t,"#3a3529");const a=X(H(o.id+"rock"));for(let n=-20;n<f.W+20;n+=74){const s=12+a()*22;se(e,[[n,t+2],[n+20,t-s*.5],[n+52,t-s*.2],[n+78,t+2]],"#5d5741"),p(e,n,t+2,78,f.H-t,n%148?"#4a4534":"#443f30")}p(e,0,t,f.W,5,"#6d6750");for(let n=0;n<f.W;n+=46)a()>.5&&p(e,n,t-3,14,4,"rgba(96,128,58,.55)")}}function Je(e,o,l,t,a,n){e.fillStyle=Le(e,0,f.H,[[0,"#07070b"],[.4,"#150e13"],[.72,"#26141a"],[1,"#0b0709"]]),e.fillRect(0,0,a,n);const s=640-l.x*.05,d=120-l.y*.04,k=e.createRadialGradient(s,d,20,s,d,460);k.addColorStop(0,"rgba(150,50,60,.22)"),k.addColorStop(1,"rgba(60,10,20,0)"),e.fillStyle=k,e.fillRect(0,0,a,n);const c=X(H(o.id+"star"));for(let h=0;h<70;h++){const m=(c()*a+l.x*.06)%a,i=c()*240;e.globalAlpha=.15+c()*.5,p(e,m,i,1.5,1.5,"#d9c9d6")}e.globalAlpha=1}function Ve(e,o,l,t,a,n){const s=720-(1-(a===void 0?.22:a))*t.x,d=f.GROUND-(1-(n===void 0?.18:n))*t.y,k=[{rx:245,ry:84,cy:d-234,s:.55,n:8,body:"rgba(30,19,21,.96)",roof:"rgba(44,28,31,.97)",win:"rgba(255,166,90,.16)"},{rx:355,ry:100,cy:d-166,s:.72,n:9,body:"rgba(35,22,24,.97)",roof:"rgba(50,32,35,.98)",win:"rgba(255,170,94,.2)"}];for(const c of k){const h=c.n;for(let m=0;m<=h;m++){const i=.04*Math.PI+Math.PI*.92*(m/h),g=Math.sin(i),T=s+Math.cos(i)*c.rx,S=c.cy+g*c.ry;if(T<-280||T>f.W+280)continue;const R=(150+m*53%42)*c.s,G=(64+m*29%14)*c.s,E=G*.52;p(e,T-R/2,S-E,R,E+2,c.body),se(e,[[T-R/2-8,S-E+1],[T+R/2+8,S-E+1],[T+R/2-2,S-G],[T-R/2+2,S-G]],c.roof),p(e,T-R/2+2,S-G-3,R-4,3,c.roof),m%2===0&&(p(e,T-R/4-4,S-E*.72,8,5,c.win),p(e,T+R/4-4,S-E*.72,8,5,c.win))}}}function re(e,o,l,t,a,n){const s=n<0,d=s?"#1d1517":"#2a1d1c",k=s?"#2b2124":"#3b2b28",c=s?"#322326":"#402c2e",h=a*.52;p(e,o-t/2,l-h,t,h+3,d),p(e,o-t/2+2,l-h,t*.46,h,k),p(e,o-t/2,l-h,t,Math.min(8,h*.3),"rgba(8,5,6,.55)");for(let i=-t/2+t/4;i<t/2-2;i+=t/4)p(e,o+i-1.5,l-h+5,3,h-5,"rgba(12,8,9,.5)");se(e,[[o-t/2-10,l-h+1],[o+t/2+10,l-h+1],[o+t/2-2,l-a],[o-t/2+2,l-a]],c),e.strokeStyle="rgba(14,9,11,.4)",e.lineWidth=1;for(let i=-t/2+8;i<t/2-2;i+=8)e.beginPath(),e.moveTo(o+i,l-a+4),e.lineTo(o+i+3,l-h+1),e.stroke();p(e,o-t/2+2,l-a-4,t-4,5,s?"#4a2f33":"#5a3a3d"),p(e,o-t/2+2,l-a-4,t-4,1.6,"rgba(220,190,170,.26)"),p(e,o-t/2-10,l-h+1,t+20,2,"rgba(190,150,120,.18)");const m=Math.max(1,Math.round(t/62));for(let i=0;i<m;i++){const g=o-t/2+t/(m+1)*(i+1);p(e,g-6,l-h*.74,12,8,"rgba(255,178,100,.45)")}}function O(e,o,l,t,a){const s=[[l,138],[560,106],[430,94],[300,86],[150,88],[-280,96]],d=h=>{if(h>=s[0][0])return s[0][1];for(let m=1;m<s.length;m++)if(h>=s[m][0]){const i=s[m-1],g=s[m];return i[1]+(g[1]-i[1])*((i[0]-h)/(i[0]-g[0]))}return s[s.length-1][1]};e.beginPath(),e.moveTo(o-d(-280),-280);for(let h=-280;h<l;h+=16)e.lineTo(o-d(h),h);e.lineTo(o-d(l),l),e.lineTo(o+d(l),l);for(let h=l;h>-280;h-=16)e.lineTo(o+d(h),h);e.closePath(),e.fillStyle="#2b2420",e.fill(),e.beginPath(),e.moveTo(o-d(-280),-280);for(let h=-280;h<=l;h+=16)e.lineTo(o-d(h),h);for(let h=l;h>=-280;h-=16)e.lineTo(o-d(h)*.3,h);e.closePath(),e.fillStyle="#3a312a",e.fill(),e.save(),e.beginPath(),e.moveTo(o-d(-280),-280);for(let h=-280;h<l;h+=16)e.lineTo(o-d(h),h);e.lineTo(o-d(l),l),e.lineTo(o+d(l),l);for(let h=l;h>-280;h-=16)e.lineTo(o+d(h),h);e.closePath(),e.clip();const k=e.createLinearGradient(o-150,0,o+150,0);k.addColorStop(0,"rgba(255,228,192,.10)"),k.addColorStop(.3,"rgba(255,228,192,.03)"),k.addColorStop(.62,"rgba(0,0,0,.05)"),k.addColorStop(1,"rgba(0,0,0,.42)"),e.fillStyle=k,e.fillRect(o-160,-280,320,l- -280),e.restore(),e.strokeStyle="rgba(14,10,8,.55)",e.lineWidth=3;for(let h=0;h<11;h++){const m=-.88+h*.176;e.beginPath();for(let i=-280;i<=l;i+=26){const g=d(i),T=o+m*g*.94+Math.sin(i*.011+h*1.7)*g*.03;i===-280?e.moveTo(T,i):e.lineTo(T,i)}e.stroke()}e.strokeStyle="rgba(150,124,96,.22)",e.lineWidth=8,e.beginPath(),e.moveTo(o-d(-280),-280);for(let h=-280;h<=l;h+=16)e.lineTo(o-d(h),h);e.stroke();for(let h=0;h<4;h++){const m=l-140-h*150,i=d(m)+8,g=9+h*1.2;e.fillStyle="rgba(8,5,4,.4)",e.beginPath(),e.ellipse(o,m+g*.8,i*.98,g*.42,0,0,Math.PI*2),e.fill();const T=e.createLinearGradient(o,m-g,o,m+g);T.addColorStop(0,"#c2ad84"),T.addColorStop(.38,"#a8926a"),T.addColorStop(.82,"#7d6b4c"),T.addColorStop(1,"#55462f"),e.fillStyle=T,e.beginPath(),e.roundRect?e.roundRect(o-i,m-g,i*2,g*2,g):e.rect(o-i,m-g,i*2,g*2),e.fill(),e.save(),e.beginPath(),e.roundRect?e.roundRect(o-i,m-g,i*2,g*2,g):e.rect(o-i,m-g,i*2,g*2),e.clip(),e.strokeStyle="rgba(66,52,34,.5)",e.lineWidth=2;for(let S=-i;S<i;S+=12)e.beginPath(),e.moveTo(o+S,m-g),e.lineTo(o+S+7,m+g),e.stroke();e.strokeStyle="rgba(255,246,214,.24)",e.lineWidth=1.5,e.beginPath(),e.moveTo(o-i+10,m-g*.45),e.lineTo(o+i-10,m-g*.45),e.stroke(),e.restore();for(let S=-i+32;S<=i-32;S+=58)ze(e,o+S,m+g-1,.95,.85)}const c=e.createRadialGradient(o,l-40,20,o,l-40,380);c.addColorStop(0,"rgba(255,180,110,.16)"),c.addColorStop(1,"rgba(255,150,80,0)"),e.fillStyle=c,e.fillRect(o-400,l-420,800,460)}function J(e,o,l){const t=f.GROUND,a=720,n=[],s=10,d=470,k=120,c=X(H(o.id+"ring"));for(let g=0;g<=s;g++){const T=.035*Math.PI+Math.PI*.93*(g/s),S=Math.sin(T);n.push({x:a+Math.cos(T)*d,y:t+26-(1-S)*k,dep:S,w:146+c()*42,h:56+c()*18})}n.sort((g,T)=>g.y-T.y);const h=e.createLinearGradient(0,t-340,0,t+4);h.addColorStop(0,"rgba(26,20,17,.18)"),h.addColorStop(.45,"rgba(40,32,26,.66)"),h.addColorStop(1,"rgba(60,50,40,.95)"),e.fillStyle=h,e.fillRect(0,t-340,f.W,344);for(let g=0;g<14;g++)e.fillStyle="rgba(190,164,132,"+(.012+g*.011).toFixed(3)+")",e.fillRect(0,t-330+g*24,f.W,1);Ve(e,o,l,{x:0,y:0},1,1);const m=e.createLinearGradient(0,t-96,0,t+8);m.addColorStop(0,"rgba(12,8,9,0)"),m.addColorStop(.7,"rgba(12,8,9,.4)"),m.addColorStop(1,"rgba(12,8,9,.08)"),e.fillStyle=m,e.fillRect(0,t-96,f.W,104),p(e,0,t,f.W,f.H-t,"#1b1714");const i=[[0,9,26],[9,15,34],[24,20,44],[44,26,56]];for(let g=0;g<i.length;g++){const T=i[g][0],S=i[g][1],R=i[g][2],G=t+T;for(let E=-(g%2*R*.5);E<f.W;E+=R)p(e,E+1.5,G+1,R-3,S-2,g%2?"#42382f":"#3b3129"),p(e,E+1.5,G+1,R-3,1.5,"rgba(190,164,132,.14)"),p(e,E+1.5,G+S-2.5,R-3,1.5,"rgba(0,0,0,.32)")}if(p(e,0,t-2,f.W,3,"rgba(176,146,116,.22)"),o.v===4)for(let g=0;g<3;g++){const T=40+g*82;e.strokeStyle="#9c8b6b",e.lineWidth=8-g*2,e.beginPath(),e.moveTo(0,T),e.quadraticCurveTo(f.W/2,T+30,f.W,T),e.stroke();for(let S=100;S<f.W;S+=210)ze(e,S,T+10+g*2,1,.75)}O(e,a,t,l,o);for(const g of n)re(e,g.x,g.y,g.w,g.h,g.dep);if(o.v===2)for(let g=0;g<6;g++)Pe(e,150+g*215,t+56,1.05,.42+Math.sin(l*.05+g)*.18);else if(o.v===3){const g=e.createRadialGradient(a,t+54,6,a,t+54,200);g.addColorStop(0,"rgba(140,235,220,.42)"),g.addColorStop(1,"rgba(60,150,150,0)"),e.fillStyle=g,e.beginPath(),e.ellipse(a,t+56,200,22,0,0,Math.PI*2),e.fill()}}function ke(e,o,l,t,a,n){e.fillStyle=Le(e,0,f.H,[[0,"#f3ead2"],[.35,"#e4d5b4"],[.7,"#cdbd96"],[1,"#9c916f"]]),e.fillRect(0,0,a,n),e.fillStyle="rgba(120,130,96,.5)",e.beginPath(),e.moveTo(0,300);for(let d=0;d<=a;d+=80)e.lineTo(d,300-Math.sin(d*.006+l.x*.001)*46-30);e.lineTo(a,n),e.lineTo(0,n),e.closePath(),e.fill();const s=o.v===2?6:3;e.save(),e.globalCompositeOperation="lighter";for(let d=0;d<s;d++){const k=(d*260+120-l.x*.25)%(a+260)-100,c=60+d%3*34,h=e.createLinearGradient(k,0,k+c,n),m=(o.v===2?.2:.12)*(.7+Math.sin(t*.01+d)*.3);h.addColorStop(0,"rgba(255,246,210,"+m+")"),h.addColorStop(1,"rgba(255,240,190,0)"),e.fillStyle=h,e.beginPath(),e.moveTo(k,0),e.lineTo(k+c,0),e.lineTo(k+c+140,n),e.lineTo(k+40,n),e.closePath(),e.fill()}e.restore()}function x(e,o,l){const t=X(H(o.id+"mono"));if(o.v===4){for(let a=0;a<12;a++){const n=40+a*130+t()*40;p(e,n,330,16+t()*8,260,"rgba(74,66,44,.85)"),e.fillStyle="rgba(86,104,58,.85)",e.beginPath(),e.ellipse(n+8,300+t()*40,76,46,0,0,Math.PI*2),e.fill()}e.fillStyle="rgba(110,138,70,.7)",e.beginPath(),e.moveTo(0,f.GROUND-40);for(let a=0;a<=f.W;a+=100)e.lineTo(a,f.GROUND-40-Math.sin(a*.008)*26);e.lineTo(f.W,f.GROUND),e.lineTo(0,f.GROUND),e.closePath(),e.fill()}else if(o.v!==2)for(let a=0;a<15;a++){const n=40+a*96+t()*30;Re(e,n,f.GROUND-20,52,300,t())}}function fe(e,o,l){const t=X(H(o.id+"pillars"));if(o.v===1)for(let a=0;a<7;a++){const n=30+a*210;Re(e,n,f.GROUND-10,62,330,.4),e.save(),e.globalAlpha=.22,e.fillStyle="#4a4028",se(e,[[n-26,f.GROUND],[n+26,f.GROUND],[n+150,f.GROUND+30],[n+96,f.GROUND+30]],"#4a4028"),e.restore()}else if(o.v===2){const n=f.W/8,s=58,d=300,k=f.GROUND-4;for(let c=0;c<8;c++){const h=Math.round(n*(c+.5));e.fillStyle="rgba(74,64,42,.18)",e.beginPath(),e.ellipse(h+16,k+4,s*.95,7,0,0,Math.PI*2),e.fill(),p(e,h-s/2,k-d,s,d,"#a89a72"),p(e,h-s/2,k-d,s*.34,d,"#d6c9a2"),p(e,h+s/2-s*.22,k-d,s*.22,d,"rgba(96,84,58,.28)"),p(e,h-s/2,k-d,s,10,"#e0d4ac"),p(e,h-s/2,k-9,s,9,"#8f8360"),p(e,h-s/2,k-d*.62,s,2.5,"rgba(104,92,64,.35)")}}else if(o.v===3){for(let n=0;n<8;n++){const s=20+n*190;Re(e,s,f.GROUND-30,70,340,.5)}const a=720;p(e,a-46,f.GROUND-150,92,150,"#b7aa86"),p(e,a-46,f.GROUND-150,28,150,"#cdc1a0"),e.fillStyle="#b7aa86",e.beginPath(),e.arc(a,f.GROUND-168,30,0,Math.PI*2),e.fill(),e.fillStyle="rgba(90,80,58,.5)",e.beginPath(),e.arc(a,f.GROUND-168,30,Math.PI*.15,Math.PI*.85),e.fill()}else{for(let a=0;a<4;a++){const n=180+a*330+t()*60;Re(e,n,f.GROUND-30,46,180,.7)}e.fillStyle="rgba(104,132,66,.85)";for(let a=0;a<22;a++){const n=t()*f.W,s=f.GROUND+6+t()*60;e.beginPath(),e.ellipse(n,s,30+t()*30,6+t()*5,0,0,Math.PI*2),e.fill()}}}function be(e,o,l){const t=f.GROUND;if(o.v===1||o.v===2){p(e,0,t,f.W,f.H-t,"#8d8266");for(let a=t;a<f.H;a+=44)for(let n=-(a/44%2)*60;n<f.W;n+=120)p(e,n+2,a+2,116,40,(n+a)/44%2?"#c3b795":"#bcb08e"),p(e,n+2,a+2,116,3,"#d8cdaa");p(e,0,t-5,f.W,5,"#d2c6a2"),e.strokeStyle="rgba(120,108,78,.35)",e.lineWidth=2;for(let a=40;a<f.W;a+=300)e.beginPath(),e.moveTo(a,t+8),e.lineTo(a+120,f.H),e.stroke()}else if(o.v===3){p(e,0,t,f.W,f.H-t,"#9a8d6c");for(let a=0;a<f.W;a+=154)p(e,a,t,150,f.H-t,a%308?"#b9ac87":"#b0a37e"),p(e,a,t,150,4,"#d0c39c");p(e,0,t-6,f.W,6,"#cabd96")}else{p(e,0,t,f.W,f.H-t,"#3f5426"),p(e,0,t,f.W,10,"#6b8a3c");const a=X(H(o.id+"grass"));for(let n=0;n<260;n++){const s=a()*f.W,d=t+4+a()*90;e.strokeStyle=a()>.5?"rgba(140,176,86,.7)":"rgba(96,132,56,.7)",e.lineWidth=2,e.beginPath(),e.moveTo(s,d),e.lineTo(s+(a()-.5)*8,d-6-a()*10),e.stroke()}for(let n=0;n<26;n++){const s=a()*f.W,d=t+6+a()*70;p(e,s,d,3,3,a()>.5?"#f0e6a8":"#e8c2c8")}p(e,0,t-4,f.W,4,"#7d9c46")}}function de(e,o,l){const t=f.GROUND;if(o.theme==="kyoto"){const a=X(H(o.id+"near"));for(let n=0;n<10;n++){const s=60+n*150+a()*40;e.strokeStyle="rgba(60,86,38,.85)",e.lineWidth=3;for(let d=0;d<4;d++)e.beginPath(),e.moveTo(s+d*5,t+46),e.lineTo(s+d*5+6,t+20-a()*12),e.stroke()}if(o.v===3){p(e,0,30,f.W,20,"#4a2d1a");for(let n=40;n<f.W;n+=88)Ae(e,n,50,74,.9,Math.sin(l*.03+n*.01)*.05)}}else if(o.theme==="hoju"){if(o.v===1)for(let a=0;a<7;a++)Pe(e,90+a*210,t-42,1,.55+Math.sin(l*.04+a)*.2);else if(o.v===2)for(let a=0;a<6;a++)Pe(e,150+a*240,t-60,.9,.5+Math.sin(l*.05+a)*.25)}else if(o.v===1){const a=X(H(o.id+"dust"));for(let n=0;n<30;n++){const s=(a()*f.W+l*6)%f.W,d=120+a()*420;e.globalAlpha=.2+a()*.4,p(e,s,d,2,2,"#fff6d8")}e.globalAlpha=1}}let oe=null,ee={};function ae(e,o,l,t){oe!==o&&(oe=o,ee={});let a=ee[l];const n=96;if(!a){a=document.createElement("canvas"),a.width=f.W+n*2,a.height=f.H+n*2;const s=a.getContext("2d");if(!s){t(e);return}s.translate(n,n),t(s),ee[l]=a}e.drawImage(a,-n,-n)}function He(e,o,l,t,a){const n=o.theme,s=a&&a.w||f.VW,d=a&&a.h||f.VH;n==="kyoto"?pe(e,o,l,t,s,d):n==="hoju"?Je(e,o,l,t,s,d):ke(e,o,l,t,s,d),e.save(),e.translate(-l.x*.22,-l.y*.18),a&&a.cacheStatic&&n!=="hoju"?ae(e,o,"far",h=>{n==="kyoto"?Ie(h,o,0):x(h,o,0)}):n==="kyoto"?Ie(e,o,t):n==="bousei"&&x(e,o,t),e.restore(),e.save(),e.translate(-l.x*.55,-l.y),n==="kyoto"?w(e,o,t):n==="bousei"&&fe(e,o,t),e.restore(),e.save(),e.translate(-l.x,-l.y);const k=h=>{n==="kyoto"?(ye(h,o,t),ne(h,o,t)):n==="hoju"?J(h,o,t):be(h,o,t)};a&&a.cacheStatic?ae(e,o,"ground",k):k(e),De(e,o,t),de(e,o,t),e.restore();const c=e.createRadialGradient(s/2,d*.48,d*.42,s/2,d*.48,d*1.05);c.addColorStop(0,"rgba(0,0,0,0)"),c.addColorStop(1,n==="bousei"?"rgba(70,56,30,.42)":n==="kyoto"?"rgba(20,26,12,.24)":"rgba(0,0,0,.5)"),e.fillStyle=c,e.fillRect(0,0,s,d)}function we(e,o,l){const t=ue[o.style]||ue.stone,a=o.h||t.h;e.save(),e.strokeStyle="rgba(120,240,210,.95)",e.lineWidth=2,e.setLineDash([6,4]),e.strokeRect(o.x-l.x-2,o.y-l.y-8,o.w+4,a+12),e.setLineDash([]),e.fillStyle="rgba(120,240,210,.95)",e.fillRect(o.x-l.x-6,o.y-l.y+a/2-12,6,24),e.fillRect(o.x+o.w-l.x,o.y-l.y+a/2-12,6,24),e.fillRect(o.x-l.x+o.w/2-14,o.y-l.y+a,28,5),e.font='bold 11px "Microsoft YaHei", sans-serif',e.textAlign="center",e.fillStyle="rgba(8,20,18,.8)";const n=Math.round(o.w)+"px · "+t.name,s=e.measureText(n).width+12;e.fillRect(o.x-l.x+o.w/2-s/2,o.y-l.y-26,s,16),e.fillStyle="#9ff0da",e.fillText(n,o.x-l.x+o.w/2,o.y-l.y-14),e.restore()}P.HuaiyuMaps={HY:f,HY_STYLE:ue,MAPS:K,drawScene:He,drawPlatforms:De,drawPlatform:Oe,drawPlatformGizmo:we,seedOf:H,rng:X}})(window),(function(P){"use strict";var f=960,ue=540,K={五条悟:{img:"npc/gaozhuan-wutiaowu.png",side:"r",color:"#8fc9ff"},夏油杰:{img:"npc/gaozhuan-xiayoujie.png",side:"l",color:"#c8a0ff"},天内理子:{img:"npc/tianneilizi.png",side:"l",color:"#ffc9dd"},黑井美里:{img:"npc/heijing-meili.png",side:"l",color:"#ffdfa6"},伏黑甚尔:{img:"npc/fuhei-shener.png",side:"l",color:"#e8e8f0"}};function H(r){return{who:r[0],text:r[1],cg:r[2]||null,bg:r[3]||null}}var X=[["旁白","护卫第三日，15:00"],["旁白","悬赏结束四小时后，一行人终于踏进高专结界内。"],["夏油杰","已经到高专结界内部了，大家辛苦了。"],["天内理子","哎……这下就能安心了吧？"],["黑井美里","是啊。"],["夏油杰","悟，真的辛苦你了。"],["五条悟","哼，我再也不要照顾小鬼了。"],["旁白","说罢，五条悟松了口气，解开了那三日里一刻未停的无下限术式——"]].map(H),Le=[["旁白","下一瞬，一柄长刀自背后贯穿了他的胸口。","bg/HY01.jpg"],["夏油杰","……这不可能，这里可是高专结界的内部啊！"],["五条悟","我们是不是……在哪儿见过？"],["伏黑甚尔","别在意，我也和你一样，记不住男人的名字。"],["旁白","同一时间，夏油杰的咒灵已抢先扑上，将来人整个吞入腹中。","bg/HY02.jpg"],["夏油杰","悟！"],["五条悟","没问题。虽然术式没赶上，但我避开了内脏，还用咒力强化了身体，没让刀划动。"],["五条悟","就像用别针穿过毛衣一样，真的没问题。"],["五条悟","优先保护天内，我来对付他。杰，你们先去天元大人那里。"],["夏油杰","……千万别大意。我们走吧。"],["五条悟","你当我是谁啊！"],["旁白","咒灵被自内而外劈开，伏黑甚尔挣脱而出，扫了一眼空无一人的身后。"],["伏黑甚尔","星浆体不在啊。本想靠刚才那下解决掉你的……我也生疏了。"],["五条悟","天内理子的悬赏已经取消了，蠢货。"],["伏黑甚尔","是我取消的。"],["伏黑甚尔","对付你这种没有破绽的家伙，就得有缓有急，给你伪造出好几个假终点。"],["伏黑甚尔","悬赏要是没有时限，你到最后都不会解除术式吧。"],["五条悟","……啊，这样。"],["五条悟","说起来 —— 你到底图什么？"],["伏黑甚尔","嘛，最近有手头有点紧，三千万。预付一半，事成结清。"],["五条悟","……那我出双倍？"],["伏黑甚尔","（他没有立刻回答，只是把刀在手里转了半圈。）"]].map(H),p=Le.slice(0,9),se=[["五条悟","喂喂，你没听见吗？带天内先走啊，杰。"],["夏油杰","少逞强了，悟，这家伙能悄无声息的潜入结界，放着你一个人应付太危险了。"],["五条悟","哈？你这是在小瞧我吗？"],["夏油杰","只是不想失去最强的搭档而已。咒灵，把那个人吐出来！"],["夏油杰","悟，并肩作战吧。"]].map(H),Ee=[["伏黑甚尔","钱是好东西。不过杀掉「最强」这件事，我不打算卖给第二个人。"],["旁白","六眼里，没有半点咒力的流动……"],["旁白","五条悟　VS　伏黑甚尔"]].map(H),Pe=[["旁白","甚尔思索良久，最终还是将刀收回鞘中。"],["五条悟","（他一番摸索，不知从哪里掏出来一大堆黑卡，让伏黑甚尔看得目瞪口呆。）","bg/HY05.jpg"],["五条悟","爽快，咒术师人手不足，要是有兴趣跳槽的话可以找我。","bg/HY05.jpg"],["伏黑甚尔","……真的假的？","bg/HY05.jpg"],["五条悟","真的，真得不能再真了。","bg/HY05.jpg"],["伏黑甚尔","我……考虑考虑吧。"],["旁白","暴君接过沉甸甸的一叠黑卡，转身走进鸟居的阴影里，消失不见"],["旁白","最强以最强的手段，守护了这个夏天。"]].map(H),Ge=[["旁白","杀气比刀更快。五条悟在刀尖抵达前半寸，侧身让了开去。","bg/HY03.jpg"],["伏黑甚尔","……哦。"],["旁白","一瞬的错位里，夏油杰的咒灵已经从侧面扑上，把来人逼退了三步。"],["五条悟","杰。"],["夏油杰","我知道。"],["五条悟","这里交给我，你带天内和黑井先走。"],["夏油杰","……你可别死啊。"],["五条悟","你当我是谁啊！"],["旁白","结界里的空气静了一瞬 —— 最强的术式，终于完全展开。"]].map(H),Ue=[["旁白","伏黑甚尔被「苍」按进碎裂的石阶里，天逆鉾脱手滚落。"],["伏黑甚尔","连术式都用不了的猴子，输给被上天眷顾的小鬼，也没什么好抱怨的。","bg/HY04.jpg"],["五条悟","少来。你差点就赢了呢。","bg/HY04.jpg"],["伏黑甚尔","是「差点」啊。……真没劲。","bg/HY04.jpg"],["旁白","暴君之刃，终究没能突破无限。"]].map(H),Re=[["旁白","薨星宫本殿前。"],["夏油杰","小理子，不管你做了什么选择，我们都会保障你的未来。"],["夏油杰","不想同化，就和黑井小姐一道回家。"],["五条悟","杰，大道理就免了。"],["五条悟","喂，星浆体。你自己说——想走，还是想留。"],["天内理子","……我本来以为，悲伤和寂寞总有一天会冲淡，所以怎样都不要紧。"],["天内理子","可是……我果然还是想跟大家相处久一点。想去更多地方，看各式各样的景色。"],["五条悟","那就不同化。"],["夏油杰","……嗯。"],["夏油杰","（伸手）回去吧，小理子。"],["天内理子","……嗯！"],["五条悟","上层那边怎么办？"],["夏油杰","总会有办法的。"],["五条悟","毕竟我们是最强的。"]].map(H),ze=[["旁白","结界外蝉声没完没了，像所有还会再来的夏天。"],["旁白","那一天，没有人成为「最强」，也没有人成为「最恶」。"]].map(H),Ae=[["旁白","天逆鉾强制解除了术式。","bg/HY13.jpg"],["五条悟","（颈、胸、腿传来剧痛，最后是额头。）","bg/HY13.jpg"],["旁白","他没有再试图反击。","bg/HY13.jpg"],["旁白","原本要打出去的咒力，全部调了回来，一寸一寸修补自己。","bg/HY13.jpg"],["旁白","负与负相撞，生出了正。","bg/HY14.jpg"],["旁白","盘星教。",null,"bg/panxing-changlang.jpg"],["旁白","尸体已经交付，酬金已经收下，任务本该圆满完成 ……"],["伏黑甚尔","……真的假的。","bg/HY07.jpg"],["旁白","暴君亲手葬送掉的最强亡灵，出现在林道的尽头。","bg/HY08.jpg"],["五条悟","真得不能再真了，活蹦乱跳呢！","bg/HY09.jpg"],["伏黑甚尔","反转术式？"],["五条悟","正解！"],["五条悟","说起来，你的败因有两个——没把我的脑袋砍下来。"],["五条悟","以及扎我的脑袋时，没用那个咒具。"],["伏黑甚尔","败因？胜负才要刚刚开始吧？"],["五条悟","啊——？是吗，说得也是……或许吧！！","bg/HY10.jpg"],["旁白","他本该说一句「我可不白干」，然后转身走掉。"],["旁白","可咒术界的顶点就站在眼前。想把它踩碎，想给自己一个交代。"],["旁白","这一瞬，术师杀手违背了自己活到现在的本能。"]].map(H),Xe=[["五条悟","抱歉，天内。我现在并没有为你而愤怒。"],["五条悟","我不恨任何人。现在只是纯粹地觉得，这个世界无比惬意。"],["五条悟","天上天下，","bg/HY06.jpg"],["五条悟","唯我独尊。","bg/HY06.jpg"],["五条悟","有什么遗言吗？","bg/HY12.jpg"],["伏黑甚尔","……没什么。","bg/HY12.jpg"],["伏黑甚尔","（他顿了顿。）","bg/HY12.jpg"],["伏黑甚尔","啊，对了。两三年后，我的孩子会被卖到禅院家。","bg/HY12.jpg"],["伏黑甚尔","随你处置吧。","bg/HY12.jpg"]].map(H),Oe=[["旁白","盘星教本部。",null,"bg/panxingjiao.jpg"],["旁白","五条悟抱着天内理子，站在掌声里，等了很久。","bg/HY11.jpg"],["夏油杰","……发生什么了？"],["五条悟","你来得很慢。"],["五条悟","这些家伙，杀吗？"],["夏油杰","不用了。没有意义。"],["五条悟","意义啊……那种东西，真的重要吗？"],["夏油杰","重要……"],["五条悟","是吗。"],["旁白","那之后，无下限术式再也不会中断了。"],["旁白","什么也靠近不了他了。"],["旁白","后来，这一天被记作「最强」诞生的日子。"],["旁白","没有人再提起，它本来该是什么日子。"]].map(H),De=[["五条悟","……哈。真难看啊，我。"],["伏黑甚尔","还能说话？命真硬，但这次我不会再给你机会了。"],["五条悟","我明明……已经摸到那个境界了……咒力的核心……"],["伏黑甚尔","听起来挺了不起。"],["伏黑甚尔","觉醒的无下限使用者，说不定是当世最强的术师呢。"],["五条悟","是啊。了不起到……还是输给了一个连咒力都没有的男人……"],["五条悟","……杰。我好像……搞砸了……"],["旁白","暴君之刃，再次贯穿了最强的头颅。"],["旁白","咒术师乃至咒术界的顶点，被一个无咒力者踩在脚下。"],["旁白","可他杀死了神，却杀不死“需要神”这件事。"],["旁白","世界照旧仰望着高处，只是换了一个人站在那里。"]].map(H),pe={fate:{title:"命 运 轮 盘",sub:"不 可 重 摇 · 一 次 定 局",sectors:[{key:"gojo",label:"悟",weight:"",a0:-150,a1:-30,fill:"#28425e",on:!0},{key:"geto",label:"杰",weight:"锁 定",a0:-30,a1:90,fill:"#3a2c55",on:!1},{key:"toji",label:"甚",weight:"锁 定",a0:90,a1:210,fill:"#3a2328",on:!1}],pick:function(){return 0},odds:[1,0,0],result:{gojo:["悟","五条悟"],geto:["杰","夏油杰"]},route:{gojo:"a0",geto:"g0"},idle:"按中间「转」开始"},judge:{title:"绝 境 反 转",sub:"反 转 术 式 · 觉 醒 判 定",sectors:[{key:"awake",label:"觉 醒",weight:"",a0:-180,a1:90,fill:"#28425e",on:!0},{key:"none",label:"未觉醒",weight:"",a0:90,a1:180,fill:"#3d2430",on:!0}],pick:function(){return Math.random()<3/4?0:1},odds:[.75,.25],result:{awake:["觉 醒","反转术式"],none:["未 觉 醒","术式沉默"]},idle:"按中间「转」判定"},dodge:{title:"一 瞬 之 差",sub:"六 眼 · 察 觉 判 定",sectors:[{key:"miss",label:"未察觉",weight:"",a0:-234,a1:54,fill:"#2b2740",on:!0},{key:"dodge",label:"察 觉",weight:"",a0:54,a1:126,fill:"#28425e",on:!0}],pick:function(){return Math.random()<.8?0:1},odds:[.8,.2],result:{miss:["未 察 觉","六眼失察"],dodge:["察 觉","一瞬之差"]},idle:"按中间「转」判定"},bribe:{title:"收 买 暴 君",sub:"金 钱 · 收 买 判 定",sectors:[{key:"refuse",label:"失 败",weight:"",a0:-252,a1:72,fill:"#3a2328",on:!0},{key:"accept",label:"成 功",weight:"",a0:72,a1:108,fill:"#28425e",on:!0}],pick:function(){return Math.random()<.1?1:0},odds:[.9,.1],result:{refuse:["失 败","暴君的尊严不容践踏"],accept:["成 功","生意就是生意"]},idle:"按中间「转」试探"},gchoice:{title:"去 留 之 间",sub:"天 元 大 人 · 抉 择",sectors:[{key:"stay",label:"共 战",weight:"",a0:-180,a1:0,fill:"#28425e",on:!0},{key:"leave",label:"离 开",weight:"",a0:0,a1:180,fill:"#3a2438",on:!0}],pick:function(){return Math.random()<.5?0:1},odds:[.5,.5],result:{stay:["共 战","与悟共同对敌"],leave:["离 开","先行撤离"]},idle:"按中间「转」抉择"}},Ie={root:{type:"wheel",wheel:"fate",bg:"bg/gaozhuan-jiejie.jpg",bgm:"our",next:"a0"},g0:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:X,next:"g0b"},g0b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:p,next:"gchoice",bgm:"toji"},gchoice:{type:"wheel",wheel:"gchoice",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{stay:"g_stay",leave:"g_leave"}},g_stay:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:se,next:"g_battle"},g_battle:{type:"battle",map:"kyoto-3",mapName:"高专结界",sub:"夏油杰 · 与五条悟并肩",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"夏油杰",mate:"夏油杰",my:"geto",ally:"gojo",rules:{locked:[],herFail:0,reverse:!1,boss:!0},win:"g_win",lose:"g_lose"},g_win:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",bgm:"our",lines:[["旁白","鸟居下散落着断木和碎石。伏黑甚尔仰躺在石板上，听见夏油杰走近，眼皮动了动，连头也抬不起来。","bg/HY15.jpg"],["夏油杰","还有什么想说的吗？","bg/HY15.jpg"],["伏黑甚尔","……没有。","bg/HY15.jpg"],["旁白","夏油杰抬手，身后的咒灵扑上去，咬断了甚尔的喉咙。","bg/HY15.jpg"]].map(H),next:"g_win_b"},g_win_b:{type:"talk",scene:"dusk",bg:"bg/hongxinggong.jpg",lines:[["旁白","薨星宫。"],["五条悟","杰，没事吧。"],["夏油杰","没事，但的确是个棘手的家伙。"],["五条悟","再往前，就能见到天元大人了，紧张吗？"],["天内理子","妾身……本来以为，到了这里就不会害怕了。"],["夏油杰","如果想回去，现在也可以，来之前我就和悟说好了。"],["五条悟","你选哪边，我们都站在你这边。"],["五条悟","嗯，所以别看那扇门了。理子，你自己想去哪儿？"],["天内理子","……我想回去。我还想见黑井，想跟大家再待一会儿。"],["夏油杰","那下次再去吧。"],["五条悟","回去以后，上头八成要找我们算账。"],["夏油杰","你怕了？"],["五条悟","怎么可能。我们可是最强的。"]].map(H),next:"g_win_c"},g_win_c:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[["旁白","那天，理子从门前转身，走出了自以为的最后一个夏天。"],["旁白","高专的记录里，「星浆体」三个字停在了薨星宫门前。"],["旁白","但天内理子的名字，后来还写在许多地方。"],["旁白","许多许多地方。"]].map(H),next:"e1"},g_lose:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[H(["旁白","（夏油杰败北 —— 后续剧情待补）"])],next:null},g_leave:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[H(["旁白","（夏油杰先行撤离 —— 后续剧情待补）"])],next:null},a0:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:X,next:"dodge"},dodge:{type:"wheel",wheel:"dodge",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{miss:"a1a",dodge:"a1b"}},a1a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Le,next:"bribe",bgm:"toji"},a1b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ge,next:"battle1",bgm:"toji"},bribe:{type:"wheel",wheel:"bribe",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{refuse:"a2a",accept:"a2b"}},a2a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ee,next:"battle1"},a2b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Pe,next:"e1",bgm:"our"},battle1:{type:"battle",map:"kyoto-3",mapName:"京都结界 · 咒符回廊",sub:"高专时期 · 术式未熟",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"五条悟",mate:"五条悟",rules:{locked:["f"],herFail:.5,reverse:!1,ambush:!0,boss:!0},win:"e1a",lose:"judge"},e1a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ue,next:"e1b",bgm:"our"},e1b:{type:"talk",scene:"dusk",bg:"bg/hongxinggong.jpg",lines:Re,next:"e1c"},e1c:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:ze,next:"e1"},judge:{type:"wheel",wheel:"judge",bg:"bg/panxing-changlang.jpg",nextOf:{awake:"awaken",none:"e2"}},awaken:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ae,next:"battle2"},battle2:{type:"battle",map:"bousei-2",mapName:"盘星教 · 光柱广场",sub:"五条已觉醒 · 甚尔带伤",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"五条悟",mate:"五条悟",rules:{locked:[],herFail:0,reverse:!0,foeHp:.8,boss:!0},win:"victory2",lose:"lose2"},lose2:{type:"talk",scene:"night",bg:"bg/panxing-changlang.jpg",lines:De,next:"e4"},victory2:{type:"talk",scene:"night",bg:"bg/panxing-changlang.jpg",lines:Xe,next:"victory2b",bgm:"issho"},victory2b:{type:"talk",scene:"night",bg:"bg/panxingjiao.jpg",lines:Oe,next:"e3",bgm:"tama"},e1:{type:"ending",kick:"ENDING · E1",title:"怀 玉 不 折",sub:"理子存活",bgm:"rugo",line:"没有人濒死，没有人复仇，<br>也没有人独自走进那个苦夏。",scene:"dusk",bg:"bg/huaiyu-buzhe.jpg"},e2:{type:"ending",kick:"ENDING · E2",title:"最 强 之 死",sub:"未觉醒 · 1/4",bgm:"toji",line:"反转术式没有回应。<br>六眼在血泊里慢慢暗了下去 —— 最强死在了十七岁。",scene:"blood",bg:"bg/zuiqiang-zhi-si.jpg"},e3:{type:"ending",kick:"ENDING · E3",title:"怀 玉 · 玉 折",sub:"夏天照常结束",bgm:"tama",line:"不过是苦夏罢了。",scene:"roof",bg:"bg/huaiyu-yuzhe.jpg"},e4:{type:"ending",kick:"ENDING · E4",title:"暴 君 的 胜 利",sub:"暴君之刃，贯穿最强",bgm:"limit",line:"无咒之人立于顶点，<br>咒术自此低头。",scene:"blood",bg:"bg/baojun-de-shengli.jpg"}};function w(r,b,v){var y=document.createElement(r);return b&&(y.className=b),v!=null&&(y.innerHTML=v),y}function ne(r){var b=P.HuaiyuSfx;if(b&&typeof b[r]=="function")try{b[r]()}catch(v){}}function ye(r,b,v,y){var u=y*Math.PI/180;return{x:r+v*Math.cos(u),y:b+v*Math.sin(u)}}function Je(r,b,v){var y=v*Math.PI/180,u=Math.sin(y),C=Math.cos(y),M=r.x-b.x,L=r.y-b.y;return{x:b.x+M*C-L*u,y:b.y+M*u+L*C}}function Ve(r,b,v,y,u){function C(j){var Y=1-j;return 3*Y*Y*j*b+3*Y*j*j*y+j*j*j}function M(j){var Y=1-j;return 3*Y*Y*j*v+3*Y*j*j*u+j*j*j}function L(j){var Y=1-j;return 3*Y*Y*b+6*Y*j*(y-b)+3*j*j*(1-y)}for(var z=r,A=0;A<6;A++){var U=C(z)-r,I=L(z);if(Math.abs(U)<1e-4||Math.abs(I)<1e-5)break;z-=U/I}return M(Math.max(0,Math.min(1,z)))}var re=null,O=null,J=null,ke=null,x=null,fe=null,be=null,de=null,oe=null,ee=null,ae=null,He=null,we=null,e=null,o=null,l=null,t=null,a=null,n=null,s=null,d=null,k=null,c=!1,h=null,m={lines:[],i:0,next:null,castL:null,castR:null,lastL:null,gojoSeen:!1,typing:!1,typeT:0,full:"",timer:0},i={rot:0,busy:!1,cfg:null,keys:[],disc:null,labs:[],anchors:[],id:0},g={tier:"none",reroll:0,nudge:0,lock:0,used:"",nudgeTarget:-1,lockTarget:-1,mode:""},T={none:[0,0,0],follow:[1,0,0],medal:[2,1,0],charge:[3,1,1]},S=null,R=null,G=0,E=0;function te(){if(!re){re=w("div"),re.id="hyRoot",O=w("div","hy-stage"),O.setAttribute("data-state","none"),J=w("div","hy-scene"),J.setAttribute("data-scene","night"),ke=w("div","hy-photo"),J.appendChild(ke),J.appendChild(w("i","glow")),J.appendChild(w("i","bld")),J.appendChild(w("i","vig")),O.appendChild(J),be=w("div","hy-cg"),de=w("img"),de.alt="",be.appendChild(de),O.appendChild(be),x=w("canvas"),x.id="hyMapCv",x.width=f,x.height=ue,fe=x.getContext("2d"),O.appendChild(x),oe=w("img","hy-ch hy-ch-l"),ee=w("img","hy-ch hy-ch-r"),oe.alt="",ee.alt="",O.appendChild(oe),O.appendChild(ee),ae=w("div","hy-dlg"),He=w("div","hy-who"),we=w("div","hy-tx"),e=w("div","hy-nx","▼"),ae.appendChild(He),ae.appendChild(we),ae.appendChild(e),O.appendChild(ae),a=w("div","hy-hit"),a.addEventListener("click",Qe),O.appendChild(a);var r=w("div","hy-hud");l=w("button","hy-exit","×"),l.title="退出怀玉篇",l.addEventListener("click",function(y){y.stopPropagation(),Se("返回不会保存任何进度。确定返回吗？","确 定 返 回","继 续 剧 情",N)}),o=w("button","hy-skip","跳过剧情 <i>▶▶</i>"),o.addEventListener("click",function(y){y.stopPropagation(),!(!h||h.type!=="talk")&&Se("跳过这段剧情后将无法回看。确定跳过吗？","跳 过 剧 情","继 续 观 看",lt)}),r.appendChild(l),r.appendChild(o),O.appendChild(r),s=w("div","hy-wheel"),O.appendChild(s),d=w("div","hy-battle"),O.appendChild(d),k=w("div","hy-end"),O.appendChild(k),t=w("div","hy-toast"),O.appendChild(t),n=w("div","hy-confirm"),n.innerHTML='<div class="hy-confirm-box"><div class="hy-confirm-tx"></div><div class="hy-confirm-btns"><button type="button" class="danger"></button><button type="button"></button></div></div>',O.appendChild(n),n.querySelectorAll("button")[0].addEventListener("click",function(y){y.stopPropagation();var u=ge;ge=null,he(),typeof u=="function"&&u()}),n.querySelectorAll("button")[1].addEventListener("click",function(y){y.stopPropagation(),ge=null,he()}),n.addEventListener("click",function(y){y.stopPropagation(),y.target===n&&(ge=null,he())}),re.appendChild(O),document.body.appendChild(re);for(var b in K){var v=new Image;v.src=K[b].img}["bg/gaozhuan-jiejie.jpg","bg/panxing-changlang.jpg","bg/hongxinggong.jpg","bg/panxingjiao.jpg","bg/huaiyu-buzhe.jpg","bg/zuiqiang-zhi-si.jpg","bg/huaiyu-yuzhe.jpg","bg/baojun-de-shengli.jpg"].forEach(function(y){var u=new Image;u.src=y}),["bg/HY01.jpg","bg/HY02.jpg","bg/HY03.jpg","bg/HY04.jpg","bg/HY05.jpg","bg/HY06.jpg","bg/HY07.jpg","bg/HY08.jpg","bg/HY09.jpg","bg/HY10.jpg","bg/HY11.jpg","bg/HY12.jpg","bg/HY13.jpg","bg/HY14.jpg","bg/HY15.jpg"].forEach(function(y){var u=new Image;u.src=y}),P.addEventListener("keydown",ce,!0),P.addEventListener("resize",q,!1)}}function q(){if(O){var r=Math.max(.28,Math.min(P.innerWidth/f,P.innerHeight/ue));O.style.zoom=r.toFixed(4)}}function ce(r){if(c&&!(r.ctrlKey||r.metaKey||r.altKey)){if(r.key==="Escape"){n&&n.classList.contains("on")?he():N(),r.preventDefault(),r.stopPropagation();return}n&&n.classList.contains("on")||h&&h.type==="talk"&&(r.key===" "||r.key==="Enter")&&(Qe(),r.preventDefault(),r.stopPropagation())}}var ge=null;function Se(r,b,v,y){if(n){n.querySelector(".hy-confirm-tx").textContent=r;var u=n.querySelectorAll("button");u[0].textContent=b,u[1].textContent=v,ge=y||null,n.classList.add("on"),ne("jump")}}function he(){n&&n.classList.remove("on")}function F(r){t&&(t.textContent=r,t.classList.add("on"),clearTimeout(F._t),F._t=setTimeout(function(){t.classList.remove("on")},1600))}function W(){if(!c){te(),c=!0,re.classList.add("on"),q(),E=0,typeof P.huaiyuBgm=="function"&&P.huaiyuBgm("our");var r=document.getElementById("titleScreen");r&&(r.style.display="none"),_("root")}}function N(){if(c=!1,We(),B(null),he(),typeof P.setHyWorldPause=="function"&&P.setHyWorldPause(!1),typeof P.huaiyuBgm=="function"&&P.huaiyuBgm(""),re&&re.classList.remove("on"),P.showTitle)P.showTitle();else{var r=document.getElementById("titleScreen");r&&(r.style.display="flex")}}function _(r){if(We(),h=Ie[r],!h){N();return}typeof P.setHyWorldPause=="function"&&P.setHyWorldPause(!0),h.bgm&&typeof P.huaiyuBgm=="function"&&P.huaiyuBgm(h.bgm),s.classList.remove("on"),d.classList.remove("on"),k.classList.remove("on"),a.classList.remove("on"),o.classList.remove("on"),he(),Q(),B(null),J&&J.classList.toggle("is-wheel",h.type==="wheel"),h.type==="wheel"?mt(h):h.type==="talk"?$(h):h.type==="battle"?wt(h):h.type==="ending"&&jt(h,r)}function D(r,b){J.setAttribute("data-scene",r||"night"),J.style.opacity="1",b?(ke.getAttribute("data-src")!==b&&(ke.style.backgroundImage='url("'+b+'")',ke.setAttribute("data-src",b)),J.classList.add("has-photo")):J.classList.remove("has-photo")}function B(r){be&&(r?(de.getAttribute("src")!==r&&(de.classList.remove("kb"),de.src=r,de.offsetWidth),be.classList.add("on"),de.classList.add("kb"),O.classList.add("cg-on")):(be.classList.remove("on"),de.classList.remove("kb"),O.classList.remove("cg-on")))}function Q(){ae.style.opacity="0",O.setAttribute("data-state","none"),oe.classList.remove("on"),ee.classList.remove("on")}function $(r){D(r.scene||"night",r.bg),m.scene=r.scene||"night",m.lines=r.lines||[],m.i=-1,m.next=r.next,m.castL=m.castR=m.lastL=null,m.gojoSeen=!1,oe.removeAttribute("src"),ee.removeAttribute("src"),oe.classList.remove("on"),ee.classList.remove("on"),ae.style.opacity="1",o.classList.add("on"),a.classList.add("on"),me()}function Ce(r){return r==="旁白"||!K[r]?m.castL||m.castR?"narr":"none":K[r].side==="r"?(m.castR=r,m.gojoSeen=!0,m.lastL&&(m.castL=m.lastL),m.castL?"duo-r":"solo-r"):(!m.gojoSeen&&m.castL&&m.castL!==r&&(m.castR=m.castL),m.castL=r,m.lastL=r,m.castR?"duo-l":"solo-l")}function Ye(){var r=O.getAttribute("data-state"),b=r==="narr"||r==="none"||be&&be.classList.contains("on");m.castL&&!b?(oe.getAttribute("src")!==K[m.castL].img&&(oe.src=K[m.castL].img),oe.classList.add("on")):oe.classList.remove("on"),m.castR&&!b?(ee.getAttribute("src")!==K[m.castR].img&&(ee.src=K[m.castR].img),ee.classList.add("on")):ee.classList.remove("on")}function me(){if(m.i++,m.i>=m.lines.length){var r=m.next;o.classList.remove("on"),a.classList.remove("on"),_(r);return}var b=m.lines[m.i],v=!!b.bg;v&&D(m.scene,b.bg);var y=v?"none":Ce(b.who);O.setAttribute("data-state",y),B(b.cg),Ye();var u=v||b.who==="旁白"||!K[b.who];He.textContent=u?"":b.who,He.style.opacity=u?"0":"1",m.full=b.text,m.typeT=0,m.typing=!0,we.textContent="",e.style.opacity="0",Ne()}function Ne(){clearTimeout(m.timer);var r=function(){if(m.typing){if(m.typeT+=1,we.textContent=m.full.slice(0,m.typeT),m.typeT>=m.full.length){Te();return}var b=m.full.charAt(m.typeT-1),v="，。！？…—".indexOf(b)>=0?90:22;m.timer=setTimeout(r,v)}};m.timer=setTimeout(r,60)}function Te(){m.typing=!1,clearTimeout(m.timer),m.typeT=m.full.length,we.textContent=m.full,e.style.opacity="1"}function Qe(){if(!(!h||h.type!=="talk")){if(m.typing){Te();return}ne("jump"),me()}}function lt(){if(!(!h||h.type!=="talk")){clearTimeout(m.timer),m.typing=!1;var r=m.next;o.classList.remove("on"),a.classList.remove("on"),F("已跳过剧情"),_(r)}}function _e(r,b,v,y,u){var C=ye(r,b,v,y),M=ye(r,b,v,u),L=u-y>180?1:0;return"M"+r+","+b+" L"+C.x.toFixed(2)+","+C.y.toFixed(2)+" A"+v+","+v+" 0 "+L+" 1 "+M.x.toFixed(2)+","+M.y.toFixed(2)+" Z"}function $e(r,b){return new Promise(function(v,y){var u=!1,C=setTimeout(function(){u||(u=!0,y(new Error("timeout")))},b);Promise.resolve(r).then(function(M){u||(u=!0,clearTimeout(C),v(M))},function(M){u||(u=!0,clearTimeout(C),y(M))})})}function st(){var r=P.toy,b={follow:!1,medal:!1,charge:!1};if(!r)return Promise.resolve(b);var v=[];if(typeof r.getAuthorRelation=="function"){var y=null;try{y=r.getAuthorRelation()}catch(C){y=null}y&&typeof y.then=="function"&&v.push($e(y,8e3).then(function(C){var M=C&&C.status==="ok"?C.data:null;M&&(b.follow=!!(M.isFollowing||M.isOldFan||M.isAuthor),b.medal=!!M.hasFanMedal||!!M.isAuthor,b.charge=b.charge||M.isAuthor===!0)},function(){}))}if(P.ToyUnlock&&P.ToyUnlock.hasMonthlyCharge)v.push(Promise.resolve(P.ToyUnlock.refreshMonthlyCharge(!1)).then(function(){b.charge=b.charge||P.ToyUnlock.hasMonthlyCharge()}));else if(typeof r.getChargeUnlock=="function"){var u=null;try{u=r.getChargeUnlock({minPrice:1200})}catch(C){u=null}u&&typeof u.then=="function"&&v.push($e(u,8e3).then(function(C){b.charge=b.charge||!!(C&&C.status==="ok"&&C.data&&C.data.unlocked)},function(){}))}return v.length?Promise.all(v).then(function(){return b},function(){return b}):Promise.resolve(b)}function dt(){return S?Promise.resolve(S):R||(R=st().then(function(r){return S=r||{follow:!1,medal:!1,charge:!1},S},function(){return S={follow:!1,medal:!1,charge:!1},S}),R)}function gt(r){return(P.ToyUnlock&&P.ToyUnlock.hasMonthlyCharge?P.ToyUnlock.hasMonthlyCharge()||P.ToyUnlock.isAuthorPreview():r.charge)?"charge":r.medal?"medal":r.follow?"follow":"none"}function xe(){var r=S?gt(S):"none",b=T[r]||T.none;g.tier=r,g.reroll=b[0],g.nudge=b[1],g.lock=b[2],g.used="",g.nudgeTarget=-1,g.lockTarget=-1,g.mode=""}function pt(){var r=i.cfg,b=0;if(!r)return 0;for(var v=0;v<r.sectors.length;v++)r.sectors[v].on&&b++;return b}function ve(){if(i.privEl){if(i.cfg===pe.fate||pt()<2){i.privEl.style.display="none";return}i.privEl.style.display="";var r=g.tier,b=r==="none",v=i.pvBtn.reroll,y=i.pvBtn.nudge,u=i.pvBtn.lock,C=!b&&g.reroll>0&&i.done&&(g.used===""||g.used==="reroll");if(v.classList.toggle("dim",!C),v.classList.toggle("on",C),v.innerHTML="<span>重 掷</span><em>"+(b?"关注解锁":"×"+g.reroll)+"</em>",r==="medal"||r==="charge"){y.style.display="";var M=g.nudge>0&&g.used===""&&!i.done&&!i.busy;y.classList.toggle("dim",!M&&g.used!=="nudge"&&g.mode!=="nudge"),y.classList.toggle("on",g.used==="nudge"||g.mode==="nudge"),y.innerHTML="<span>偏 向</span><em>×"+g.nudge+"</em>"}else y.style.display="",y.className="w-pv dim",y.innerHTML="<span>偏 向</span><em>粉丝徽章</em>";if(r==="charge"){u.style.display="";var L=g.lock>0&&g.used===""&&!i.done&&!i.busy;u.classList.toggle("dim",!L&&g.used!=="lock"&&g.mode!=="lock"),u.classList.toggle("on",g.used==="lock"||g.mode==="lock"),u.innerHTML="<span>定 命</span><em>×"+g.lock+"</em>"}else u.style.display="",u.className="w-pv dim",u.innerHTML="<span>定 命</span><em>12元/月</em>";r==="charge"?i.pvTip.textContent="包月充电 · 重掷 3 · 偏向 1 · 定命 1":r==="medal"?i.pvTip.textContent="粉丝徽章 · 重掷 2 · 偏向 1":r==="follow"?i.pvTip.textContent="关注 · 每个转盘可重掷 1 次":i.pvTip.textContent="关注 UP 主后可重掷 1 次"}}function qe(r,b){if(r==="reroll"){if(!S){F("正在检测粉丝状态，请稍候");return}if(g.tier==="none"){F("关注 UP 主后，每个转盘可以重掷 1 次");return}if(g.used==="nudge"||g.used==="lock"){F("同一次转盘只能使用一种特权");return}if(g.reroll<=0){F("本次转盘的重掷机会已用完");return}if(!i.done){F("等转盘停下之后才能重掷");return}yt(b);return}if(r==="lock"&&g.tier!=="charge"){F("包月充电满 12 元可使用定命");return}if(r==="nudge"&&!(g.tier==="medal"||g.tier==="charge")){F("拥有粉丝徽章或包月充电满 12 元可使用偏向");return}if(g.used&&g.used!==r){F("同一次转盘只能使用一种特权");return}if(g.used===r){F("本次转盘已经用过这个特权了");return}if(i.busy||i.done){F("转盘已经停下，结果无法更改");return}if(g[r]<=0){F("本次转盘的特权次数已用完");return}if(g.mode===r){g.mode="",i.res.classList.remove("on"),i.res.textContent=i.cfg.idle,ve();return}g.mode=r,i.res.classList.remove("on"),i.res.textContent=r==="nudge"?"选择要偏向的扇区":"选择要定命的扇区",ne("ballTap"),ve()}function ft(r,b){if(!(!g.mode||i.busy||i.done)){var v=i.cfg.sectors[b];if(!v||!v.on){F("该路线尚未开放");return}var y=g.mode;g.mode="",g.used=y,y==="nudge"?(g.nudgeTarget=b,g.nudge--,ht(r,b)):(g.lockTarget=b,g.lock--,ut(b)),ne("wheelTick"),ve()}}function et(r,b){var v=r.sectors,y=r.odds||[],u,C=[],M=0,L=[];for(u=0;u<v.length;u++)C[u]=v[u].on&&typeof y[u]=="number"?y[u]:0,M+=C[u];if(M<=0){for(u=0;u<v.length;u++)L[u]=0;return L}for(u=0;u<v.length;u++)L[u]=C[u]/M;var z=L[b],A=Math.min(.85,z+(1-z)*.35);A<z&&(A=z);var U=1-z,I=1-A;for(u=0;u<v.length;u++){if(!v[u].on){L[u]=0;continue}if(u===b){L[u]=A;continue}L[u]=U>1e-9?L[u]/U*I:0}return L}function bt(r){var b=Math.random(),v=0,y;for(y=0;y<r.length;y++)if(v+=r[y],b<v)return y;for(y=r.length-1;y>=0;y--)if(r[y]>0)return y;return 0}function tt(r){for(var b=i.cfg.sectors,v=0;v<b.length;v++)i.paths[v]&&i.paths[v].classList.toggle("w-sel",v===r)}function ht(r,b){var v=i.cfg,y=v.sectors,u=et(v,b);ct(v,u),ot(i.disc,v,r),Ke(i.rot);for(var C=0;C<y.length;C++)i.lab2[C]&&y[C].on&&(i.lab2[C].textContent=Math.round(u[C]*100)+"%");tt(b),i.res.classList.remove("on"),i.res.innerHTML="偏 向 · <b>"+y[b].label+"</b>"+Math.round(u[b]*100)+"%",i.res.classList.add("on")}function ut(r){tt(r),i.res.classList.remove("on"),i.res.innerHTML="定 命 · <b>"+i.cfg.sectors[r].label+"</b>结果已定",i.res.classList.add("on")}function yt(r){i.busy||!i.done||g.reroll<=0||g.used==="nudge"||g.used==="lock"||(g.reroll--,g.used="reroll",i.done=!1,i.next.classList.remove("on"),i.next.onclick=null,i.res.classList.remove("on"),ve(),at(r,!0))}function ot(r,b,v){for(var y=200,u=200,C=170,M=92,L="http://www.w3.org/2000/svg";r.firstChild;)r.removeChild(r.firstChild);i.paths=[],i.hatch=[],i.seps=[],i.labIn=[],b.sectors.forEach(function(A,U){var I=document.createElementNS(L,"path");if(I.setAttribute("d",_e(y,u,C,A.a0,A.a1)),I.setAttribute("fill",A.fill),I.setAttribute("stroke","#0a0810"),I.setAttribute("stroke-width","2"),A.on||I.setAttribute("opacity",".85"),I.addEventListener("pointerdown",function(Y){!g.mode||i.busy||i.done||(Y.preventDefault(),Y.stopPropagation(),ft(v,U))}),r.appendChild(I),i.paths.push(I),A.on)i.hatch[U]=null;else{var j=document.createElementNS(L,"path");j.setAttribute("d",_e(y,u,C,A.a0,A.a1)),j.setAttribute("fill","url(#hyLock)"),r.appendChild(j),i.hatch[U]=j}});var z=document.createElementNS(L,"circle");z.setAttribute("cx",y),z.setAttribute("cy",u),z.setAttribute("r",C),z.setAttribute("fill","none"),z.setAttribute("stroke","rgba(255,215,106,.55)"),z.setAttribute("stroke-width","1.6"),z.setAttribute("pointer-events","none"),r.appendChild(z),i.seps=[],b.sectors.forEach(function(A,U){var I=ye(y,u,C,A.a0),j=document.createElementNS(L,"line");j.setAttribute("x1",y),j.setAttribute("y1",u),j.setAttribute("x2",I.x.toFixed(2)),j.setAttribute("y2",I.y.toFixed(2)),j.setAttribute("stroke","rgba(255,215,106,.35)"),j.setAttribute("stroke-width","1"),j.setAttribute("stroke-dasharray","0"),j.setAttribute("pointer-events","none"),r.appendChild(j),i.seps[U]=j}),i.labs=[],i.anchors=[],i.lab2=[],b.sectors.forEach(function(A,U){var I=(A.a0+A.a1)/2,j=ye(y,u,M,I),Y=document.createElementNS(L,"g");Y.setAttribute("class","w-lab");var ie=document.createElementNS(L,"g");ie.setAttribute("transform","translate("+j.x.toFixed(2)+" "+j.y.toFixed(2)+")");var V=document.createElementNS(L,"text");V.setAttribute("text-anchor","middle"),V.setAttribute("y","-4"),V.setAttribute("font-size",A.label.length>2?"19":"26"),V.setAttribute("font-weight","700"),V.setAttribute("letter-spacing",".1em"),V.setAttribute("fill",A.on?"#f4efff":"#8e86a4"),V.textContent=A.label;var Z=document.createElementNS(L,"text");Z.setAttribute("text-anchor","middle"),Z.setAttribute("y","20"),Z.setAttribute("font-size","12"),Z.setAttribute("fill",A.on?"#c9c0dd":"#6d6584"),Z.setAttribute("opacity",".85"),Z.textContent=A.weight||"",ie.appendChild(V),ie.appendChild(Z),Y.appendChild(ie),r.appendChild(Y),i.labs.push(Y),i.labIn[U]=ie,i.lab2.push(Z),i.anchors.push(j)})}function ct(r,b){for(var v=r.sectors[0].a0,y=0,u=0;u<r.sectors.length;u++){var C=(b[u]||0)*360;r.sectors[u].a0=v+y,r.sectors[u].a1=v+y+C,y+=C}}function mt(r){var b=pe[r.wheel];b.sectors.forEach(function(le){le._a0==null&&(le._a0=le.a0,le._a1=le.a1),le.a0=le._a0,le.a1=le._a1}),i.cfg=b,i.keys=[],i.busy=!1,i.rot=0,i.done=!1,i.spun=!1,i.id++,i.node=r,xe(),D(r.wheel==="judge"?"blood":"roof",r.bg),O.setAttribute("data-state","none"),ae.style.opacity="0";var v=200,y=200,u=170,C=92,M="http://www.w3.org/2000/svg",L=document.createElementNS(M,"svg");L.setAttribute("viewBox","0 0 400 400"),L.innerHTML='<defs><radialGradient id="hyHub" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2b2338"/><stop offset="1" stop-color="#0e0b15"/></radialGradient><pattern id="hyLock" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="9" stroke="rgba(0,0,0,.34)" stroke-width="5"/></pattern></defs><circle cx="200" cy="200" r="186" fill="#0b0812" opacity=".62"/>';var z=document.createElementNS(M,"g");z.setAttribute("class","w-disc"),ot(z,b,r),L.appendChild(z);var A=document.createElementNS(M,"path");A.setAttribute("d","M200,44 L218,2 L182,2 Z"),A.setAttribute("fill","#ffd76a"),L.appendChild(A);var U=document.createElementNS(M,"g");U.setAttribute("class","w-hub-g"),U.setAttribute("role","button"),U.setAttribute("aria-label","转 动 命 运 轮 盘"),U.innerHTML='<circle class="hub-halo" cx="200" cy="200" r="58"/><circle class="hub-face" cx="200" cy="200" r="48" fill="url(#hyHub)" stroke="rgba(255,215,106,.75)" stroke-width="2"/><text class="hub-word" x="200" y="207" text-anchor="middle" font-size="19" letter-spacing=".16em" fill="#ffd76a">转</text>',U.addEventListener("pointerdown",function(le){le.preventDefault(),le.stopPropagation(),at(r)}),L.appendChild(U),i.disc=z,s.innerHTML="",s.appendChild(w("div","w-head",b.title+"<small>"+b.sub+"</small>"));var I=w("div","w-frame");I.appendChild(L),s.appendChild(I);var j=w("div","w-foot"),Y=w("div","w-res",b.idle),ie=w("button","w-next","继 续");j.appendChild(Y),j.appendChild(ie),s.appendChild(j),i.btn=U,i.res=Y,i.next=ie;var V=w("div","w-priv");V.appendChild(w("div","w-priv-t","粉 丝 特 权"));var Z=w("button","w-pv"),je=w("button","w-pv"),Me=w("button","w-pv");Z.type=je.type=Me.type="button",Z.addEventListener("click",function(){qe("reroll",r)}),je.addEventListener("click",function(){qe("nudge",r)}),Me.addEventListener("click",function(){qe("lock",r)}),V.appendChild(Z),V.appendChild(je),V.appendChild(Me);var Be=w("div","w-priv-tip","");V.appendChild(Be),s.appendChild(V),i.privEl=V,i.pvBtn={reroll:Z,nudge:je,lock:Me},i.pvTip=Be,s.classList.add("on"),Ke(0),ve();var Mt=i.id;dt().then(function(){i.id===Mt&&(i.spun||xe(),ve())})}function vt(){i.btn&&i.btn.classList.add("off")}function Ke(r){var b=i.cfg&&i.cfg.sectors&&i.cfg.sectors.length||3,v=Math.floor(-r/(360/b));i.tickIdx!=null&&v!==i.tickIdx&&ne("wheelTick"),i.tickIdx=v,i.rot=r;var y=i.cfg&&i.cfg.sectors;if(y)for(var u=0;u<y.length;u++){var C=y[u],M=C.a0+r,L=C.a1+r;if(i.paths&&i.paths[u]&&i.paths[u].setAttribute("d",_e(200,200,170,M,L)),i.hatch&&i.hatch[u]&&i.hatch[u].setAttribute("d",_e(200,200,170,M,L)),i.seps&&i.seps[u]){var z=ye(200,200,170,M);i.seps[u].setAttribute("x2",z.x.toFixed(2)),i.seps[u].setAttribute("y2",z.y.toFixed(2))}if(i.labIn&&i.labIn[u]){var A=ye(200,200,92,(C.a0+C.a1)/2+r);i.labIn[u].setAttribute("transform","translate("+A.x.toFixed(2)+" "+A.y.toFixed(2)+")"),i.anchors&&(i.anchors[u]=A)}}i.disc&&i.disc.setAttribute("data-rot",r.toFixed(3))}function at(r,b){if(i.busy||i.done&&!b)return;var v=i.cfg,y;g.lockTarget>=0?y=g.lockTarget:g.nudgeTarget>=0?y=bt(et(v,g.nudgeTarget)):y=v.pick();var u=v.sectors[y];if(!u||!u.on){F("该路线尚未开放");return}i.done=!1,i.spun=!0,g.mode="",i.busy=!0,vt(),ve(),i.res.classList.remove("on"),i.res.textContent="命 运 转 动 中 …",ne("chainThrow");var C=(u.a0+u.a1)/2,M=Math.abs(u.a1-u.a0)/2,L=Math.min(20,M*.3),z=C+(Math.random()*2-1)*(M-L),A=(-90-z)%360,U=i.rot,I=(U%360+360)%360,j=((A-I)%360+360)%360,Y=U+1800+j,ie=0,V=2100;function Z(je){ie||(ie=je);var Me=Math.min(1,(je-ie)/V),Be=Ve(Me,.14,.86,.2,1);Ke(U+(Y-U)*Be),Me<1?requestAnimationFrame(Z):kt(r,u)}requestAnimationFrame(Z)}function kt(r,b){i.busy=!1,i.done=!0;var v=i.cfg;ne("adapt"),v===pe.dodge&&b.key==="miss"?ne("blocked"):ne("heal");var y=v.result[b.key],u="<b>"+y[0]+"</b>"+y[1];v===pe.fate&&(u+="　·　命运已定"),i.res.innerHTML=u,i.res.classList.add("on"),i.next.onclick=null,i.next.onclick=function(){ne("ballTap"),i.next.classList.remove("on"),v===pe.judge&&b.key==="awake"&&typeof P.huaiyuBgm=="function"&&P.huaiyuBgm("limit"),v===pe.dodge&&(Ze.ambush=b.key==="miss"),v===pe.fate?_(pe.fate.route[b.key]):_(r.nextOf[b.key])},i.next.classList.add("on"),ve()}var Ze={ambush:!1};function wt(r){O.setAttribute("data-state","none"),ae.style.opacity="0",D("night",null),d.innerHTML="",We();var b=r.rules||{},v=!!(b.ambush&&Ze.ambush);d.appendChild(w("div","b-veil")),d.appendChild(w("div","b-half l")),d.appendChild(w("div","b-half r")),d.appendChild(w("div","b-seam"));var y=w("div","b-banner");y.appendChild(w("span","b-kick","战　斗")),y.appendChild(w("h1","b-name",r.mapName)),y.appendChild(w("span","b-sub",r.sub||"")),d.appendChild(y);var u=w("div","b-vs"),C=w("div","side l"),M=w("img");M.alt="",M.src=K[r.mate].img,C.appendChild(M),C.appendChild(w("span","",r.mateName));var L=w("div","vs","VS"),z=w("div","side r"),A=w("img");A.alt="",A.src=K[r.foe].img,z.appendChild(A),z.appendChild(w("span","",r.foeName)),u.appendChild(C),u.appendChild(L),u.appendChild(z),d.appendChild(u);var U=w("div","b-warn"+(v?" bad":""));U.innerHTML=v?"<span><b>被 偷 袭</b>未察觉到背后的杀气 —— 生命值 -30%</span>":"<span><b>察 觉</b>六眼捕捉到了杀气 —— 以完整状态迎战</span>",d.appendChild(U);var I=w("div","b-act");I.appendChild(w("div","b-press","PRESS TO START"));var j=w("button","b-btn");j.type="button",j.appendChild(w("span","","开　战")),I.appendChild(j),d.appendChild(I),d.classList.add("on"),nt(r.map),Ct(),j.addEventListener("click",function(){St(r)})}function St(r){var b=r.rules||{},v=!!(b.ambush&&Ze.ambush),y=P.startHuaiyuDuel;if(typeof y!="function"){F("战斗模块未就绪");return}d.classList.remove("on"),d.innerHTML="",We(),x&&x.classList.remove("on"),re.classList.remove("on"),c=!1;var u=document.getElementById("titleScreen");u&&(u.style.display="none"),typeof P.setHyWorldPause=="function"&&P.setHyWorldPause(!1),y({map:r.map,my:r.my||"gojo",foe:r.foeKey||"toji",ally:r.ally||null,rules:{locked:b.locked||[],herFail:b.herFail||0,reverse:b.reverse!==!1,foeHp:b.foeHp||0,boss:b.boss===!0},hurt:v,onEnd:function(C){re.classList.add("on"),c=!0,q(),_(C?r.win:r.lose)}})}function nt(r){var b=P.HuaiyuMaps;if(!b||!fe)return!1;for(var v=null,y=0;y<b.MAPS.length;y++)if(b.MAPS[y].id===r){v=b.MAPS[y];break}if(!v)return!1;var u={};for(var C in v)u[C]=v[C];u.platforms=[];var M=f/b.HY.W;return fe.setTransform(1,0,0,1,0,0),fe.clearRect(0,0,f,ue),fe.save(),fe.scale(M,M),b.drawScene(fe,u,{x:0,y:0},E,{w:b.HY.W,h:b.HY.H}),fe.restore(),x.classList.add("on"),!0}function Ct(){We();var r=performance.now();function b(v){var y=Math.min(64,v-r)/1e3;r=v,E+=y,nt(h&&h.map),G=requestAnimationFrame(b)}G=requestAnimationFrame(b)}function We(){G&&cancelAnimationFrame(G),G=0,x&&x.classList.remove("on")}var rt="xxjz.huaiyu.unbroken.v1",Fe=!1;function it(){if(Fe)return!0;var r=P.ToyProfileSync;if(r&&r.hasUnbrokenEnding&&r.hasUnbrokenEnding())return!0;try{Fe=P.localStorage.getItem(rt)==="1"}catch(b){}return Fe}function Tt(r){if(r!=="e1"||it())return!1;Fe=!0;var b=!1,v=P.ToyProfileSync;try{P.localStorage.setItem(rt,"1"),b=!0}catch(y){}return v&&v.recordUnbrokenEnding&&v.recordUnbrokenEnding(),b?!0:"pending"}function jt(r,b){if(D(r.scene||"blood",r.bg),k.classList.toggle("has-photo",!!r.bg),k.classList.toggle("no-cast",!!r.bg&&!(r.portrait&&K[r.portrait])),O.setAttribute("data-state","none"),ae.style.opacity="0",k.innerHTML="",k.appendChild(w("div","veil")),r.portrait&&K[r.portrait]){var v=w("img","portrait");v.alt="",v.src=K[r.portrait].img,k.appendChild(v)}var y=w("div","card");y.appendChild(w("div","kick",r.kick+"　<i>怀玉 · 玉折</i>")),y.appendChild(w("h2","",r.title)),y.appendChild(w("div","sub",r.sub)),y.appendChild(w("div","line",r.line));var u=Tt(b);u&&y.appendChild(w("div","sub",u===!0?"已解锁皮肤：五条悟 · 夏日闲游":"本局已解锁皮肤：五条悟 · 夏日闲游（本地存储不可用，重进前请确认云档已保存）"));var C=w("div","acts"),M=w("button","b-btn ghost","回 命 运 轮 盘");M.addEventListener("click",function(){_("root")});var L=w("button","b-btn","返 回 主 界 面");L.addEventListener("click",function(){N()}),C.appendChild(M),C.appendChild(L),y.appendChild(C),k.appendChild(y),k.classList.add("on")}P.HuaiyuStory={start:W,close:N,go:_,hasUnbrokenEnding:it,get open(){return c}}})(window);

