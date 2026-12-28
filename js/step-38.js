
// 商店成交后保存永久使用权；余额、任务和兑换仍只认活动服。
(function(){
'use strict';
const endpoint='https://yuzhouwudichaojipilizhoushuhuizhan.site/activity/v1';
const ids=window.activityShopIds,catalog=()=>ids.map(id=>EMOTE_BY_ID.get(id)).filter(x=>x&&!x.free&&x.unlock.type==='event'&&!CheckinRewards.emoteDay(x.id)&&!emoteSkinLinked(x.id)&&!emoteBenefitType(x.id));
let auth=null,view=null,expires=0,authorized=false,flight=null,serial=Promise.resolve(),start=null,reason='首次参与请登录 B站，点击连接活动云档';
const round={};
const shopKey='xxjz_shop_paid_v1';
const filterPaid=list=>ids.filter(id=>Array.isArray(list)&&list.includes(id));
let unlocked=[],confirmed=false;
try{unlocked=filterPaid(JSON.parse(localStorage.getItem(shopKey)))}catch(e){}
function remember(list){
 const next=filterPaid(list);
 if(next.join()===unlocked.join())return;
 unlocked=next;
 try{localStorage.setItem(shopKey,JSON.stringify(next))}catch(e){}
 window.dispatchEvent(new Event('xxjz-shop-emotes'));
}
// 单独存放，只把活动服已确认的购买名单写入账号云档，不从普通表情存档授予。
function mergeShop(cloud,payload){
 const raw=cloud[shopKey];
 let saved=null;
 if(raw!=null){saved=JSON.parse(raw);if(!Array.isArray(saved))throw Error('shop format')}
 // 云端可能落后于刚完成的兑换，不用旧副本覆盖本机已确认的永久表情。
 if(!confirmed){if(saved)remember(unlocked.concat(saved));return}
 if(unlocked.length||saved){const wire=JSON.stringify(unlocked);if(raw!==wire)payload[shopKey]=wire}
}
function signal(){window.dispatchEvent(new Event('activity-state'))}
function clear(message){view=null;auth=null;authorized=false;reason=message;signal()}
function timeout(p){return new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('timeout')),9000);Promise.resolve(p).then(x=>{clearTimeout(t);resolve(x)},e=>{clearTimeout(t);reject(e)})})}
function identity(){
 if(!window.toy||typeof toy.getIdentityToken!=='function')throw Error('unsupported');
 if(!flight)flight=timeout(toy.getIdentityToken()).then(x=>{flight=null;if(!x||!x.token)throw Error('login');auth={token:x.token,until:performance.now()+Math.min(500000,Math.max(0,Number(x.expiresAt)*1000-Date.now()-15000)||300000)};return auth},e=>{flight=null;throw e});
 return flight;
}
function fail(e){const k=e&&(e.type||e.message);clear(k==='unsupported'?'请在支持身份验证的 B站 Toy 内参与':k==='not_logged_in'||k==='login'?'请登录原 B站账号后重新连接':k==='user_denied'?'未授权，活动暂不可用':k==='expired'?'本局凭据无效或已跨日，请重新连接':k==='invalid'?'战斗数据未通过核对，请重新连接':'活动云档暂时连不上，离线可玩，本局不补记');return null}
function request(data){
 const send=async()=>{try{
  if(navigator.onLine===false)throw Error('offline');
  const a=auth&&performance.now()<auth.until?auth:await identity();
  const res=await timeout(fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body:JSON.stringify(data)}));
  if(!res.ok)throw Error(res.status===401?'login':res.status===409?'expired':res.status===400?'invalid':'network');
  const v=await timeout(res.json());if(!Array.isArray(v.quests)||!Array.isArray(v.paid)||!Array.isArray(v.stock)||!Array.isArray(v.progress)||!Number.isSafeInteger(v.balance)||!v.ttl)throw Error('format');
  view=v;expires=performance.now()+v.ttl;authorized=true;reason='';
  const changed=!confirmed||filterPaid(v.paid).join()!==unlocked.join();
  confirmed=true;remember(v.paid);
  if(changed&&window.ToyProfileSync)ToyProfileSync.notify();
  signal();return v;
 }catch(e){return fail(e)}};
 serial=serial.then(send,send);return serial;
}
let connecting=false;
async function connect(){if(connecting)return;connecting=true;reason='正在连接活动云档…';signal();try{
 if(navigator.onLine===false)throw Error('offline');
 if(!auth||performance.now()>=auth.until)await identity();await request({action:'view'});
 }catch(e){fail(e)}finally{connecting=false;signal()}}
