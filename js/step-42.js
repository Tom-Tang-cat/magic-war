
// 仅同步明确列出的游戏资料；不读取或写入账号、设备或平台权益信息。
(function () {
  'use strict';
  const checkin = 'xxjz.checkin.emotes.v1', skins = 'xxjz.checkin.skins.v1';
  const ending = 'xxjz.huaiyu.unbroken.v1', meta = 'xxjz.toy.profile.times.v1';
  const groups = { p1:'shinjukuKeys.v1', p2:'shinjukuKeys.p2.v1', touch:'shinjukuTouch.v1', slots:'shinjukuEmoteLoadout.v1', wear:'xxjz.skin.' };
  const prefix = 'xxjz_profile_';
  const keys = ['progress'].concat(Object.keys(groups)).map(k => prefix + k + '_v1');
  const cloudKey = k => prefix + k + '_v1';
  // 永久结局额外独立只写 1，避免旧客户端或另一台设备写回较旧的整块进度时把它覆盖。
  const endingCloud = cloudKey('unbroken');
  keys.push(endingCloud);
  const archiveKey=cloudKey('dec24');
  const partKey=id=>'xxjz_dc2_'+id;
  const compactKeys=Array.from({length:20},(_,i)=>'xxjz_dc3_'+i);
  // Each independently readable block has its own device dictionary; never share mutable indices across keys.
  function compactArchive(a,ids){
    const blocks=[];let rows=[],devices=[],at=a.at||0,wear=a.wear||0;
    const wire=()=>JSON.stringify([at,wear,devices,rows]);
    function flush(){blocks.push(wire());rows=[];devices=[];at=wear=0;}
    function add(id,r,ds){const before=devices.length,p=[id,a.reset[id]||0];
      if(r){p.push(r.score||0,r.time||0,r.hp||0,r.combo||0,+!!r.clean);for(const d of ds){let i=devices.indexOf(d);if(i<0){i=devices.length;devices.push(d);}p.push(i,r.n[d][0],r.n[d][1]);}}
      rows.push(p);if(wire().length<=1024)return;rows.pop();devices.length=before;
      if(rows.length){flush();add(id,r,ds);}else if(ds.length>1){const m=ds.length>>1;add(id,r,ds.slice(0,m));add(id,r,ds.slice(m));}else throw Error('archive row too large');
    }
    for(const id of ids){const r=a.rows[id];if(r||a.reset[id])add(id,r,r?Object.keys(r.n).sort():[]);}
    flush();if(blocks.length>compactKeys.length)throw Error('archive capacity');return blocks;
  }
  function unpackBlock(raw,ids){const p=parse(raw),num=v=>Number.isSafeInteger(v)&&v>=0;
    if(!Array.isArray(p)||p.length!==4||!num(p[0])||!num(p[1])||!Array.isArray(p[2])||!p[2].every(d=>typeof d==='string'&&/^[a-z0-9]{2,16}$/.test(d))||!Array.isArray(p[3]))throw Error('archive block');
    const a={v:1,at:p[0],wear:p[1],rows:{},reset:{}};
    for(const q of p[3]){if(!Array.isArray(q)||!ids.includes(q[0])||!q.slice(1).every(num)||(q.length!==2&&(q.length<7||(q.length-7)%3)))throw Error('archive row');const id=q[0];a.reset[id]=q[1];if(q.length===2)continue;
      const r=a.rows[id]||(a.rows[id]={n:{},score:q[2],time:q[3],hp:q[4],combo:q[5],clean:!!q[6]});for(let j=7;j<q.length;j+=3){if(q[j]>=p[2].length||q[j+2]>q[j+1])throw Error('archive counter');r.n[p[2][q[j]]]=[q[j+1],q[j+2]];}}
    return a;
  }
  let archiveStatus='等待读取', lastArchiveOpen=-Infinity;
  const successKey='xxjz.toy.archive.lastSuccess';
  let lastSuccess=Number(get(successKey))||0;
  const introLocal='xxjz.finale.abyss.completed.v1', introCloud=cloudKey('dec24_intro');
  let introSeen=false, archiveRead=false, retry=0;
  let unbrokenSeen = false;
  const pack = JSON.stringify;
  const profiles = ['default', 'custom', 'grid', 'arc'];
  const buttons = ['tb-blue','tb-red','tb-purple','tb-blink','tb-atk','tb-jump','tb-domain','tb-emote'];
  let active = null, timer = 0, lastRead = 0, dirty = true, revision = 0, applying = false;
  let blockedUntil = 0, backoff = 0;
  const cooldownKey='xxjz.toy.profile.cooldown.v1';
  const savedLimit=parse(get(cooldownKey));
  if(Array.isArray(savedLimit)&&Number.isFinite(savedLimit[0])&&savedLimit[0]>Date.now()&&savedLimit[0]-Date.now()<=130000){blockedUntil=savedLimit[0];backoff=Math.max(1,Math.min(4,savedLimit[1]|0));}
  function scheduleSync(delay) {
    clearTimeout(timer);
    timer = setTimeout(() => sync(false), Math.max(delay, blockedUntil - Date.now()));
  }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function parse(s) { try { return typeof s === 'string' ? JSON.parse(s) : null; } catch (e) { return null; } }
  function object(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function setLocal(k, v) { return get(k) !== v && put(k, v); }
  function date(v) { return Number.isInteger(v) && v >= 19000101 && v <= 99991231 && (v % 100) >= 1 && (v % 100) <= 31 && (Math.floor(v / 100) % 100) >= 1 && (Math.floor(v / 100) % 100) <= 12; }
  function attendance(p) {
    if (!object(p)) return { base:0, through:0, dates:[], count:0, last:0 };
    const legacy = !Array.isArray(p.dates);
    const count = legacy ? p.count : p.base, cut = legacy ? p.last : p.through;
    const base = Number.isInteger(count) && count > 0 && count <= 7 && date(cut) ? count : 0;
    const through = base ? cut : 0;
    const dates = legacy || base === 7 ? [] : Array.from(new Set(p.dates.filter(d => date(d) && d > through))).sort((a,b) => a-b).slice(-(7 - base));
    return { base, through, dates, count:base + dates.length, last:Math.max(through, dates[dates.length - 1] || 0) };
  }
  function mergeAttendance(a, b) {
    a = attendance(a); b = attendance(b);
    const joined = attendance({ base:Math.max(a.base,b.base), through:Math.max(a.through,b.through), dates:a.dates.concat(b.dates) });
    const max = Math.max(a.count,b.count);
    return joined.count >= max ? joined : attendance({count:max,last:Math.max(a.last,b.last)});
  }
  function skinLists() { return typeof CHARACTER_SKINS === 'undefined' ? {} : CHARACTER_SKINS; }
  function cleanSkins(list) {
    const known = Object.keys(skinLists()).reduce((all,k) => all.concat(skinLists()[k].filter(s => !s.comingSoon).map(s => s.model)), []);
    return Array.isArray(list) ? Array.from(new Set(list.filter(k => known.includes(k)))).sort() : [];
  }
  function wear(v) {
    const out = {};
    if (!object(v)) return out;
    for (const k of Object.keys(skinLists()).sort()) {
      if (v[k] === '' || skinLists()[k].some(s => s.id === v[k])) out[k] = v[k];
    }
    return out;
  }
  function tuple(v) {
    return object(v) ? [v.cx,v.cy,v.r].map(n => Number.isFinite(n) ? Math.round(n * 100) / 100 : null) : null;
  }
  function point(v) { return Array.isArray(v) ? {cx:v[0],cy:v[1],r:v[2]} : null; }
  function encodeTouch(v) {
    if (!object(v)) return null;
    const p = object(v.profiles) ? v.profiles : v.layout ? {default:v} : {};
    return [profiles.includes(v.preset) ? v.preset : 'default', v.movement === 'arrows' ? 1 : 0, v.presetRevision === 2 ? 2 : 0,
      ...profiles.map(k => object(p[k]) ? [tuple(p[k].joy), Number.isFinite(p[k].opacity) ? p[k].opacity : null, ...buttons.map(id => tuple(p[k].layout && p[k].layout[id]))] : null)];
  }
  function decodeTouch(v) {
    if (!Array.isArray(v) || v.length !== 7) return null;
    const out = {preset:v[0], movement:v[1] === 1 ? 'arrows' : 'stick', presetRevision:v[2], profiles:{}};
    profiles.forEach((k,i) => {
      const p = v[i+3];
      if (!Array.isArray(p)) return;
      const layout = {};
      buttons.forEach((id,j) => { const value = point(p[j+2]); if (value) layout[id] = value; });
      const row = {layout, joy:point(p[0]), opacity:p[1]};
      out.profiles[k] = row;
    });
    return out;
  }
  function pref(k, v) {
    if (k === 'touch') return encodeTouch(decodeTouch(v));
    if (k === 'wear') return object(v) ? wear(v) : null;
    if (k === 'slots') return Array.isArray(v) && v.length === 8 ? v.map(id => Number.isInteger(id) && id >= 0 && id <= 255 ? id : null) : null;
    if (!object(v) || typeof KEY_ACTIONS === 'undefined') return null;
    const out = {};
    for (const a of KEY_ACTIONS) {
      const key = v[a.id];
      if (typeof key === 'string' && (key === '' || bindableKey(key))) out[a.id] = key;
    }
    return Object.keys(out).length ? out : null;
  }
  function localPref(k) {
    if (k === 'wear') {
      const out = {};
      for (const c of Object.keys(skinLists())) { const value = get(groups.wear + c); if (value !== null) out[c] = value; }
      return Object.keys(out).length ? wear(out) : null;
    }
    const raw = parse(get(groups[k]));
    return k === 'touch' ? encodeTouch(raw) : pref(k, raw);
  }
  function applyPref(k, v) {
    if (k !== 'wear') return setLocal(groups[k], pack(k === 'touch' ? decodeTouch(v) : v));
    let changed = false;
    for (const c of Object.keys(v)) if (setLocal(groups.wear + c, v[c])) changed = true;
    return changed;
  }
  function times() { const p = parse(get(meta)); return object(p) ? p : {}; }
  function notify(k) {
    if (applying && k) return;
    if (k) {
      const stamps = times();
      stamps[k] = Math.max(Date.now(), (stamps[k] || 0) + 1);
      put(meta, pack(stamps));
    }
    dirty = true; revision++;
    if(!k&&lastMirror)backupStatus='奖励待备份';
    if(lastSuccess)archiveStatus='本机有更新 · 待同步';
    scheduleSync(5000);
  }
  function ready() { return window.toy && typeof window.toy.getCloudStorage === 'function' && typeof window.toy.setCloudStorage === 'function'; }
  function timed(fn) {
    let timeout;
    return Promise.race([Promise.resolve().then(fn), new Promise((_,reject) => { timeout = setTimeout(() => reject(new Error('cloud timeout')), 6000); })])
      .then(v => { clearTimeout(timeout); return v; }, e => { clearTimeout(timeout); throw e; });
  }
  let loginNeeded=false,readProblem='',backupStatus='',lastMirror='',mirroring=null,manualSession=null;
  function statusEvent(){if(typeof window.Event==='function'&&typeof window.dispatchEvent==='function')window.dispatchEvent(new window.Event('xxjz-archive-status'));}
  function permanentSnapshot(){
    const e=window.ToyEmoteArchive.snapshot();
    return {version:1,owned:e.owned,clears:e.clears,attendance:attendance(parse(get(checkin))),skins:cleanSkins(parse(get(skins))),unbroken:unbrokenSeen||get(ending)==='1'};
  }
  function mirror(manual){
    const api=window.ActivityProgress,emotes=window.ToyEmoteArchive;
    if(!api||!api.permanent||!emotes||!emotes.snapshot||!ready()||loginNeeded||typeof state!=='undefined'&&state==='play')return;
    if(mirroring)return mirroring;
    const data=permanentSnapshot(),wire=pack(data);
    if(!manual&&wire===lastMirror){backupStatus='奖励已备份';statusEvent();return;}
    const session=manualSession||api.backupIdentity(false);manualSession=null;
    if(!session){if(window.toy&&typeof window.toy.getIdentityToken==='function'){backupStatus='备份未连接';statusEvent();}return;}
    backupStatus='备份中';
    mirroring=api.permanent(data,session).then(v=>{
      const before=permanentSnapshot();
      emotes.merge({xxjz_emote_progress_v2:pack({owned:v.owned,clears:v.clears})},{});
      const joined=mergeAttendance(before.attendance,v.attendance),list=cleanSkins(before.skins.concat(v.skins));
      if(joined.count&&pack(joined)!==pack(before.attendance)&&!put(checkin,pack(joined)))throw Error('storage');
      if(list.length&&pack(list)!==pack(before.skins)&&!put(skins,pack(list)))throw Error('storage');
      if(v.unbroken===true){unbrokenSeen=true;setLocal(ending,'1');}
      if(pack(before)!==pack(permanentSnapshot())){
        window.dispatchEvent(new CustomEvent('xxjz-toy-profile-applied',{detail:['progress']}));notify();
      }
      lastMirror=wire;backupStatus=pack(before)===wire?'奖励已备份':'奖励待备份';
      window.dispatchEvent(new Event('xxjz-title-sync'));
      put('xxjz.permanent.connected','1');
    }).catch(()=>{backupStatus='备份待重试';}).then(()=>{mirroring=null;statusEvent();});
    return mirroring;
  }
  window.addEventListener('activity-state',()=>{if(lastRead&&window.ActivityProgress&&window.ActivityProgress.day()!==null)Promise.resolve().then(()=>mirror(false)).catch(()=>{});});
  const isLoginError=e=>!!e&&(e.type==='not_logged_in'||e.type==='not_login'||Number(e.code)===-101);
  function sync(pull, fresh) {
    if (active) return active;
    if (!ready()) return Promise.resolve(false);
    if(loginNeeded&&!fresh)return Promise.resolve(false);
    if (Date.now() < blockedUntil){scheduleSync(0);return Promise.resolve(false);}
    if (!dirty && !fresh && (!pull || Date.now() - lastRead < 30000)) return Promise.resolve(true);
    const sdk = window.toy;
    const withArchive=!!window.Dec24;
    let stage='读取云档';const modules=[window.ToyEmoteArchive,window.ToyUnlockArchive].filter(Boolean);
    const ids=withArchive?(window.Dec24.archiveIds||[]):[];
    const archiveNames=withArchive?['meta'].concat(ids).map(partKey).concat(compactKeys):[];
    // One explicit allow-list read, including all previous formats; no read-all and no follow-up scan.
    const names=withArchive?keys.concat(archiveKey,introCloud,archiveNames):keys.slice();modules.forEach(m=>names.push(...m.keys));
    const shop=window.ActivityProgress;
    if(shop&&shop.shopKey)names.push(shop.shopKey);
    active = timed(() => sdk.getCloudStorage(names)).then(async cloud => {
      if (!object(cloud)) throw Error('invalid cloud response'); // 拉取失败不能按空云档写入
      loginNeeded=false;readProblem='';
      lastRead = Date.now();
      const start = revision, changes = [], payload = {}, stamps = times();
      const issues=[];
      if(withArchive)try{
        stage='保存开场标记';
        introSeen=introSeen || get(introLocal)==='1' || cloud[introCloud]==='1';
        if(introSeen){setLocal(introLocal,'1');if(cloud[introCloud]!=='1')payload[introCloud]='1';}
        archiveRead=true;
        const remoteArchive=parse(cloud[archiveKey]);
        stage='校验旧档格式';
        if(!cloud[archiveKey] || (object(remoteArchive)&&remoteArchive.v===1)){
          const parts=cloud;
          stage='合并新旧战绩';
          const incoming={v:1,rows:{},reset:{},wear:0,at:0};
          for(const id of ['meta'].concat(ids)){const raw=parts[partKey(id)];if(raw==null)continue;const p=parse(raw);if(!Array.isArray(p)||p.length!==2)throw Error('archive format');if(id==='meta'){incoming.at=p[0];incoming.wear=p[1];}else{incoming.reset[id]=p[0];if(p[1])incoming.rows[id]=p[1];}}
          const blocks=compactKeys.filter(k=>parts[k]!=null).map(k=>unpackBlock(parts[k],ids));
          if(remoteArchive)window.Dec24.merge(remoteArchive);blocks.forEach(a=>window.Dec24.merge(a));
          const archive=window.Dec24.merge(incoming);
          if(archive){const values=compactArchive(archive,ids), changes={};values.forEach((v,i)=>{if(v!==parts[compactKeys[i]])changes[compactKeys[i]]=v;});
            Object.assign(payload,changes);
          }
          stage='合并其他资料';
        }else throw Error('archive format');
      }catch(e){issues.push('战绩');}
      const progressKey = cloudKey('progress');
      try{
      const raw = parse(cloud[progressKey]);
      if(cloud[progressKey]!=null&&(!object(raw)||raw.attendance!=null&&!object(raw.attendance)||raw.skins!=null&&!Array.isArray(raw.skins)))throw Error('progress');
      const remote = object(raw) ? raw : {};
      const saved = parse(get(checkin));
      const joined = mergeAttendance(saved, remote.attendance);
      const localSkins = parse(get(skins));
      const owned = cleanSkins((Array.isArray(localSkins) ? localSkins : []).concat(Array.isArray(remote.skins) ? remote.skins : []));
      const knewEnding = unbrokenSeen || get(ending) === '1';
      const unbroken = knewEnding || remote.unbroken === true || cloud[endingCloud] === '1';
      unbrokenSeen = unbroken;
      if (joined.count && pack(attendance(saved)) !== pack(joined) && setLocal(checkin, pack(joined))) changes.push('progress');
      if (owned.length && setLocal(skins, pack(owned))) changes.push('progress');
      if (unbroken) {
        const savedEnding = setLocal(ending, '1');
        if (!knewEnding || savedEnding) changes.push('progress');
      }
      const merged = {attendance:joined, skins:owned, unbroken};
      if(Array.isArray(remote.skins))merged.skins=Array.from(new Set(owned.concat(remote.skins.filter(k=>typeof k==='string')))).sort();
      if(remote.attendance&&remote.attendance.count>attendance(remote.attendance).count)throw Error('attendance');
      if ((joined.count || owned.length || unbroken) && pack(merged) !== cloud[progressKey]) payload[progressKey] = pack(merged);
      }catch(e){issues.push('签到');unbrokenSeen=unbrokenSeen||get(ending)==='1'||cloud[endingCloud]==='1';}

      const canApply = typeof canApplyToyProfile !== 'function' || canApplyToyProfile();
      let deferred = false;
      for (const k of Object.keys(groups)) try{
        const key = cloudKey(k), row = parse(cloud[key]);
        const lv = localPref(k), rv = object(row) ? pref(k,row.v) : null;
        const lt = Number.isSafeInteger(stamps[k]) && stamps[k] > 0 ? stamps[k] : 0;
        const rt = rv !== null && Number.isSafeInteger(row.t) && row.t > 0 ? row.t : 0;
        if (rt && (lv === null || rt >= lt)) {
          const v = k === 'wear' ? Object.assign({},lv,rv) : rv;
          if (!canApply && pack(v) !== pack(lv)) { deferred = true; continue; }
          if (pack(v) !== pack(lv) && applyPref(k,v)) changes.push(k);
          stamps[k] = rt;
          if (pack(v) !== pack(rv)) payload[key] = pack({t:rt,v});
        } else if (lv !== null) {
          const t = lt || Date.now();
          stamps[k] = t;
          const v = k === 'wear' ? wear(Object.assign({},rv,lv)) : lv;
          if (!canApply && pack(v) !== pack(lv)) { deferred = true; continue; }
          if (pack(v) !== pack(lv) && applyPref(k,v)) changes.push(k);
          const serialized = pack({t,v});
          if (serialized !== cloud[key]) payload[key] = serialized;
        }
      }catch(e){issues.push('设置');}
      put(meta, pack(stamps));
      if(window.CheckinRewards&&window.CheckinRewards.repair)try{window.CheckinRewards.repair();}catch(e){issues.push('签到');}
      if (changes.length) {
        applying = true;
        try { window.dispatchEvent(new CustomEvent('xxjz-toy-profile-applied', {detail:changes})); }
        finally { applying = false; }
      }
      if (unbrokenSeen && cloud[endingCloud] !== '1') payload[endingCloud]='1';
      stage='合并表情与角色解锁';const commits=[];
      if(shop&&shop.mergeShop)try{shop.mergeShop(cloud,payload)}catch(e){issues.push('商店表情')}
      for(const m of modules){
        const label=m===window.ToyEmoteArchive?'表情':'角色',part={};
        try{
          const commit=m.merge(cloud,part);
          for(const key of Object.keys(part)){
            if(cloud[key]!=null&&m===window.ToyEmoteArchive){
              const prior=parse(cloud[key]);
              if(key==='emote_owned_v1'?!Array.isArray(prior):!object(prior)){issues.push(label);continue;}
            }
            payload[key]=part[key];
          }
          if(commit)commits.push(commit);
        }catch(e){issues.push(label);}
      }
      for(const k of Object.keys(payload))if(encodeURIComponent(payload[k]).replace(/%[0-9A-F]{2}/g,'x').length>1024){delete payload[k];issues.push('超长记录');}
      stage='上传云档';
      if (Object.keys(payload).length) try{await timed(() => sdk.setCloudStorage(payload));}catch(e){
        // Local storage may also be unavailable. Salvage a newly earned ending on a rejected batch, never on throttle/timeout.
        if(payload[endingCloud]&&Object.keys(payload).length>1&&!isLoginError(e)&&Number(e&&e.code)!==307044&&!(e&&e.message==='cloud timeout'))await timed(()=>sdk.setCloudStorage({[endingCloud]:'1'}));
        throw e;
      }
      commits.forEach(fn=>{if(fn)fn();});
      if(withArchive&&!issues.includes('战绩'))window.dispatchEvent(new Event('xxjz-title-sync'));
      if(issues.length){archiveStatus=Array.from(new Set(issues)).join('、')+'待修复 · 其余已合并';deferred=true;}
      else if(start===revision&&!deferred){archiveStatus='云档已同步';lastSuccess=Date.now();put(successKey,String(lastSuccess));}else archiveStatus='部分资料待同步';
      backoff = retry = 0;
      if(blockedUntil){blockedUntil=0;put(cooldownKey,'[]');}
      if (start === revision) dirty = deferred;
      else scheduleSync(0);
      return !issues.length;
    }).catch(e => {
      dirty = true;
      const code=Number(e&&e.code),why=code===307044?'平台限流 307044':code?'错误码 '+code:e&&e.message==='cloud timeout'?'超时':'未完成';
      archiveStatus=stage+' · '+why;
      if(isLoginError(e)){loginNeeded=true;readProblem=archiveStatus='未登录 B站 · 请登录原账号，再点同步云档';clearTimeout(timer);return false;}
      loginNeeded=false;if(stage==='读取云档')readProblem=archiveStatus;
      if (Number(e && e.code) === 307044) {
        backoff = Math.min(backoff + 1, 4);
        blockedUntil = Date.now() + 15000 * Math.pow(2, backoff - 1) + Math.random() * 5000;
        put(cooldownKey,pack([blockedUntil,backoff]));
        // 只留一次自动补传；持续限流则保留本地改动，等下次进入或操作。
        if (backoff === 1) scheduleSync(1000);
        else clearTimeout(timer);
      }else if(retry<3){scheduleSync(2000*Math.pow(2,retry++));}
      return false;
    }).then(ok => {active=null;statusEvent();if(!readProblem&&!manualSession)Promise.resolve().then(()=>mirror(false)).catch(()=>{});return ok;});
    return active;
  }
  window.ToyProfileSync = {
    notify, sync, ready,
    backupStatus(){return backupStatus;},
    manualSync(){
      const api=window.ActivityProgress;
      if(api&&api.backupIdentity&&Date.now()>=blockedUntil){try{const p=api.backupIdentity(true);if(p)manualSession=p.catch(()=>null);}catch(e){backupStatus='备份未连接';}}
      return this.openArchive().then(async ok=>{try{if(manualSession&&!loginNeeded)await mirror(true);}catch(e){backupStatus='备份待重试';}finally{manualSession=null;}return ok;});
    },
    readProblem(){return readProblem;},
    archiveTime(){return lastSuccess;},
    archiveStatus(){return Date.now()<blockedUntil?'平台限流 307044 · '+Math.ceil((blockedUntil-Date.now())/1000)+' 秒后可重试':archiveStatus;},
    openArchive(){const now=Date.now(),fresh=loginNeeded||now-lastArchiveOpen>=15000;lastArchiveOpen=now;return sync(true,fresh);},
    archiveChanged(){dirty=true;revision++;sync(false);},
    introCompleted(){introSeen=true;this.archiveChanged();},
    hasIntro(){return introSeen || get(introLocal)==='1';},
    introRead(){return archiveRead;},
    hasUnbrokenEnding() { return unbrokenSeen; },
    recordUnbrokenEnding() {
      unbrokenSeen = true;
      setLocal(ending, '1');
      notify();
      // 结局是低频存档点，不必等普通设置的合并延时。
      sync(false);
    },
    nextAttendance(p, day) {
      const a = attendance(p);
      return a.count >= 7 || a.last >= day ? a : attendance({base:a.base,through:a.through,dates:a.dates.concat(day)});
    }
  };
  // 离线时也从本机已有的有效胜场恢复永久表情，不依赖 SDK 就绪。
  try{if(window.Dec24&&window.Dec24.winningIds&&window.Dec24.winningIds().length&&window.ToyEmoteArchive)window.ToyEmoteArchive.merge({},{});}catch(e){}
  window.addEventListener('xxjz-toy-ready', () => sync(true));
  window.addEventListener('pagehide', () => { if (dirty) sync(false); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && dirty) sync(false); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => sync(true));
  else sync(true);
})();

