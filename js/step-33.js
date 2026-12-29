
(function(){"use strict";var J="data:text/javascript,void 0",Z="idle",ae=null,m=!1,R=!1,N={orientation:"",viewport:null,safeArea:null,immersive:!1},I=null;function F(){return!!(window.toy&&(typeof window.toy.setContainerMode=="function"||typeof window.toy.onContainerChange=="function"||typeof window.toy.getContainerState=="function"))}function q(){return ae||(ae=new Promise(function(b){var S=!1;function P(A){S||(S=!0,Z=A,b(A))}function $(){if(X(),typeof window.toy.setContainerMode!="function"){P("unsupported");return}Promise.resolve().then(function(){return!window.toy.isSupport||window.toy.isSupport("setContainerMode")}).then(function(A){P(A?"ready":"unsupported")}).catch(function(){P("unsupported")})}if(F()){$();return}if(location.protocol==="file:"||location.protocol==="about:"){P("unsupported");return}try{var we=document.querySelector('script[src="'+J+'"]'),Y=we||document.createElement("script");Y.addEventListener("load",function(){F()?$():P("unsupported")}),Y.addEventListener("error",function(){P("unsupported")}),we||(Y.crossOrigin="anonymous",Y.src=J,Y.async=!0,document.head.appendChild(Y))}catch(A){P("unsupported");return}setTimeout(function(){P("unsupported")},5e3)}),ae)}var j=0;function U(b){if(b&&(j++,b.orientation&&(N.orientation=b.orientation),b.viewport&&(N.viewport=b.viewport),b.safeArea&&(N.safeArea=b.safeArea),typeof b.immersive=="boolean"&&(N.immersive=b.immersive),!I&&window.__fitCanvasBox&&window.__fitCanvasBox(),I))try{I(N)}catch(S){}}function V(){var b=window.toy,S=++j;!b||typeof b.getContainerState!="function"||Promise.resolve().then(function(){return b.getContainerState()}).then(function(P){S===j&&U(P)}).catch(function(){})}function X(){if(V(),!m&&!(!F()||typeof window.toy.onContainerChange!="function"))try{window.toy.onContainerChange(U),m=!0}catch(b){}}function G(b){try{var S=window.toy.setContainerMode(b);return S&&S.catch&&S.catch(function(){}),!0}catch(P){return!1}}function le(){R||(R=!0,q().then(function(b){if(b!=="ready"){R=!1;return}G({orientation:"landscape",immersive:!0}),m||setTimeout(V,350)}))}function ye(){R&&(R=!1,Z==="ready"&&G({orientation:"auto"}))}function Ee(){le()}document.readyState==="loading"?document.addEventListener("DOMContentLoaded",Ee,{once:!0}):Ee(),window.addEventListener("pagehide",function(){ye()},!0),window.addEventListener("pageshow",function(b){b.persisted&&(le(),V())}),window.addEventListener("resize",function(){m||V()}),window.ToyScreen={enter:le,exit:ye,get:function(){return N},status:function(){return Z},onChange:function(b){I=b},active:function(){return Z==="ready"}}})(),(function(){"use strict";const J="data:text/javascript,void 0",Z=[{id:1,name:"五条悟",keys:["gojo"]},{id:2,name:"高专",keys:["yuji","megumi","yuta","miwa","todo","hakari"]},{id:3,name:"咒术师",keys:["higuruma","kashimo","naoya","yuki","choso"]},{id:4,name:"诅咒师",keys:["ryomen","toji","geto","uraume"]},{id:5,name:"咒灵",keys:["jogo","mahito"]}],ae={},m={};for(const n of Z){ae[n.id]=n.name;for(const a of n.keys)m[a]=n.id}const R=1;function N(n){return m[n==="megumi_maho"?"megumi":n]||2}function I(n){return ae[n]||""}function F(n){for(const a of Z)if(a.id===n)return a.keys;return[]}const q=27,j=600,U=599,V=1001*j*q,X=[[],["gojo"],["yuji","megumi","yuta","miwa","todo","hakari","megumi_maho"],["higuruma","kashimo","naoya","yuki","choso"],["ryomen","toji","geto","uraume"],["jogo","mahito"]];function G(n){return(n.score>1e3&&n.secs>=250?"约":"")+Ye(n.secs)}const le=12e4,ye=3e4;function Ee(n,a){try{const o=String(n||"");if(o==="file:"||o!=="http:"&&o!=="https:")return!0;const t=String(a||"");return t?t==="localhost"||t==="127.0.0.1"||t==="::1"||t==="[::1]"||/^10\./.test(t)||/^192\.168\./.test(t)||/^172\.(1[6-9]|2\d|3[01])\./.test(t)||/\.local$/.test(t):!0}catch(o){return!1}}const b=Ee(location.protocol,location.hostname),S=["gojo","yuji","higuruma","kashimo","toji","hakari","yuta","ryomen","jogo","mahito","megumi","megumi_maho","geto","naoya","miwa","todo","uraume","yuki","choso"],P={gojo:"五条悟",yuji:"虎杖悠仁",higuruma:"日车宽见",kashimo:"鹿紫云一",toji:"伏黑甚尔",hakari:"秤 金次",yuta:"乙骨忧太",ryomen:"两面宿傩",jogo:"漏 瑚",mahito:"真 人",megumi:"伏黑惠",megumi_maho:"伏黑惠",geto:"夏油杰",naoya:"禅院直哉",miwa:"三轮霞",todo:"东堂葵",uraume:"里梅",yuki:"九十九由基",choso:"胀相"},$=[["day","日榜"],["week","周榜"],["month","月榜"]],we={day:"日榜",week:"周榜",month:"月榜"},Y={day:"本日",week:"本周",month:"本月"};let A="idle",Q=null,B=null,E=!1,M=!1;const l={open:!1,board:R,charKey:"",period:"day",loading:!1,error:"",rows:[],mine:null,cache:{},notice:"",champ:{},preview:!1,previewMe:{}};function ie(){return l.mine}const w=n=>document.getElementById(n);function C(n){return String(n==null?"":n).replace(/[&<>"']/g,a=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[a])}function Ae(n){return n?n.indexOf("//")===0?"https:"+n:String(n).replace(/^http:\/\//i,"https://"):""}function ze(n){const o='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#2b2244"/><text x="32" y="43" font-size="30" font-family="sans-serif" fill="#a99ae0" text-anchor="middle">'+(Array.from(String(n||"B").trim())[0]||"B").replace(/[&<>"']/g,"")+"</text></svg>";return"data:image/svg+xml;charset=utf-8,"+encodeURIComponent(o)}function de(n){n.onerror=null,n.src=ze(n.getAttribute("data-n")||"B")}function Ye(n){const a=Math.max(0,Math.round(n||0)),o=Math.floor(a/60),t=a%60;return(o<10?"0":"")+o+":"+(t<10?"0":"")+t}function xe(n,a,o){return new Promise((t,u)=>{let s=!1;const c=setTimeout(()=>{s||(s=!0,u(new Error(o+" 超时")))},a);Promise.resolve(n).then(h=>{s||(s=!0,clearTimeout(c),t(h))},h=>{s||(s=!0,clearTimeout(c),u(h))})})}function ee(n,a,o,t){let u=S.indexOf(t===!0?"megumi_maho":o);(u<0||u>=q)&&(u=0);const s=Math.max(0,Math.min(1250,Math.round(n||0))),c=Math.max(0,Math.min(U,Math.round(a||0)));if(s>1e3){const h=S[u],k=X[N(h)].indexOf(h);if(k<0||k>=7)throw Error("未配置高分榜角色："+h);const g=c<250?c:250+Math.floor((c-250)/5);return V+((s-1001)*320+319-g)*7+k}return(s*j+(U-c))*q+u}function ve(n,a){const o=Math.round(Number(n)||0);if(o>=V){const k=o-V,g=Math.floor(k/7),v=319-g%320,T=(X[a]||[])[k%7],Se=T==="megumi_maho",D=1001+Math.floor(g/320),p=v<250?v:250+(v-250)*5;return D>1250||!T?{raw:o,score:0,secs:0,charKey:"",maho:!1,bad:!0}:{raw:o,score:D,secs:p,charKey:Se?"megumi":T,maho:Se,bad:!1}}if(o<0)return{raw:o,score:0,secs:0,charKey:"",maho:!1,bad:!0};const t=o%q,u=Math.floor(o/q),s=Math.floor(u/j),c=U-u%j,h=S[t]||"";return h==="megumi_maho"?{raw:o,score:s,secs:c,charKey:"megumi",maho:!0,bad:!1}:{raw:o,score:s,secs:c,charKey:h,maho:!1,bad:!1}}function ue(){return!!(window.toy&&typeof window.toy.getRankList=="function")}function Pe(){return A==="offline"&&ue()&&(Q=null,A="idle"),Q||(A="loading",Q=new Promise(n=>{let a=!1;const o=c=>{a||(a=!0,A=c,n(c))},t=()=>{if(!ue()){o("offline");return}xe(Promise.resolve().then(()=>!window.toy.isSupport||window.toy.isSupport("getRankList")),2500,"isSupport").then(c=>o(c?"ready":"offline")).catch(()=>o("offline"))};if(ue()){t();return}if(b){o("offline");return}const u=document.querySelector('script[src="'+J+'"]'),s=u||document.createElement("script");s.addEventListener("load",t),s.addEventListener("error",()=>o("offline")),u||(s.crossOrigin="anonymous",s.src=J,s.async=!0,document.head.appendChild(s)),setTimeout(()=>o("offline"),4500)}),Q)}async function se(n,a){if(await Pe()!=="ready"){if(a)throw Error("sdk");return null}if(B&&!n)return B;try{const t=await xe(window.toy.getUserProfile(),1e4,"getUserProfile");if(!t||!t.nickname&&!t.toyOpenId&&!t.avatar)throw t||{};return B={nickname:t.nickname||"",avatar:Ae(t.avatar)},t.toyOpenId&&window.dispatchEvent(new Event("xxjz-title-authorized")),r(),B}catch(t){if(a)throw t;return null}}function Ie(){const n=[["宿傩的刀",1e3,96,"gojo"],["六眼无双",986,118,"gojo"],["天上天下",940,132,"gojo"],["无量空处",905,176,"gojo"],["苍与赫",862,205,"gojo"],["茈之贯穿",820,233,"gojo"],["虎杖本人",978,105,"yuji"],["黑闪连击",921,148,"yuji"],["迳庭拳",855,190,"yuji"],["乙骨忧太",962,124,"yuta"],["纯爱大炮",900,167,"yuta"],["诅咒之王",990,101,"ryomen"],["伏魔御厨子",934,142,"ryomen"],["雷神降临",948,113,"kashimo"],["穿雷残影",886,158,"kashimo"],["天与暴君",915,129,"toji"],["咒具使",848,181,"toji"],["坐杀博徒",872,163,"hakari"],["领域展开",815,211,"hakari"],["诛伏赐死",838,195,"higuruma"],["所有人回来",772,246,"higuruma"],["盖棺铁围山",954,109,"jogo"],["火山咒灵",897,155,"jogo"],["极之番·陨",843,188,"jogo"],["无为转变",926,137,"mahito"],["自闭圆顿裹",806,218,"mahito"]];return n.sort((a,o)=>o[1]-a[1]),n.map((a,o)=>({board:N(a[3]),rank:o+1,raw:ee(a[1],a[2],a[3]),score:a[1],secs:a[2],charKey:a[3],nickname:a[0],avatar:""}))}const Ze=["六眼","无量","苍","赫","茈","狱门疆","伏魔","御厨子","黑闪","迳庭","纯爱","雷影","火山","无为","自闭","天与","坐杀","诛伏","盖棺","反转","领域","宿傩","五条","虎杖","乙骨","秤","甚尔","夏油","鹿紫","日车"],rn=["的刀","无双","残影","使","本人","降临","展开","大炮","之拳","领域","爆","一闪","打工人","不睡觉"],Xe=["伏魔御厨子·领域展开全程无伤通关","东京都立咒术高等专门学校二年生"],fe={},Le={},oe={},Ce={},W={};let ce=0,re=0;const Be="排行榜访问频繁，请稍后再试",pe=n=>Number(n&&n.code)===307044,_=(n,a=Date.now())=>{const o=new Date(a+288e5),t=Math.floor(o.getTime()/864e5);return n==="month"?o.getUTCFullYear()*12+o.getUTCMonth():n==="week"?Math.floor((t+3)/7):t},ke=(n,a,o=le)=>n&&n.window===_(a)&&Date.now()-n.at<o;async function he(n,a,o){if(Date.now()<ce)throw Object.assign(new Error(Be),{code:307044});try{const t=await xe(n(),a,o);return Date.now()>=ce&&(re=0),t}catch(t){throw pe(t)&&Date.now()>=ce&&(re=Math.min(re+1,4),ce=Date.now()+15e3*Math.pow(2,re-1)+Math.random()*5e3),t}}function Ue(n,a,o,t,u){const s=n[a];if(!t&&ke(s,o))return Promise.resolve(s.value);const c=a+":"+_(o);if(fe[c])return fe[c];const h=_(o),k=u().then(g=>(n[a]={at:Date.now(),window:h,value:g},g));return fe[c]=k.then(g=>(delete fe[c],g),g=>{throw delete fe[c],g}),fe[c]}function Qe(n,a,o){const t=n+":"+a;return Ue(l.cache,t,n,o,async()=>{const u=window.toy,s={board:a,period:n,limit:100};n==="month"&&(s.withScoreNote=!0);let c=null;if(typeof u.getRankInfo=="function"&&typeof u.isSupport=="function"&&await xe(Promise.resolve().then(()=>u.isSupport("getRankInfo")),2e3,"rankSupport").catch(()=>!1))try{c=await he(()=>u.getRankInfo(s),1e4,"getRankInfo")}catch(v){if(pe(v)||!/unsupported|not support/i.test([v&&v.type,v&&v.code,v&&v.message].join(" ")))throw v}const h=c&&Array.isArray(c.list)?c.list:await he(()=>u.getRankList(s),1e4,"getRankList");if(!Array.isArray(h))throw new Error("榜单返回异常");const k=[];return c&&h===c.list&&Number.isSafeInteger(c.total)&&c.total>=h.length&&(k.total=c.total),h.forEach((g,v)=>{const T=ve(g.score,a);!T.charKey||N(T.charKey)!==a||k.push({board:a,rank:g.rank||v+1,podium:n==="month"&&[1,2,3].includes(g.rank),filmId:n==="month"&&[1,2,3].includes(g.rank)&&typeof g.scoreNote=="string"&&/^mf1:[a-f0-9]{32}$/.test(g.scoreNote)?g.scoreNote.slice(4):"",raw:T.raw,score:T.score,secs:T.secs,charKey:T.charKey,maho:!!T.maho,nickname:g.nickname||"",avatar:Ae(g.avatar),bad:T.bad})}),k})}function We(n,a,o){return B?Ue(Le,"mine:"+n+":"+a,n,o,async()=>{const t=await he(()=>window.toy.getMyRank({board:a,period:n}),8e3,"getMyRank");return{ranked:!!t.ranked,rank:t.rank||0,raw:Math.round(Number(t.score)||0)}}):Promise.resolve(null)}const qe={},ge={};async function en(n,a,o){const t=window.toy,u="month";if(!t||typeof t.getRankList!="function"||typeof t.getMyRank!="function"||[qe[n],ge[n]].some(k=>ke(k,u,5e3)&&a<=k.raw))return!1;const s=await he(()=>t.getRankList({board:n,period:u,limit:3}),1500,"filmTop");if(_(u)!==o||!Array.isArray(s)||s.length>3)return!1;for(let k=0;k<s.length;k++){const g=s[k];if(!g||g.rank!==k+1||!Number.isSafeInteger(g.score)||k&&g.score>s[k-1].score)return!1}if(s.length===3&&(qe[n]={window:o,at:Date.now(),raw:s[2].score},a<=s[2].score))return!1;if(!s.length)return{v:2,third:null};const c=await he(()=>t.getMyRank({board:n,period:u}),1500,"filmMine");if(!c||_(u)!==o)return!1;const h={v:2,third:s.length===3?s[2].score:null};return c.ranked===!1?h:c.ranked!==!0||!Number.isSafeInteger(c.score)?!1:(ge[n]={window:o,at:Date.now(),raw:c.score},a>c.score?h:!1)}async function Re(n,a){if(await Pe()!=="ready")return{ok:!1,reason:"offline"};const t=ee(n.score,n.secs,n.charKey,n.maho===!0),u=n.maho===!0?"megumi_maho":n.charKey,s=N(u),c=_("day"),h=()=>Ce[s]&&Ce[s].day===c?Ce[s].raw:-1,k=W[s];if(t<=h())return{ok:!0,skipped:!0};if(k&&k.day===c&&k.raw>=t)return k.promise;const g={day:c,raw:t};return W[s]=g,g.promise=(async()=>{if(k&&await k.promise,t<=h())return{ok:!0,skipped:!0};const v={board:s,score:t},T=_("month");if(n.record&&window.MonthFilm&&window.ActivityProgress)try{const D=await en(s,t,T);if(D){const p=MonthFilm.pack(n.record,s,t),L=await xe(ActivityProgress.monthFilm({action:"filmSave",board:s,raw:t,gate:D,film:p,nickname:B&&B.nickname||""}),3500,"filmSave");L&&/^[a-f0-9]{32}$/.test(L.id)&&(v.scoreNote="mf1:"+L.id)}}catch(D){}const Se=()=>he(()=>window.toy.submitScore(T===_("month")?v:{board:s,score:t}),1e4,"submitScore");try{let D;try{D=await Se()}catch(p){if(!pe(p)||a)throw p;K("排行榜访问频繁，成绩稍后重试一次",3e3),await new Promise(L=>setTimeout(L,Math.max(1e3,ce-Date.now())+Math.random()*2e3)),D=await Se()}Ce[s]={day:_("day"),raw:t},T===_("month")&&(!ge[s]||ge[s].window!==T||ge[s].raw<t)&&(ge[s]={window:T,at:Date.now(),raw:t});for(const[p]of $)delete Le["mine:"+p+":"+s];return K("成绩已提交 · "+I(s)+"榜",2600),{ok:!0,best:ve(D&&D.score!=null?D.score:t,s),board:s}}catch(D){return K(pe(D)?"排行榜仍在限流，本次成绩未确认上传":"成绩没能上传（未登录或网络异常）",3e3),{ok:!1,reason:"fail",error:D}}})().then(v=>(W[s]===g&&delete W[s],v)),g.promise}let me=null,Ge=0;function nn(n){me=n&&!n.brawl?n.rankUpload:null,Me()}function Me(){clearTimeout(Ge);const n=w("shareRetryUpload");if(!n)return;const a=me,o=a&&(a.state==="failed"||a.manual&&a.state==="pending");if(n.hidden=!o,!o)return;const t=Math.max(0,ce-Date.now()),u=a.state==="pending";n.disabled=u||t>0,n.textContent=u?"正在上传…":t>0?"限流中 · 稍后重试":"重试上传",!u&&t>0&&(Ge=setTimeout(Me,t+10))}async function je(n,a){n.state="pending",n.manual=!!a,me===n&&Me();let o;try{o=await Re(n.info,a)}catch(t){o={ok:!1,reason:"fail",error:t}}return n.state=o.ok?"done":o.reason==="offline"&&b&&!ue()?"unavailable":"failed",a&&o.reason==="offline"&&K("当前无法连接 Toy 排行榜，请稍后再试",2800),a&&o.skipped&&K("同榜已有相同或更高成绩，无需重复上传",2600),me===n&&Me(),o}function De(){if(!(!me||me.state!=="failed")){if(Date.now()<ce){Me();return}return je(me,!0)}}const $e=`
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
  `,tn='<button class="rk-back" id="rkBack" type="button" title="返回">返 回</button>',H=`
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
  `;function _e(){if(w("rankPanel"))return;const n=document.createElement("style");n.textContent=$e,document.head.appendChild(n);const a=w("wrap")||document.body,o=document.createElement("div");o.className="overlay",o.id="rankPanel",o.innerHTML=H,a.appendChild(o);const t=document.createElement("div");t.id="rkToast",a.appendChild(t),w("rkList").addEventListener("scroll",()=>{const c=w("rkList"),h=w("rkPodWrap");if(!c||!h)return;const k=c.scrollTop>36;k!==h.classList.contains("lz")&&h.classList.toggle("lz",k)});const u=document.querySelector("#titleScreen .title-menu");if(u&&!w("rkTitleBtn")){const c=document.createElement("button");c.className="title-btn",c.id="rkTitleBtn",c.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" stroke-linejoin="round"/><path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 13v4M9 20h6" stroke-linecap="round"/></svg><span class="lbl">排行榜</span>',c.addEventListener("click",()=>Je());const h=w("titleStartBtn");u.insertBefore(c,h||null)}const s=document.querySelector("#sharePanel .share-acts");if(s&&!w("rkShareBtn")){const c=document.createElement("button");c.className="btn ghost",c.id="rkShareBtn",c.textContent="看 排 行 榜",c.addEventListener("click",()=>Je()),s.insertBefore(c,s.lastElementChild)}o.addEventListener("click",c=>{c.target===o&&Ve()}),w("rkReconnect").onclick=e,w("rkRefresh").addEventListener("click",()=>Fe(!0)),w("rkBoards").addEventListener("click",c=>{const h=c.target.closest(".rk-chip");if(!h)return;const k=Number(h.dataset.b)||R;k!==l.board&&(l.board=k,l.charKey="",Fe(!1))}),w("rkChars").addEventListener("click",c=>{const h=c.target.closest(".rk-chip");h&&(l.charKey=h.dataset.k||"",d(),ne(),te())}),w("rkPeriods").addEventListener("click",c=>{const h=c.target.closest(".rk-chip");if(!h)return;const k=h.dataset.p||"day";k!==l.period&&(l.period=k,y(),Fe(!1))}),w("rkFoot").addEventListener("click",c=>{if(c.target.closest(".rk-back")){Ve();return}c.target.classList.contains("rk-link")&&e()})}function K(n,a){const o=w("rkToast");o&&(o.textContent=n,o.classList.add("show"),clearTimeout(K._t),K._t=setTimeout(()=>o.classList.remove("show"),a||2200))}function be(){const n=w("rankPanel");if(!n||!n.clientWidth)return;const a=n.querySelector(".rk-fit");if(!a)return;const o=Math.min(n.clientWidth,window.innerWidth||n.clientWidth),t=Math.min(n.clientHeight||540,window.innerHeight||540),u=Math.max(.35,Math.min(o/960,t/540,4));a.style.zoom=u.toFixed(4);const s=w("rkToast");if(s){const c=Math.max(12,Math.min(19,12*u));s.style.fontSize=c.toFixed(1)+"px",s.style.padding=(c*.72).toFixed(1)+"px "+(c*1.5).toFixed(1)+"px"}}async function e(){const n=w("rkReconnect");if(!n.disabled){n.disabled=!0,n.textContent="连接中…";try{A==="offline"&&(Q=null,A="idle");try{await se(!0,!0)}catch(u){const s=u||{},c=Number(s.code)===-101||["not_logged_in","not_login"].includes(s.type)||s.status==="unauthorized";c&&(B=null,r(),te()),K(c?"请先在 B站登录原账号，再重新连接":s.message==="sdk"?"平台未就绪，请从 B站重新打开游戏":/超时|timeout/i.test(s.message||"")?"账号连接超时，请检查网络后重试":"未获取到账号信息，请检查授权和网络后重试",4e3);return}n.textContent="同步中…",l.open&&Fe(!1).catch(()=>{});const a=window.ToyProfileSync,[o,t]=await Promise.all([a&&a.manualSync().catch(()=>!1),window.ToyUnlock&&window.ToyUnlock.reconnectBenefits().catch(()=>!1)]);o?K(t?"账号已连接 · 云档和权益已刷新":"账号已连接 · 云档已同步，部分权益待核验",3500):K("账号已连接 · "+(a&&a.archiveStatus()||"云档待同步"),4500)}catch(a){K("账号已连接，进度刷新未完成，请稍后重试",4e3)}finally{n.disabled=!1,n.textContent="重新连接账号"}}}function r(){const n=w("rkId");n&&(B?n.innerHTML=(B.avatar?'<img src="'+C(B.avatar)+'" alt="" data-n="'+C(Array.from(B.nickname||"B")[0]||"B")+'" onerror="ToyRank._ava(this)">':'<div class="rk-ava-ph">B</div>')+'<span class="rk-name">'+C(B.nickname||"B站用户")+"</span>":n.innerHTML='<span class="rk-name" style="color:var(--dim2)">未连接</span>')}function i(){const n=l.rows.filter(a=>a.board===l.board);return l.charKey?n.filter(a=>a.charKey===l.charKey):n}function f(){const n=w("rkBoards");if(!n)return;const a={};if(A==="offline")for(const t of l.rows)a[t.board]=(a[t.board]||0)+1;else for(const t of Z){const u=l.cache[l.period+":"+t.id];u&&u.window===_(l.period)&&(a[t.id]=u.value.length)}let o="";for(const t of Z){const u=a[t.id]||0;o+='<button class="rk-chip rk-btab'+(l.board===t.id?" on":"")+(u?"":" empty")+'" data-b="'+t.id+'">'+C(t.name)+"榜"+(u?'<i class="rk-cnt">'+u+"</i>":"")+"</button>"}n.innerHTML=o}function d(){const n=w("rkChars");if(!n)return;const a=F(l.board);if(a.length<=1){n.innerHTML="",n.style.display="none";return}n.style.display="";const o={};for(const s of l.rows)s.board===l.board&&(o[s.charKey]=(o[s.charKey]||0)+1);let t="";const u=a.reduce((s,c)=>s+(o[c]||0),0);t+='<button class="rk-chip rk-lv2'+(l.charKey?"":" on")+(u?"":" empty")+'" data-k="">全部'+(u?'<i class="rk-cnt">'+u+"</i>":"")+"</button>";for(const s of a){const c=o[s]||0;t+='<button class="rk-chip rk-lv2'+(l.charKey===s?" on":"")+(c?"":" empty")+'" data-k="'+s+'">'+C(P[s])+(c?'<i class="rk-cnt">'+c+"</i>":"")+"</button>"}n.innerHTML=t}function y(){const n=w("rkPeriods");if(!n)return;let a="";for(const u of $)a+='<button class="rk-chip'+(l.period===u[0]?" on":"")+'" data-p="'+u[0]+'">'+u[1]+"</button>";n.innerHTML=a;const o=w("rkPeriodEn");o&&(o.textContent={day:"DAILY",week:"WEEKLY",month:"MONTHLY"}[l.period]||"DAILY");const t=w("rkSettle");t&&(t.textContent=l.period==="week"?"每周一 00:00 刷新":l.period==="month"?"每月 1 日 00:00 刷新":"每日 00:00 刷新")}function x(n){return(n<10?"0":"")+n}function z(n){return n.avatar?'<img class="rk-ava" src="'+C(n.avatar)+'" alt="" data-n="'+C(Array.from(n.nickname||"B")[0]||"B")+'" onerror="ToyRank._ava(this)">':'<div class="rk-ava-ph">'+C(Array.from(n.nickname||"?")[0]||"?")+"</div>"}function Te(){const n={};for(const[o]of $){const t=l.cache[o+":"+l.board];ke(t,o)&&(n[o]=t.value)}n[l.period]=l.rows;const a={};for(const o of $){const t=n[o[0]];if(!(!t||!t.length))for(const u of t){if(u.bad)continue;const s=u.charKey==="megumi_maho"?"megumi":u.charKey,c=a[s]||(a[s]={});(!c[o[0]]||u.raw>c[o[0]].raw)&&(c[o[0]]=u)}}return a}function O(n){if(!n.nickname)return[];const a=n.charKey==="megumi_maho"?"megumi":n.charKey,o=l.champ&&l.champ[a];if(!o)return[];const t=[];for(const u of $){const s=o[u[0]];s&&s.nickname===n.nickname&&t.push(u[0])}return t}function He(n,a){const o=O(n);if(!o.length)return"";const t=a?"":"·"+(P[n.charKey]||"");return'<span class="rk-hon">'+o.map(function(u){return'<i class="rk-champ">'+C((Y[u]||"")+"最强"+t)+"</i>"}).join("")+"</span>"}function ne(n){const a=w("rkList");if(!a)return;if(l.loading){a.innerHTML='<div class="rk-load">榜单加载中…</div>';return}if(l.error){a.innerHTML='<div class="rk-err">'+C(l.error)+"<br>点右上角「刷新」再试一次</div>";return}const o=i();if(!o.length){const p=l.charKey?"「"+C(P[l.charKey]||"")+"」":C(I(l.board))+"榜";a.innerHTML='<div class="rk-empty">还没有'+p+"的"+C(we[l.period]||"")+'成绩<br><span style="color:var(--dim2);font-size:10px">用'+(l.charKey?"这个角色":"这个阵营的角色")+"打一局，你就是第一名</span></div>";return}const t=ie(),u=t&&t.raw?t.raw:null,s=!l.charKey&&F(l.board).length>1,c=p=>!!(t&&t.ranked&&p.raw===u&&(t.rank?t.rank===p.rank:B&&p.nickname===B.nickname)),h=(p,L)=>{const Ke=L===1?"GOLD":L===2?"SILVER":"BRONZE";return'<div class="rk-pod p'+L+(c(p)?" me":"")+'"><span class="big">'+x(L)+"</span>"+z(p)+'<span class="rk-pn"><b>'+C(p.nickname||"B站用户")+"</b>"+(p.maho?'<span class="rk-maho">魔虚罗</span>':"")+(P[p.charKey]?"<em>"+C(P[p.charKey])+"</em>":"")+'</span><span class="rk-ps">'+(p.bad?"—":p.score)+'<i>分</i><span class="rk-pt">· '+(p.bad?"—":G(p))+"</span></span>"+He(p,!0)+'<span class="rk-cap">'+Ke+"</span>"+(l.period==="month"&&p.podium?p.filmId?'<button class="rk-film" data-place="'+L+'">▶ 录像</button>':'<button class="rk-film" disabled>暂无录像</button>':"")+"</div>"},k=o.length>=3?[o[1],o[0],o[2]]:o.length===2?[o[1],o[0]]:[o[0]],g=o.length>=3?[2,1,3]:o.length===2?[2,1]:[1],v='<div class="rk-podmini"><span class="rk-pm-tag">TOP 3</span>'+o.slice(0,3).map((p,L)=>'<span class="rk-pm"><b>'+x(L+1)+'</b><span class="rk-pm-n">'+C(p.nickname||"B站用户")+"</span><i>"+(p.bad?"—":p.score)+"</i></span>").join("")+"</div>";let T='<div class="rk-podwrap" id="rkPodWrap"><div class="rk-podium">'+k.map((p,L)=>h(p,g[L])).join("")+"</div>"+v+"</div>";T+=o.slice(3).map((p,L)=>{const Ke=L+4;return'<div class="rk-row'+(c(p)?" me":"")+(Ke<=10?" hi":"")+'"><div class="rk-no">'+x(Ke)+"</div>"+z(p)+'<div class="rk-nick"><b class="rk-nm">'+C(p.nickname||"B站用户")+"</b>"+He(p,!1)+(p.maho?'<span class="rk-maho">魔虚罗</span>':"")+(s&&P[p.charKey]?'<span class="rk-role">'+C(P[p.charKey])+"</span>":"")+'</div><div class="rk-sc">'+(p.bad?"—":p.score)+'<i>分</i></div><div class="rk-ti">'+(p.bad?"—":G(p))+"</div></div>"}).join("");const Se=n?a.scrollTop:0;a.innerHTML=T,a.scrollTop=Se,a.querySelectorAll("[data-place]").forEach(p=>{const L=o[Number(p.dataset.place)-1];p.onclick=async()=>{if(!l.open||!L.filmId||l.period!=="month"||!L.podium)return;const Ke=Ne,an=()=>l.open&&Ke===Ne&&p.isConnected;p.disabled=!0,p.textContent="读取中…";try{const on=await ActivityProgress.monthFilm({action:"filmRead",id:L.filmId,board:L.board,raw:L.raw});if(!an())return;const ln=MonthFilm.unpack(on,L.board,L.raw);Ve();const sn=()=>{l.open=!0,w("rankPanel").style.display="flex",be(),p.focus()};playMonthFilm(ln,sn)||(sn(),K("当前无法播放录像",2400))}catch(on){an()&&K(on.message==="expired"?"录像已过期，请刷新月榜":"录像暂不可用，请稍后重试",2600)}finally{p.disabled=!1,p.textContent="▶ 录像"}}});const D=w("rkPodWrap");D&&(Se>36?D.classList.add("lz"):D.classList.remove("lz"))}function te(){const n=w("rkFoot");if(!n)return;const a=we[l.period]||"",o=I(l.board),t=ie(),u=l.charKey?P[l.charKey]||"":o+"榜";let s="";if(!B)s='<span class="rk-link">授权 B站账号</span><span style="color:var(--dim2)">后成绩才能上榜</span>';else if(t&&t.ranked){const h=ve(t.raw,l.board),k='<span style="color:var(--dim2)">　'+h.score+" 分 · "+G(h)+"</span>";if(!l.charKey||h.charKey===l.charKey){const g=i().findIndex(v=>v.rank===t.rank&&v.raw===t.raw);if(!l.charKey&&Number.isSafeInteger(t.rank)&&t.rank>0){const v=l.rows.total,T=v>1&&v>=t.rank?" · 前 "+Math.ceil(t.rank*1e3/v)/10+"%":"";s="我的"+C(u)+"排名 <b>第 "+t.rank+" 名</b>"+T+k}else s=g>=0?"前 100 中 · "+C(u)+" <b>第 "+(g+1)+" 名</b>"+k:"我的"+C(u)+"成绩"+k+'<span style="color:var(--dim2)">　未在前 100 中找到</span>'}else s="我在这条榜上的最佳成绩来自「"+C(P[h.charKey]||"未知角色")+"」"+k+'<span style="color:var(--dim2)">　点上方切过去看</span>'}else A==="ready"&&!t?s=l.loading?"正在读取你的成绩…":"暂未读取到你的成绩":s=({day:"今天",week:"本周",month:"本月"}[l.period]||"本周期")+"还没有你的"+C(a)+"成绩，打完一局就上榜";let c="";A==="offline"?c="本地演示数据":c=!l.loading&&!l.error&&Number.isSafeInteger(l.rows.total)?a+" · 本榜 "+l.rows.total+" 人参与 · 展示前 100":a+"各榜前 100 名 · 同分用时短者靠前",n.innerHTML=tn+'<span class="rk-fl">'+s+'</span><span class="rk-hint">'+C(c)+"</span>"}function Oe(){const n=w("rkList");if(!n)return;const a=w("rkBanner");a&&a.remove();let o="";if(A==="offline"?o="当前不在 B站 Toy 环境里，下面显示的是演示数据；发布到 Toy 后会自动读真实榜单。":l.notice&&(o=l.notice),!o)return;const t=document.createElement("div");t.id="rkBanner",t.className="rk-banner",t.textContent=o,n.parentNode.insertBefore(t,n)}let Ne=0;async function Fe(n){const a=++Ne,o=l.period,t=l.board,u=o+":"+t,s=()=>a===Ne&&l.open,c=(k,g)=>{l.rows=k,l.mine=g,l.champ=Te(),l.loading=!1,Oe(),f(),d(),ne(),te(),r()};l.loading=!0,l.error="",l.notice="",l.mine=null,ne(),te();const h=await Pe();if(s()){if(h==="offline"){c(Ie(),null);return}n&&(Date.now()-(oe[u]||0)<ye||ke(l.cache[u],o,ye))&&(n=!1,K("刚刷新过，暂用缓存榜单",2200)),n&&(oe[u]=Date.now());try{const k=await Qe(o,t,n);if(!s())return;c(k,null);try{const g=await We(o,t,n);if(!s())return;l.mine=g}catch(g){if(!s())return;l.notice=pe(g)?Be+"，个人成绩暂未更新":"暂未读取到个人成绩"}Oe(),ne(!0),te()}catch(k){if(!s())return;const g=pe(k)?Be:"读取榜单失败",v=l.cache[u],T=Le["mine:"+u];v&&v.window===_(o)?(l.notice=g+" · 显示上次读取的榜单",c(v.value,T&&T.window===v.window?T.value:null)):(l.error=g,c([],null))}}}function Je(){_e();const n=w("rankPanel");n&&(l.open=!0,n.style.display="flex",be(),f(),d(),y(),r(),l.loading=!0,l.error="",ne(),te(),(async()=>{try{await se(!1)}catch(a){}r(),await Fe(!1)})())}function Ve(){const n=w("rankPanel");n&&(n.style.display="none"),l.open=!1,Ne++}const cn={async onEnterGame(){const n="xxjz_auth_ok";let a=!1;try{a=localStorage.getItem(n)==="1"}catch(t){}if(a){if(B)return;try{await se(!1)}catch(t){}return}if(M)return;if(M=!0,await se(!1).catch(()=>null))try{localStorage.setItem(n,"1")}catch(t){}},onStoryEnd(n,a){if(!n||!a||a.brawl||a.rankUpload)return;const o={info:Object.freeze({record:n.record||null,score:n.score||0,secs:n.secs||0,charKey:n.charKey||"",maho:n.maho===!0})};return a.rankUpload=o,je(o,!1)},showStoryUpload:nn,retryStoryUpload:De,open:Je,close:Ve,_ava:de,_nick:()=>B&&B.nickname||"",_warmNick:()=>{se(!1).catch(()=>null)}};window.ToyRank=cn,window.openRank=Je,window.closeRank=Ve,window.addEventListener("resize",()=>{l.open&&be()}),document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{E||(E=!0,_e())}):(E=!0,_e()),Pe().catch(()=>{})})(),(function(){"use strict";const J="282585016",Z="data:text/javascript,void 0",ae="xxjz.unlock.dailyReview",m={ryomen:{key:"ryomen",name:"两面宿傩",seal:"封",kicker:"隐 藏 角 色",lockedDesc:"诅咒之王，默认封印。<br>关注 UP 主后<b>永久解锁</b>，剧情模式与死灭洄游都能使用。",doneDesc:"诅咒之王已解封。<br>剧情模式与死灭洄游都能选择他出战。",goText:"前往关注 UP 主",verifyText:"我已关注 · 验证解锁",goHint:"已跳转 UP 主主页，点「关注」后回到这里点「验证解锁」。",goFail:"无法直接跳转：请在 B站 搜索 UID "+J+" 并关注。",navType:"space",navId:J,webUrl:"https://space.bilibili.com/"+J,tagText:"B站 UID "+J+" · 点此复制",copyText:J,lsKey:"xxjz.sukuna.unlock.v1",cloudKey:"sukuna_unlock",probe:Ue},geto:R("geto","夏油杰","咒灵操术使","BV1JU4H6PEWh"),naoya:R("naoya","禅院直哉","投射咒法使","BV1tDypzkEYF"),naoko:Object.assign(R("naoko","禅院直子 · 全都是杂口","禅院直哉的皮肤「全都是杂口」和 4 个直子表情","BV1muUmzHEE7"),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"皮肤和 4 个直子表情已解锁。<br>在禅院直哉的皮肤菜单中选择「全都是杂口」即可使用。",authorDesc:"UP 主本人无需给自己投币。<br>可直接使用禅院直子皮肤和 4 个直子表情。"}),miwa:R("miwa","三轮霞","新阴流剑士","BV1eKyLz8E5h"),todo:R("todo","东堂葵","不义游戏","BV1fY1JznE4D"),uraume:R("uraume","里梅","冰凝咒法","BV1Vh1VzbEZu"),yuki:R("yuki","九十九由基","星之怒","BV1u91kzKEBj"),choso:R("choso","胀相","赤血操术","BV1t7kWzTEGk"),miwaSwimsuit:Object.assign(R("miwaSwimsuit","泳装三轮霞 · 水色绮遇","三轮霞的泳装皮肤","BV1oBCEz3EfW"),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"皮肤已解锁。<br>在三轮霞的皮肤菜单中选择「水色绮遇」即可使用。",authorDesc:"UP 主本人无需给自己投币。<br>在皮肤菜单中选择「水色绮遇」即可使用。"}),miwaCatYukata:Object.assign(R("miwaCatYukata","三轮霞 · 夏祭猫影","联动皮肤「夏祭猫影」和 3 个猫猫表情","BV12qyAzSEmi"),{skin:!0,kicker:"联 动 解 锁",doneDesc:"夏祭猫影已解锁。<br>「猫猫惊喜」「猫猫失败」「猫猫得吃」可在表情管理中装备。",authorDesc:"UP 主本人无需给自己投币。<br>可直接使用联动皮肤和 3 个猫猫表情。"})};function R(e,r,i,f){return{key:e,name:r,seal:"封",kicker:"视 频 福 利",lockedDesc:i+"，默认封印。<br>给 UP 主这条视频<b>一键三连</b>（点赞 + 投币 + 收藏）后解锁，游戏会每日复核。",doneDesc:"术式解封。<br>剧情模式与死灭洄游都能选择"+r+"出战。",authorDesc:"UP 主本人，无需给自己投币。<br>"+r+"已直接解封，剧情与死灭洄游都能使用。",goText:"前往视频 · 一键三连",verifyText:"我已三连 · 验证解锁",goHint:"已打开视频，点赞 + 投币 + 收藏后回到这里点「验证解锁」。",goFail:"无法直接跳转：请在 B站 搜索 "+f+" 观看。",navType:"video",navId:f,webUrl:"https://www.bilibili.com/video/"+f,tagText:"视频 "+f+" · 点此复制",copyText:f,lsKey:"xxjz."+e+".unlock.v1",cloudKey:e+"_unlock",probe:()=>Qe(f,r)}}const N="BV1z92LzLEEY";/^BV[0-9A-Za-z]{10}$/.test(N)&&(m.gojoHy=Object.assign(R("gojoHy","五条悟 · 苍蓝所栖","五条悟的高专制服皮肤",N),{skin:!0,kicker:"皮 肤 解 锁",doneDesc:"已解锁「苍蓝所栖」，可在五条悟的皮肤菜单中装备。"}));const I=Object.keys(m);let F="idle",q=null;const j={};for(const e of I)j[e]=!1;let U="ryomen",V=!1,X=null,G=!1,le=null,ye=null,Ee=!1,b=null,S=!1,P=!1,$=!1,we=1200;const Y=1800;let A=null,Q=0,B=0;const E={hint:"",kind:"info",trio:null},M=e=>document.getElementById(e);function l(e){return String(e==null?"":e).replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r])}function ie(e,r,i){return new Promise((f,d)=>{let y=!1;const x=setTimeout(()=>{y||(y=!0,d(new Error(i+" 超时")))},r);Promise.resolve(e).then(z=>{y||(y=!0,clearTimeout(x),f(z))},z=>{y||(y=!0,clearTimeout(x),d(z))})})}function w(e){try{return localStorage.getItem(e)==="1"}catch(r){return!1}}function C(e,r){try{r?localStorage.setItem(e,"1"):localStorage.removeItem(e)}catch(i){}}function Ae(){return!!(window.toy&&typeof window.toy.getAuthorRelation=="function")}function ze(){return F==="offline"&&Ae()&&(q=null,F="idle"),q||(F="loading",q=new Promise(e=>{let r=!1;const i=x=>{r||(r=!0,F=x,e(x),x==="offline"&&W())},f=()=>{if(!Ae()){i("offline");return}ie(Promise.resolve().then(()=>!window.toy.isSupport||window.toy.isSupport("getAuthorRelation")),2500,"isSupport").then(x=>i(x===!1?"offline":"ready")).catch(()=>i("ready"))};if(Ae()){f();return}try{const x=location.protocol;if(x==="file:"||x==="blob:"||x==="about:"){i("offline");return}}catch(x){}const d=document.querySelector('script[src="'+Z+'"]'),y=d||document.createElement("script");d||(y.crossOrigin="anonymous",y.src=Z,y.async=!0,document.head.appendChild(y)),y.addEventListener("load",f),y.addEventListener("error",()=>i("offline")),setTimeout(()=>i("offline"),4500)}),q)}function de(e){if(e==="gojoHy"&&!m.gojoHy)return!1;const r=typeof e=="string"&&m[e]?e:"ryomen";return Ye()||!!j[r]||!m[r].skin&&!1}function Ye(){return S||$}const xe=!!(document.body&&document.body.dataset&&document.body.dataset.publication==="bilibili-toy")||/(^|\.)(bilibilitoy|bilibili)\.com$/i.test(location.hostname),ee=Object.create(null);let ve=!1,ue=!1,Pe=!1;function se(){const e=document.getElementById&&M("ecCharge");e&&(e.hidden=!ee.openChargePanel||!ee.getChargeUnlock||S||P,e.disabled=ue,e.onclick=Xe)}let Ie=null;function Ze(e,r){const i=e&&e.status,f=i==="ok"&&e.data?e.data.unlocked:void 0,d=typeof f=="boolean",y=$,x=P;if(d||i==="unauthorized"){const z=f===!0;(r===1200||z||i==="unauthorized")&&($=z),(r===Y||!z)&&(P=z),d&&(r===Y||!z)&&Ie!==z&&(Ie=z,window.dispatchEvent(new Event("xxjz-title-charge"))),(y!==$||x!==P)&&Le()}return{known:d,ok:f===!0,status:i}}function rn(){const e=window.toy;if(e&&(["openChargePanel","getChargeUnlock","navigate.space","navigate.video","getIdentityToken"].forEach(r=>{if(typeof e[r.split(".")[0]]!="function"){ee[r]=!1;return}if(typeof e.isSupport!="function"){ee[r]=r!=="openChargePanel"&&r!=="getIdentityToken";return}ie(Promise.resolve().then(()=>e.isSupport(r)),2500,r).then(i=>{ee[r]=!!i,(r==="getChargeUnlock"||r==="openChargePanel")&&se()}).catch(()=>{})}),!ve&&typeof e.onChargeUnlockChange=="function"))try{e.onChargeUnlockChange(r=>{const i=we,f=++Q,d=Ze(r,i);d.known&&(i===1200&&d.ok||i===Y&&!d.ok)&&Promise.resolve(A).then(()=>{f===Q&&oe(!0)})}),ve=!0}catch(r){}}function Xe(e){if(ue)return!0;if(S||P||!ee.openChargePanel||!ee.getChargeUnlock)return!1;const r=typeof e=="function"?e:f=>{typeof setEmoteBenefitStatus=="function"&&setEmoteBenefitStatus(f)};ue=!0,se();let i;try{i=window.toy.openChargePanel({minPrice:Y})}catch(f){i=Promise.reject(f)}return ie(i,15e3,"openChargePanel").then(()=>{Pe=!ve,r("包月权益以 B 站核验为准，返回后自动更新。")}).catch(()=>r("未能打开充电面板，请在 B 站 App 内重试。")).then(()=>{ue=!1,se()}),!0}function fe(){const e=Pe;Pe=!1,(e||!ve)&&oe(e)}function Le(){se(),W();try{H()}catch(e){}window.dispatchEvent(new Event("xxjz-author-preview-change"))}function oe(e){if(A)return A;const r=window.toy;if(!r||typeof r.getChargeUnlock!="function")return Promise.resolve({known:!1,status:"charge_api_missing"});if(!e&&Date.now()-B<15e3)return Promise.resolve({known:!1,status:"recent"});B=Date.now();const i=Q,f=async d=>{we=d;const y=await ie(r.getChargeUnlock({minPrice:d}),8e3,"getChargeUnlock");return i===Q?Ze(y,d):{known:!1,status:"superseded"}};return A=Promise.resolve().then(async()=>{const d=await f(1200);if(!d.ok)return d;let y;try{y=await f(Y)}catch(x){y={known:!1,status:"unavailable"}}return i===Q&&y.status!=="unauthorized"&&(y.room=d),y}).catch(()=>({known:!1,status:"unavailable"})).then(d=>(A=null,d)),A}function Ce(e){if(m[e].skin&&S){H();return}j[e]||(j[e]=!0,C(m[e].lsKey,!0),pe(e),W(),e==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),e==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change"))),H()}function W(){try{window.applyCharLock?window.applyCharLock():window.applySukunaLock&&window.applySukunaLock()}catch(e){}}const ce="xxjz.toy.unlock.pending.v1";let re={};try{const e=JSON.parse(localStorage.getItem(ce));if(e&&typeof e=="object")for(const r of I){const i=e[m[r].cloudKey];(i==="0"||i==="1")&&(re[m[r].cloudKey]=i)}}catch(e){}function Be(){try{localStorage.setItem(ce,JSON.stringify(re))}catch(e){}}function pe(e,r=!0){re[m[e].cloudKey]=r?"1":"0",Be(),window.ToyProfileSync&&window.ToyProfileSync.notify()}async function _(){return F!=="ready"?!1:Ee&&!(window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem())?!0:window.ToyProfileSync?window.ToyProfileSync.sync(!1):!1}window.ToyUnlockArchive={keys:I.map(e=>m[e].cloudKey),merge(e,r){const i=Object.assign({},re);for(const f of I){const d=m[f].cloudKey;if(d in i){e[d]!==i[d]&&(r[d]=i[d]);continue}e[m[f].cloudKey]==="1"&&!j[f]&&(j[f]=!0,C(m[f].lsKey,!0),f==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),f==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change")))}return W(),Ee=!0,()=>{for(const f of Object.keys(i))re[f]===i[f]&&delete re[f];Be()}}};function ke(){if(b)return b;if(!window.toy||typeof window.toy.getAuthorRelation!="function")return Promise.resolve(null);const e=ie(Promise.resolve().then(()=>window.toy.getAuthorRelation()),1e4,"getAuthorRelation").then(r=>{if(b===e){(!r||r.status!=="ok"||!r.data)&&(b=null);const i=!!(r&&r.status==="ok"&&r.data&&r.data.isAuthor===!0);S!==i&&(S=i,Le())}return r||null},r=>{throw b===e&&(b=null,S&&(S=!1,Le())),r});return b=e,e}async function he(){let e=null;try{e=await ke()}catch(r){e=null}return!!(e&&e.status==="ok"&&e.data&&e.data.isAuthor===!0)}async function Ue(){if(!window.toy||typeof window.toy.getAuthorRelation!="function")return{ok:!1,hint:`当前环境不支持关注状态查询。
请把 B站 App 更新到最新版本后再试。`};const e=await ke(),r=e&&e.data||null,i=e&&e.status||"";return r&&(r.isFollowing||r.isAuthor)?{ok:!0,author:r.isAuthor===!0,toast:r.isAuthor?"作者本人：宿傩已解锁":"关注成功 · 宿傩已解锁"}:i==="unauthorized"?{ok:!1,hint:`还没登录 B站账号。
请先在 App 内登录，再回来点「验证解锁」。`}:i==="unsupported"?{ok:!1,hint:`当前环境无法读取关注状态。
请用 B站 App 打开本游戏。`}:i==="ok"||r?{ok:!1,confirmedMissing:i==="ok"&&!!r&&r.isFollowing===!1&&r.isAuthor===!1,hint:`还没检测到关注。
关注后再点一次「验证解锁」就行。`}:{ok:!1,hint:"暂时读不到关注状态（"+(i||"未知")+"），稍后再试。"}}async function Qe(e,r){if(await he())return{ok:!0,author:!0,toast:"UP 主本人 · "+r+"已解锁",trio:{liked:!0,coined:!0,faved:!0}};if(!window.toy||typeof window.toy.getVideoUserActions!="function")return{ok:!1,hint:`当前环境不支持视频互动查询。
请把 B站 App 更新到最新版本后再试。`};const i=await ie(window.toy.getVideoUserActions({videos:[{bvid:e}]}),1e4,"getVideoUserActions"),f=i&&i.status||"",d=i&&Array.isArray(i.items)&&i.items[0]||null,y=d&&d.status||f;if(!d||y&&y!=="ok")return y==="unauthorized"?{ok:!1,hint:`还没登录 B站账号。
请先在 App 内登录，再回来点「验证解锁」。`}:y==="unsupported"?{ok:!1,hint:`当前环境读不到视频互动数据。
请用 B站 App 打开本游戏。`}:{ok:!1,hint:"暂时读不到这条视频的互动状态（"+(y||"未知")+"），稍后再试。"};const x={liked:!!d.liked,coined:Number(d.coinCount||0)>0||!!d.coined,faved:!!d.favorited};if(x.liked&&x.coined&&x.faved)return{ok:!0,toast:"三连达成 · "+r+"已解锁",trio:x};const z=[];x.liked||z.push("点赞"),x.coined||z.push("投币"),x.faved||z.push("收藏");const Te=d.liked===!1&&x.coined&&d.favorited===!0;return{ok:!1,trio:x,likeOnly:Te,confirmedMissing:(!f||f==="ok")&&(d.liked===!1||d.favorited===!1||(d.coinCount===0||d.coined===!1)&&!x.coined),hint:Te?`暂未读到点赞状态。
如果视频已显示点赞，请稍后回来重试验证。`:"还差 "+z.join(" + ")+`。
回到视频补齐后，再点一次「验证解锁」。`}}function We(e){if(X)return X;if(de(U))return Promise.resolve(!0);const r=U,i=m[r];return G=!0,e||(E.hint="正在核对……",E.kind="info",H()),X=(async()=>{if(await ze()!=="ready")return e||(E.hint=`当前不在 B站 App 内，无法核对。
请从 B站 App 打开本游戏后再试。`,E.kind="err",H()),!1;let d=null;try{d=await i.probe()}catch(y){return e||(E.hint="网络不太稳定，没能核对成功，稍后再试一次。",E.kind="err",H()),!1}return d&&d.ok?(Ce(r),e||(De(d.toast||i.name+" 已解锁"),setTimeout(be,900)),!0):(e?d&&d.trio&&(E.trio=d.trio):(E.hint=d&&d.hint||"还没达成条件，再来一次。",E.kind="err",E.trio=d&&d.trio||null),H(),!1)})().then(f=>(X=null,G=!1,H(),f),()=>(X=null,G=!1,H(),!1)),X}function qe(e,r){const i=m[e].lsKey+".likeMissingDay";try{const f=localStorage.getItem(i);return localStorage.setItem(i,r),!!f&&f!==r}catch(f){return!1}}function ge(e){try{localStorage.removeItem(m[e].lsKey+".likeMissingDay")}catch(r){}}async function en(){if(F!=="ready")return;const e=new Date,r=[e.getFullYear(),e.getMonth()+1,e.getDate()].join("-");if(ye!==r){try{if(localStorage.getItem(ae)===r)return}catch(i){}ye=r;try{localStorage.setItem(ae,r)}catch(i){}b=null;for(const i of I)if(!(m[i].skin&&!j[i]))try{const f=await m[i].probe();if(f.ok)ge(i),Ce(i);else if(f.confirmedMissing&&j[i]){const d=await ke();if(!d||d.status!=="ok"||!d.data||d.data.isAuthor!==!1||f.likeOnly&&!qe(i,r))continue;ge(i),j[i]=!1,C(m[i].lsKey,!1),pe(i,!1),i==="miwaCatYukata"&&window.dispatchEvent(new Event("xxjz-miwa-yukata-unlock-change")),i==="naoko"&&window.dispatchEvent(new Event("xxjz-naoko-unlock-change"))}}catch(f){}W(),H()}}function Re(e){try{if(window.toy&&typeof window.toy.navigate=="function"&&ee["navigate."+e.navType]!==!1)return Promise.resolve(window.toy.navigate({type:e.navType,id:e.navId})).then(()=>!0,()=>!1);if(!xe){const r=window.open(e.webUrl,"_blank");return r&&(r.opener=null),Promise.resolve(!!r)}}catch(r){}return Promise.resolve(!1)}function me(){const e=m[U];Re(e).then(r=>{!V||e!==m[U]||(E.hint=r?e.goHint:e.goFail,E.kind=r?"info":"err",H())})}function Ge(){const e=m[U],r=e.copyText,i=()=>De((e.navType==="video"?"BV 号已复制：":"UID 已复制：")+r);navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(r).then(i,f):f();function f(){const d=document.createElement("textarea");d.value=r,d.style.position="fixed",d.style.opacity="0",document.body.appendChild(d),d.select();try{document.execCommand("copy"),i()}catch(y){}document.body.removeChild(d)}}const nn=`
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
  `,Me=`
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
  `;function je(){if(M("unlockPanel"))return;const e=document.createElement("style");e.textContent=nn,document.head.appendChild(e);const r=M("wrap")||document.body,i=document.createElement("div");i.className="overlay",i.id="unlockPanel",i.innerHTML=Me,r.appendChild(i);const f=document.createElement("div");f.id="suToast",r.appendChild(f),M("suClose").addEventListener("click",be),i.addEventListener("click",d=>{d.target===i&&be()}),M("suGo").addEventListener("click",me),M("suTag").addEventListener("click",Ge),window.addEventListener("resize",()=>{V&&$e()})}function De(e,r){const i=M("suToast");i&&(i.textContent=e,i.classList.add("show"),clearTimeout(De._t),De._t=setTimeout(()=>i.classList.remove("show"),r||2400))}function $e(){const e=M("unlockPanel");if(!e||!e.clientWidth)return;const r=e.querySelector(".su-fit");if(!r)return;const i=Math.min(e.clientWidth,window.innerWidth||e.clientWidth),f=Math.min(e.clientHeight||window.innerHeight||540,window.innerHeight||540),d=Math.max(.38,Math.min(1.25,Math.min(i/900,f/480)));r.style.zoom=d.toFixed(4)}function tn(e,r){const i=M("suTrio");if(!i)return;const f=E.trio;if(e.navType!=="video"||r||!f){i.style.display="none";return}i.style.display="flex",i.innerHTML='<i class="'+(f.liked?"on":"")+'">点赞</i><i class="'+(f.coined?"on":"")+'">投币</i><i class="'+(f.faved?"on":"")+'">收藏</i>'}function H(){if(!V)return;const e=m[U],r=M("suCard"),i=M("suHint"),f=M("suKicker"),d=M("suName"),y=M("suDesc"),x=M("suGo"),z=M("suVerify"),Te=M("suTag"),O=de(U);r&&r.classList.toggle("done",O);const He=M("suUpdate");if(He&&(He.hidden=O),d&&(d.textContent=e.name),f&&(f.textContent=O?"已 解 锁":e.kicker),y&&(y.innerHTML=O?S&&e.authorDesc?e.authorDesc:e.doneDesc:e.lockedDesc),tn(e,O),x&&(x.textContent=e.goText,x.style.display=O?"none":""),z&&(z.textContent=O?"返 回":G?"正在核对……":e.verifyText,z.disabled=G,z.classList.toggle("gold",O),z.onclick=O?be:()=>We(!1)),Te&&(Te.textContent=e.tagText,Te.style.display=O?"none":""),i){let ne=E.hint,te=E.kind;const Oe=window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem();!O&&Oe&&(ne=Oe+"。尚未确认云端角色记录，不代表角色已丢失。",te="info"),O&&!ne&&(ne=S&&e.navType==="video"?"UP 主本人已识别，自动跳过投币校验。":e.skin?"已加入可选皮肤。":e.name+" 已加入可选角色。",te="ok"),!O&&!ne&&F==="offline"&&(ne="连接不到 B站 服务，请检查网络后重试。",te="info"),i.textContent=ne||"",i.className="su-hint"+(te==="err"?" err":te==="ok"?" ok":"")}}function _e(){const e=M("suPortrait");if(!(!e||!window.drawCharPortrait))try{window.drawCharPortrait(e,U)}catch(r){}}function K(e){if(window.ActivityHub&&ActivityHub.openItem(typeof e=="string"?e:"ryomen"))return;U=typeof e=="string"&&m[e]?e:"ryomen",je();const r=M("unlockPanel");r&&(V=!0,E.hint="",E.kind="info",E.trio=null,r.style.display="flex",$e(),H(),_e(),We(!0).then(()=>{de(U)||H()}))}function be(){const e=M("unlockPanel");e&&(e.style.display="none"),V=!1,E.hint="",E.kind="info",E.trio=null}window.ToyUnlock={async reconnectBenefits(){if(await ze()!=="ready")return!1;b=null;const[e,r]=await Promise.all([ke(),oe(!0)]);return W(),!!(e&&e.status==="ok"&&e.data&&r&&r.known)},youthAvailable(){return!!m.gojoHy},activityGo(e){return m[e]&&Re(m[e])},async activityVerify(e){const r=m[e];if(!r||G||X)return{hint:"正在核对，请稍后再试"};if(de(e))return{ok:!0};if(await ze()!=="ready")return{hint:"请从 B站 打开游戏并登录后验证"};const i=await r.probe();return i&&i.ok&&Ce(e),i||{hint:"未能核对，请稍后再试"}},activityList(){return I.map(e=>({key:e,name:m[e].name,skin:!!m[e].skin,condition:m[e].navType==="video"?"给指定视频点赞、投币并收藏":"关注作者",available:de(e)}))},isAuthorPreview(){return S},titleChargeState(){return S?!0:Ie},hasFullAccess:Ye,hasMonthlyCharge(){return P},async checkRoomCharge(){const e=await oe(!0);return e.room||e},openMonthlyPanel:Xe,refreshMonthlyCharge:oe,checkFollow(e){return e&&(b=null),Ue()},async checkEmoteBenefit(e){if(e==="charge")return oe(!0);const r=window.toy,i=e==="medal"?"getAuthorRelation":"";if(!r||!i||typeof r[i]!="function")return{known:!1,status:"unsupported"};try{const f=await ie(r.getAuthorRelation(),8e3,i),d=f&&f.status==="ok"&&f.data?f.data.hasFanMedal:void 0;return{known:typeof d=="boolean",ok:d===!0,status:f&&f.status}}catch(f){return{known:!1,status:"unavailable"}}},openAuthorProfile(){return Re(m.ryomen)},openNaokoVideo(){return Re(m.naoko)},identityCapability(){return{supported:ee.getIdentityToken===!0,bound:!1}},isUnlocked:de,isLocked(e){return!de(e)},keys:I.slice(),open:K,close:be,onEnterGame(){oe(!1),!le&&(le=ze().then(()=>_()).then(e=>e?en():void 0).catch(()=>{}).then(()=>{le=null}))}},window.openCharUnlock=K,window.openSukunaUnlock=()=>K("ryomen");for(const e of I)j[e]=w(m[e].lsKey);document.readyState==="loading"?document.addEventListener("DOMContentLoaded",()=>{je(),W()}):(je(),W()),xe&&document.querySelectorAll&&document.querySelectorAll("a.credit-link").forEach(e=>{e.removeAttribute("href"),e.removeAttribute("target"),e.setAttribute("role","link"),e.tabIndex=0,e.style.cursor="pointer",e.addEventListener("keydown",r=>{r.key==="Enter"&&(r.preventDefault(),e.click())}),e.addEventListener("click",r=>{r.preventDefault(),r.stopPropagation(),window.ToyUnlock.openAuthorProfile().then(i=>{!i&&typeof sysToast=="function"&&sysToast("请在 B 站搜索 UID "+J,3e3)})})}),window.XXJZToyStartup=ze().then(e=>(rn(),e!=="ready"?!1:(he(),oe(!1),window.dispatchEvent(new Event("xxjz-toy-ready")),_()))).then(e=>(W(),e)).catch(()=>!1),typeof window.addEventListener=="function"&&window.addEventListener("focus",fe),document.addEventListener("visibilitychange",()=>{document.hidden||fe()})})();

