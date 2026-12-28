
// 奖励表由表情配置工作台维护；只改标记块。
/* @@CHECKIN_REWARDS_START@@ */
const CHECKIN_REWARDS = [{"day":1,"type":"emote","id":37},{"day":2,"type":"emote","id":22},{"day":3,"type":"emote","id":27},{"day":4,"type":"emote","id":34},{"day":5,"type":"emote","id":35},{"day":6,"type":"emote","id":20},{"day":7,"type":"emote","id":25}];
/* @@CHECKIN_REWARDS_END@@ */
(function () {
  'use strict';
  if (typeof emoteById !== 'function' || typeof unlockEmote !== 'function' ||
      typeof makeEmoteImg !== 'function' || typeof EMOTE_BY_ID === 'undefined') return;
  const store = 'xxjz.checkin.emotes.v1';
  const skinStore = 'xxjz.checkin.skins.v1';
  const rewards = CHECKIN_REWARDS.slice().sort((a, b) => a.day - b.day);
  const skinKey = skin => skin.model;
  function ownedSkins() {
    try {
      const list = JSON.parse(localStorage.getItem(skinStore) || '[]');
      if (Array.isArray(list)) return new Set(list);
    } catch (e) {}
    return new Set();
  }
  function skinFor(r) {
    if (typeof CHARACTER_SKINS === 'undefined') return null;
    const list = CHARACTER_SKINS[r.char];
    return Array.isArray(list) ? list.find(s => s.id === r.id && !s.comingSoon) : null;
  }
  window.CheckinRewards = {
    repair:()=>grant(read()),
    ownsSkin: skin => !!skin.model && ownedSkins().has(skinKey(skin)),
    skinDay(skin) {
      const row = rewards.find(r => r.type === 'skin' && skinFor(r) === skin);
      return row ? row.day : 0;
    },
    emoteDay(id) {
      const row = rewards.find(r => r.type === 'emote' && r.id === id);
      return row ? row.day : 0;
    }
  };
  const by = id => document.getElementById(id);
  const title = by('titleScreen'), entry = by('titleActivityBtn'), panel = by('checkinPanel');
  const close = by('checkinClose'), claim = by('checkinClaim'), cards = by('checkinCards');
  const status = by('checkinStatus');
  let fallback = null;
  let lastDay = 0;
  let checking = false;
  function today() {
    const d = new Date();
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  }
  function read() {
    try {
      const p = JSON.parse(localStorage.getItem(store) || 'null');
      if (p && Number.isInteger(p.count) && p.count > 0 && p.count <= 7 && Number.isInteger(p.last) && p.last > 0) return p;
    } catch (e) {}
    return { count: 0, last: 0 };
  }
  function reward(day) {
    const row = rewards.find(r => r.day === day);
    if (!row) return null;
    if (row.type === 'skin') {
      const skin = skinFor(row);
      return skin && { type: 'skin', skin, name: skin.name };
    }
    const item = emoteById(row.id);
    return item && item.unlock && item.unlock.type === 'event' ? { type: 'emote', item, name: item.name } : null;
  }
  function grant(p) {
    const added = [];
    const owned = ownedSkins();
    let emotesAdded = false;
    for (let day = 1; day <= p.count; day++) {
      const pick = reward(day);
      if (!pick) continue;
      if (pick.type === 'emote') {
        if (unlockEmote(pick.item.id, { toast: false, cloud: false })) { added.push(pick.name); emotesAdded = true; }
      } else if (!owned.has(skinKey(pick.skin))) {
        const key = skinKey(pick.skin);
        owned.add(key);
        try { localStorage.setItem(skinStore, JSON.stringify(Array.from(owned))); added.push(pick.name); if (window.ToyProfileSync) window.ToyProfileSync.notify(); }
        catch (e) { owned.delete(key); }
      }
    }
    if (emotesAdded) {
      // 先走已有的云档合并，避免直接用本机所有权覆盖云端。
      if (typeof syncEmoteCloud === 'function') syncEmoteCloud(true);
    }
    return added;
  }
  function paint(p, scroll, message) {
    lastDay = today();
    const blocked = p.last >= lastDay;
    by('checkinCount').textContent = '累计进度　' + p.count + ' / 7 天';
    by('checkinFill').style.width = (p.count / 7 * 100) + '%';
    const x = cards.scrollLeft;
    cards.textContent = '';
    let target;
    for (let day = 1; day <= 7; day++) {
      const item = reward(day), done = day <= p.count;
      const next = !blocked && day === p.count + 1;
      const card = document.createElement('div');
      card.className = 'checkin-card' + (item ? ' reward' : '') + (done ? ' done' : '') + (next ? ' next' : '');
      const label = document.createElement('small'), name = document.createElement('strong'), state = document.createElement('small');
      label.textContent = '第 ' + day + ' 天';
      const mark = item && item.type === 'emote' ? makeEmoteImg(item.item.id) : document.createElement(item ? 'img' : 'span');
      if (item && item.type === 'skin') { mark.src = item.skin.art; mark.alt = ''; }
      mark.className = item ? 'ec-img' : 'checkin-mark';
      if (!item) mark.textContent = done ? '✓' : '·';
      name.textContent = item ? item.name : '签到记录';
      state.textContent = done ? (item ? '已领取' : '已签到') : next ? (item ? '今日可领取' : '今日可签到') : '待签到';
      card.appendChild(label); card.appendChild(mark); card.appendChild(name); card.appendChild(state);
      cards.appendChild(card);
      if (next || (blocked && day === p.count)) target = card;
    }
    cards.scrollLeft = scroll && target ? target.offsetLeft - (cards.clientWidth - target.offsetWidth) / 2 : x;
    claim.disabled = checking || p.count >= 7 || blocked;
    claim.textContent = p.count >= 7 ? '签到已完成' : blocked ? '今日已签到' : '今日签到';
    status.textContent = message || (p.count >= 7 ? '七日签到已完成' : p.last > lastDay ? '设备日期早于上次签到' : blocked ? '明天可以继续签到' : '表情在表情管理装备，皮肤在选人界面装备');
  }
  let overview=false;
  let featured='naoko',modelFrame=0;
  function stopModel(){if(modelFrame)cancelAnimationFrame(modelFrame);modelFrame=0;}
  function previewModel(hero,k){if(typeof RIG==='undefined'||!RIG.CHARS[k])return;const cv=document.createElement('canvas');cv.width=420;cv.height=500;cv.setAttribute('aria-hidden','true');hero.appendChild(cv);const ctx=cv.getContext('2d');let last=-100;function draw(t){if(t-last>=40){last=t;ctx.clearRect(0,0,420,500);ctx.save();ctx.translate(210,452);const s=5.7*(RIG.CHARS[k].gameScale||RIG_SCALE);ctx.scale(s,s);try{RIG.draw(ctx,k,null,RIG.idleOf(k==='naoko'?'naoya':'miwa',t*.001));}finally{ctx.restore();}}modelFrame=requestAnimationFrame(draw);}draw(performance.now());}
  function showList(){
    overview=true;panel.classList.add('overview');by('checkinTitle').textContent='活动总览';close.textContent='×';close.setAttribute('aria-label','关闭活动总览');
    const list=by('activityList'),p=read();list.textContent='';
    const sdk=window.ToyUnlock,rows=sdk&&sdk.activityList?sdk.activityList():[],skins=rows.filter(r=>r.skin),actors=rows.filter(r=>!r.skin);
    function node(tag,parent,text){const e=document.createElement(tag);if(text)e.textContent=text;parent.appendChild(e);return e;}
    const nav=node('nav',list),stage=node('section',list);stage.className='actStage';const labels={naoko:'禅院直子',miwaSwimsuit:'水色绮遇',miwaCatYukata:'夏祭猫影',sign:'七日签到',roles:'角色解锁'};
    const art={naoko:'naoko',miwaSwimsuit:'kasumi2',miwaCatYukata:'kasumi3'},tabs=skins.map(r=>r.key).concat('sign',actors.length?['roles']:[]);if(tabs.indexOf(featured)<0)featured=tabs[0];
    const buttons={};function select(k){featured=k;for(const id of tabs)buttons[id].setAttribute('aria-pressed',String(id===k));stage.textContent='';const role=k==='roles',sign=k==='sign',r=skins.find(x=>x.key===k);const hero=node('div',stage);hero.className='actArt';const pic=node('img',hero);pic.alt='';pic.src=sign?'fx/emote/e'+(rewards.find(x=>x.type==='emote')||{id:37}).id+'.png':'kard/'+(art[k]||'sukuna')+'.jpg';if(sign)hero.className+=' signArt';
      node('span',hero,'活动特辑　/　'+('0'+(tabs.indexOf(k)+1)).slice(-2));const body=node('article',stage);node('small',body,role?'术师名册':sign?'每日活动':k==='naoko'?'投射咒法　/　直哉专属皮肤':'三轮霞　/　专属皮肤');node('h3',body,labels[k]||r.name);
      stopModel();if(r)previewModel(hero,k);
      node('p',body,role?'选择角色，查看解锁条件。':sign?'每天签到一次，漏签不清零。':k==='naoko'?'「全都是杂口」 · 专属模型、战斗动作与特效。':k==='miwaCatYukata'?'夏祭浴衣，同步解锁三个猫猫表情。':'三轮霞的夏日泳装造型。');
      if(k==='naoko'||sign){const strip=node('div',body);strip.className='actRewards';const ids=k==='naoko'?[42,43,44,45]:rewards.filter(x=>x.type==='emote').slice(0,4).map(x=>x.id);ids.forEach(id=>{if(sign)strip.appendChild(makeEmoteImg(id));else{const img=node('img',strip);img.src='fx/emote/e'+id+'.png';img.alt=['全都是杂口','哼','笑死了','不甘心'][id-42];}});}
      if(role){const grid=node('div',body);grid.className='actRoles';actors.forEach(a=>{const b=node('button',grid,a.name+' ›');b.title=a.condition;b.onclick=()=>{dismiss();sdk.open(a.key);};});return;}
      node('p',body,sign?'累计 '+p.count+' / 7 天':r.condition+(r.available?' · 当前可使用':''));const actions=!sign?node('div',body):body;if(!sign)actions.className='actActions';if(k==='naoko'){const go=node('button',actions,'前往视频三连');go.className='actGo';go.onclick=async()=>{if(!await sdk.openNaokoVideo())go.textContent='搜索 BV1muUmzHEE7';};}const action=node('button',actions,sign?(p.count>=7?'查看签到记录':p.last>=today()?'查看今日奖励':'去签到'):k==='naoko'?'我已三连 · 验证':'查看解锁详情');action.className=k==='naoko'?'actVerify':'actGo';action.onclick=sign?openSign:()=>{dismiss();sdk.open(k);};}
    tabs.forEach(k=>{const b=node('button',nav,labels[k]||k);buttons[k]=b;b.onclick=()=>select(k);});select(featured);lastDay=today();
  }
  function open() {
    if(window.ActivityHub){window.ActivityHub.open();return;}
    if (panel.hasAttribute('open')) return;
    try { panel.showModal(); } catch (e) {
      fallback = { pointer: title.style.pointerEvents, aria: title.getAttribute('aria-hidden') };
      title.style.pointerEvents = 'none';
      title.setAttribute('aria-hidden', 'true');
      panel.classList.add('checkin-fallback');
      panel.setAttribute('open', '');
    }
    showList();close.focus();
  }
  function openSign(){
    stopModel();close.setAttribute('aria-label','返回活动总览');
    overview=false;panel.classList.remove('overview');by('checkinTitle').textContent='七日签到';close.textContent='返回总览';const p=read();grant(p);
    const cloud = window.ToyProfileSync;
    if (cloud && cloud.ready() && !checking) {
      checking = true;
      cloud.sync(false).then(ok => {
        checking = false;
        if (panel.hasAttribute('open')) paint(read(), true, ok ? '' : '暂时无法同步云档，可以继续本机签到');
      });
    }
    paint(p, true, checking ? '正在同步签到进度…' : '');
    (claim.disabled ? close : claim).focus();
  }
  function dismiss() {
    stopModel();
    if (!panel.hasAttribute('open')) return;
    if (fallback) {
      panel.removeAttribute('open');
      panel.classList.remove('checkin-fallback');
      title.style.pointerEvents = fallback.pointer;
      if (fallback.aria === null) title.removeAttribute('aria-hidden');
      else title.setAttribute('aria-hidden', fallback.aria);
      fallback = null;
    } else panel.close();
    entry.focus();
  }
  window.ActivityAttendance={read,today,reward,sign(){
    const p=read(),day=today();
    if(p.count>=7||p.last>=day)return false;
    const cloud=window.ToyProfileSync;
    const next=cloud?cloud.nextAttendance(p,day):{count:p.count+1,last:day};
    try{localStorage.setItem(store,JSON.stringify(next));}catch(e){return false;}
    grant(next);if(cloud)cloud.notify();return true;
  }};
  entry.addEventListener('click', open);
  function back(){if(overview)dismiss();else{showList();close.focus();}}
  close.addEventListener('click', back);
  panel.addEventListener('cancel', e => { e.preventDefault(); back(); });
  window.addEventListener('keydown', e => {
    if (!panel.hasAttribute('open')) return;
    e.stopImmediatePropagation();
    if (e.key === 'Escape') { e.preventDefault(); back(); }
  }, true);
  claim.addEventListener('click', () => {
    if (checking) return;
    const p = read(), day = today();
    if (p.count >= 7 || p.last >= day) { paint(p, true); return; }
    const cloud = window.ToyProfileSync;
    const next = cloud ? cloud.nextAttendance(p, day) : { count: p.count + 1, last: day };
    try { localStorage.setItem(store, JSON.stringify(next)); }
    catch (e) { paint(p, false, '签到未保存，请检查浏览器存储权限后重试'); return; }
    if (cloud) cloud.notify();
    const added = grant(next);
    paint(next, true, added.length ? '已解锁「' + added.join('、') + '」' : '签到成功，已累计 ' + next.count + ' 天');
    close.focus();
  });
  function refresh() { if (panel.hasAttribute('open')) {if(overview){lastDay=today();showList();}else paint(read(), true);} }
  window.addEventListener('focus', refresh);
  window.addEventListener('xxjz-toy-profile-applied', e => { if (e.detail.includes('progress')) { grant(read()); refresh(); } });
  window.addEventListener('storage', e => { if (e.key === store) { grant(read()); refresh(); } });
  setInterval(() => { if (lastDay !== today()) refresh(); }, 15000);
  grant(read());
  entry.hidden = false;
})();