function snapshot(){if(!view||navigator.onLine===false||performance.now()>=expires)throw Error('offline');const copy=JSON.parse(JSON.stringify(view));copy.stock=copy.stock.map(id=>catalog().find(x=>x.id===id)).filter(Boolean);return copy}
function begin(versus){Object.assign(round,{live:!window.sukunaStudioLocal,versus:!!versus,last:-1000,n:0,best:0,hits:0,early:0,burst:0,near:0,far:0,left:0,right:0,peak:0,chains:0});
 start=round.live&&authorized&&view&&performance.now()<expires&&view.progress.includes(0)&&navigator.onLine!==false&&!replayOn&&!train()&&(!versus||!HY_DUEL.train)?{day:view.day}:null;}
function hit(amount){if(!round.live||!start||amount<=0||replayOn||train()||state!=='play'||(round.versus&&BRAWL.phase!=='fight'))return;
  round.n=frame>=round.last&&frame-round.last<=90?round.n+1:1;round.last=frame;round.best=Math.max(round.best,round.n);
  round.hits++;if(round.n===4)round.chains++;round.peak=Math.max(round.peak,amount);
  if(battleSecs()<=20){round.early++;round.burst+=amount}
  const dx=(A.x-B.x)*(round.versus&&!netViewA()?-1:1);
  if(dx<0)round.left++;if(dx>0)round.right++;
  if(Math.abs(dx)<=100)round.near++;if(Math.abs(dx)>=150)round.far++;}
function end(win){if(!round.live||!start||replayOn||REW.on||train()||(NETG.on&&NETG.rb&&NETG.rb.active))return;
  round.live=false;if(round.versus?!brawl()||HY_DUEL.train:mode!=='story'||NETG.on)return;
  if(navigator.onLine===false)return;
  try{const story=!round.versus;
    const stats=Object.assign({},round,{story,win:story&&!!win,secs:battleSecs(),damage:!story&&!netViewA()?BATTLE.taken:BATTLE.dealt,
      hp:story?Math.max(0,Math.min(1,gojo.hp/Math.max(1,gojo.maxHp))):0,score:story&&win?battleScore(true).score:0,advanced:story&&diffKeyNow()!=='megumi'});
    if(!view||view.day!==start.day||performance.now()>=expires)return;
    const mask=window.activityDone(view.day,stats)&view.progress.reduce((m,v,i)=>v===0?m|(1<<i):m,0);
    if(mask)request({action:'complete',day:view.day,mask});
  }catch(err){console.warn('活动统计未提交')}
}
async function change(data){if(!view||view.day!==data.day||performance.now()>=expires){await connect();return false}const v=await request(data);if(!v)throw Error('offline');return v.changed}
// 备份复用身份，不触发任务统计，不替换活动视图。首次授权只在手动同步时请求。
function backupIdentity(manual){
 if(navigator.onLine===false||!window.toy||typeof toy.getIdentityToken!=='function')return null;
 if(auth&&performance.now()<auth.until)return Promise.resolve(true);
 if(!manual&&!authorized&&!flight){try{if(localStorage.getItem('xxjz.permanent.connected')!=='1')return null;}catch(e){return null;}}
 return identity().then(()=>true);
}
async function permanent(progress,session){
 if(!await session)throw Error('login');const a=auth;
 if(!a||performance.now()>=a.until||typeof state!=='undefined'&&state==='play')throw Error('defer');
 const r=await timeout(fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body:JSON.stringify({action:'permanent',progress})}));
 if(!r.ok)throw Error('backup');const v=(await timeout(r.json())).permanent;
 if(auth!==a||!v||v.version!==1||!Array.isArray(v.owned)||!Array.isArray(v.skins)||!v.clears||!v.attendance)throw Error('format');
 return v;
}
let titleAuthorized=false,titleLast='',titlePending=false,titleAgain=false,titleRetry=0;
function reportTitles(){
 if(!window.Dec24||!Dec24.titleMask||window.sukunaStudioLocal||navigator.onLine===false||typeof state!=='undefined'&&state==='play'||Date.now()<titleRetry)return;
 const mask=Dec24.titleMask(),special=window.ToyUnlock&&ToyUnlock.titleChargeState?ToyUnlock.titleChargeState():null;
 const body=JSON.stringify({action:'titles',mask,special});
 if(titlePending){titleAgain=true;return}
 if(body===titleLast||(!mask&&special===null&&!titleLast))return;
 const session=backupIdentity(titleAuthorized);if(!session)return;
 titlePending=true;
 session.then(async ok=>{
  if(!ok||!auth||typeof state!=='undefined'&&state==='play')return;
  const a=auth,r=await timeout(fetch(endpoint,{method:'POST',credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body}));
  if(!r.ok||!(await r.json()).recorded)throw Error('report');
  if(a===auth)titleLast=body;
 }).catch(()=>{titleRetry=Date.now()+60000}).then(()=>{titlePending=false;if(titleAgain){titleAgain=false;queueTitles()}});
}
let titleTimer;
function queueTitles(){clearTimeout(titleTimer);titleTimer=setTimeout(()=>{try{reportTitles()}catch(e){}},350)}
window.addEventListener('xxjz-title-authorized',()=>{titleAuthorized=true;queueTitles()});
['xxjz-title-charge','xxjz-author-preview-change','xxjz-title-sync','online'].forEach(k=>window.addEventListener(k,queueTitles));
window.addEventListener('activity-state',()=>{if(view)queueTitles()});
async function monthFilm(data){
 const headers={'Content-Type':'application/json'};
 if(data.action==='filmSave'){
  const a=auth&&performance.now()<auth.until?auth:await identity();
  headers.Authorization='Bearer '+a.token;
  // 身份授权成功后才尝试补取昵称。超时或不可用时仍正常上传。
  if(!data.nickname&&window.toy&&typeof toy.getUserProfile==='function'){
   try{const p=await Promise.race([toy.getUserProfile(),new Promise(resolve=>setTimeout(resolve,600))]);if(p&&typeof p.nickname==='string')data.nickname=p.nickname;}catch(e){}
  }
  if(typeof data.nickname==='string')data.nickname=Array.from(data.nickname).slice(0,64).join('');
  queueTitles();
 }
 const res=await timeout(fetch(endpoint.replace(/v1$/,'film'),{method:'POST',credentials:'omit',redirect:'error',headers,body:JSON.stringify(data)}));
 if(!res.ok)throw Error(res.status===404?'expired':'network');return timeout(res.json());
}
window.ActivityProgress={monthFilm,catalog,snapshot,connect,backupIdentity,permanent,shopKey,mergeShop,day:()=>view&&performance.now()<expires?view.day:null,
 status:()=>navigator.onLine===false?'当前离线，可正常游戏，任务不计入':reason||'已跨日，请刷新活动云档',
 owns:id=>unlocked.includes(id),claim:(index,day)=>change({action:'claim',index,day}),buy:(id,day)=>change({action:'buy',id,day}),begin,hit,end,round,invalidate(){round.live=false}};
window.addEventListener('offline',()=>{round.live=false;clear('当前离线，恢复网络后请重新连接')});
window.addEventListener('online',signal);
// 首次授权须由手势触发；这里只记录曾成功连接的偏好，不保存令牌、战绩或余额。
function reconnectKnown(){try{if(!view&&!connecting&&localStorage.getItem('xxjz.activity.connected')==='1'&&window.toy&&typeof toy.getIdentityToken==='function'&&navigator.onLine!==false&&(typeof state==='undefined'||state!=='play'))connect()}catch(e){}}
window.addEventListener('xxjz-toy-ready',reconnectKnown);
if(unlocked.length)window.dispatchEvent(new Event('xxjz-shop-emotes'));
reconnectKnown();
window.addEventListener('activity-state',()=>{if(view)try{localStorage.setItem('xxjz.activity.connected','1')}catch(e){}});
})();

