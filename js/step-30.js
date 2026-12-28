
/* ============================================================
   联机同步校验（P0 · 确定性加固）
   ------------------------------------------------------------
   锁步联机只交换输入，两端各算一份战斗。只要有任何一处计算不一致，
   两边就会悄悄走向不同的结局 —— 这里负责尽早发现、并留下能复现的证据。

   ① 状态摘要 netSyncDigest()
      遍历一组「玩法根」（双方角色、乱斗状态、飞行道具、领域、随机数……），
      把每个叶子的「路径=值」喂进 FNV-1a，得到每个根一个 32 位摘要 + 总摘要。
      · 画面专用字段（姿态缓存 _rig、naoyaLastPose 等）跳过：它们由 render 写入，
        两台机器渲染次数不同，本来就不该一致。名单与 tools/dettest.js 共用同一份结论。
      · 对象按 key 排序后遍历；循环 / 共享引用记成「@首次出现的路径」。
   ② 输入日志 NETG.log
      每帧真正生效的双方输入压成两个整数记下来。种子 + 开局配置 + 输入日志
      = 能在任何一台机器上逐帧重演这一局（tools/dettest.html 可以导入重演）。
      以后的断线重连 / 观战 / 乱斗录像也用同一份数据。
   ③ 分歧报告
      双方每 SYNC_EVERY 帧交换一次摘要（含各个根的分摘要）。对不上时立刻能说出
      「是哪一块先不同」，并把完整报告存进 localStorage（xxjz.desync.last），
      供复制反馈 / 之后上传服务器。
   ============================================================ */
'use strict';

const SYNC_EVERY = 30;               // 0.5 秒一次
const SYNC_KEEP_FRAMES = 1200;       // 等不到对面摘要的旧条目，20 秒后丢弃
const SYNC_NODE_LIMIT = 30000;       // 单个根最多遍历的节点数（防御性上限）

/* 参与比对的玩法根。名字写成字符串、用 Function 取值：
   有的变量只在部分版本里存在，取不到就跳过，不会抛错。
   这份名单来自 dettest 对跑时「对局中确实会变化」的全局变量。 */
const SYNC_ROOT_NAMES = [
  'battleFrame', 'RNG_S', 'A', 'B', 'BRAWL', 'clash', 'court', 'pending',
  'projectiles', 'slashes', 'domains', 'BEAMS', 'BATTLE',
  'gtUnits', 'gtSeq', 'mgUnits', 'jogoFires', 'jogoMeteors', 'jogoVents', 'fugaFires',
  'kashiBlasts', 'kashiLinks', 'ryoGrabs',
  // ✗ 不要加 AC / miwaAB / miwaBuf：那是 AudioContext 与音效缓冲，取决于设备是否允许播放声音，与战斗无关
  'playerDomWas', 'tojiSpearT', 'mahoraga', 'slot', 'BW_LANE', '_bwLaneA',
  'YR', 'mahitoCharas', 'spaceWarns', 'yutaWave', 'rikaAnim', 'rikaAnimB',
];
// mgCut / mgCutIdx / mgOff：满象溃散的像素取样（来自 getImageData，因浏览器 / 显卡而异，纯视觉）
const SYNC_PRESENT_KEY = new Set(['_rig', 'naoyaLastPose', 'naoyaFrozenPose', 'uraumeFrozenPose', 'higuArm', 'miwaPoseExit',
  'mgCut', 'mgCutIdx', 'mgOff']);
const SYNC_PRESENT_PATH = /\.(miwaStance|miwaLateCut)\.pose$|\.(miwaCutFx|miwaLateCut)\.festival$|^\.st\.face$/;
const SYNC_EXTERNAL = ['Node', 'CanvasRenderingContext2D', 'HTMLMediaElement', 'AudioNode', 'BaseAudioContext',
  'AudioBuffer', 'ImageBitmap', 'OffscreenCanvas', 'Path2D', 'CanvasGradient', 'CanvasPattern', 'Promise', 'Event']
  .map(name => window[name]).filter(Boolean);

let syncRoots = null;
function netSyncRoots() {
  if (syncRoots) return syncRoots;
  syncRoots = [];
  for (const name of SYNC_ROOT_NAMES) {
    try {
      const get = new Function('return ' + name + ';');
      get();
      syncRoots.push([name, get]);
    } catch (e) { /* 这个版本里没有这个变量 */ }
  }
  return syncRoots;
}

function syncFnv(h, text) {
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h;
}
function syncHex(h) { return (h >>> 0).toString(16).padStart(8, '0'); }

/* 遍历一个根。emit(path, value) 收到每个叶子；返回值无意义。
   与 tools/dettest.js 的 walk 同一套规则 —— 改一边记得改另一边。 */
function netSyncWalk(root, emit) {
  const seen = new Map();
  let count = 0;
  (function go(v, path, depth) {
    if (++count > SYNC_NODE_LIMIT) { if (count === SYNC_NODE_LIMIT + 1) emit(path, '<truncated>'); return; }
    const t = typeof v;
    if (t === 'function') return;
    if (v === null || t !== 'object') {
      emit(path, t === 'number' ? (Object.is(v, -0) ? '-0' : String(v)) : t + ':' + String(v));
      return;
    }
    if (seen.has(v)) { emit(path, '@' + seen.get(v)); return; }
    seen.set(v, path);
    for (const type of SYNC_EXTERNAL) if (v instanceof type) { emit(path, '<ext>'); return; }
    if (depth > 9) { emit(path, '<deep>'); return; }
    if (ArrayBuffer.isView(v) || v instanceof ArrayBuffer) { emit(path, '<bin ' + v.byteLength + '>'); return; }
    if (v instanceof Map) {
      emit(path + '#size', String(v.size));
      for (const [k, x] of v) go(x, path + '{' + (typeof k === 'object' ? '?' : String(k)) + '}', depth + 1);
      return;
    }
    if (v instanceof Set) {
      emit(path + '#size', String(v.size));
      let i = 0;
      for (const x of v) go(x, path + '<' + (i++) + '>', depth + 1);
      return;
    }
    if (Array.isArray(v)) {
      emit(path + '#len', String(v.length));
      for (let i = 0; i < v.length; i++) go(v[i], path + '[' + i + ']', depth + 1);
      return;
    }
    for (const k of Object.keys(v).sort()) {
      if (SYNC_PRESENT_KEY.has(k) || SYNC_PRESENT_PATH.test(path + '.' + k)) continue;
      let x;
      try { x = v[k]; } catch (e) { x = '<throws>'; }
      go(x, path + '.' + k, depth + 1);
    }
  })(root, '', 0);
}

/* 当前战斗状态的摘要：{ value: 总摘要, roots: { 根名: 分摘要 } } */
function netSyncDigest() {
  const roots = {};
  let all = 0x811c9dc5;
  for (const [name, get] of netSyncRoots()) {
    let v;
    try { v = get(); } catch (e) { continue; }
    let h = 0x811c9dc5;
    netSyncWalk(v, (p, x) => { h = syncFnv(h, p); h = syncFnv(h, '=' + x + ';'); });
    roots[name] = syncHex(h);
    all = syncFnv(all, name + roots[name]);
  }
  return { value: syncHex(all), roots };
}

/* 调试用：某个根的全部叶子（路径 → 值），用来和对面 / 重演结果逐项比对 */
function netSyncLeaves(name) {
  const entry = netSyncRoots().find(r => r[0] === name);
  if (!entry) return null;
  const out = {};
  netSyncWalk(entry[1](), (p, x) => { out[p] = x; });
  return out;
}

// ---------- 确定性数学 ----------
/* 联机时每一帧的战斗推进都在 det-math.js 的确定性 Math 下执行：
   Math.sin / cos / atan2 / exp / pow / hypot … 在 iPhone、安卓、电脑上逐位相同。
   render 不包：画面差一位看不出来，而且原生实现更快。单机 / 回放完全不受影响。 */
(function sealNetUpdateMath() {
  const nativeUpdate = update;
  update = function () {
    if (!NETG.on) return nativeUpdate.apply(this, arguments);
    return withDetMath(() => nativeUpdate.apply(this, arguments));
  };
})();

// ---------- 输入日志 ----------
// 10 个动作各占一位，manualAim 占第 10 位。顺序 = ROOM_ACTIONS（friend-room.js），不可改动。
function netEncodeInput(input) {
  let bits = 0;
  if (!input) return 0;
  for (let i = 0; i < ROOM_ACTIONS.length; i++) if (input[ROOM_ACTIONS[i]]) bits |= 1 << i;
  if (input.manualAim) bits |= 1 << 10;
  return bits;
}
function netDecodeInput(bits) {
  const out = {};
  for (let i = 0; i < ROOM_ACTIONS.length; i++) if (bits & (1 << i)) out[ROOM_ACTIONS[i]] = true;
  out.manualAim = !!(bits & (1 << 10));
  return out;
}
/* 每帧 netApplyFrame 调一次：log[2f] = A 的输入，log[2f+1] = B 的输入（f 为局内帧号） */
function netLogInput(frame, a, b) {
  const log = NETG.log || (NETG.log = []);
  log[frame * 2] = netEncodeInput(a);
  log[frame * 2 + 1] = netEncodeInput(b);
}

// ---------- 比对与报告 ----------
function validSyncRemote(msg) {
  if (!Number.isInteger(msg.frame) || typeof msg.value !== 'string' || msg.value.length > 16) return null;
  const roots = {};
  if (msg.roots && typeof msg.roots === 'object') {
    let n = 0;
    for (const k of Object.keys(msg.roots)) {
      if (++n > 64) break;
      if (typeof msg.roots[k] === 'string' && msg.roots[k].length <= 16) roots[k] = msg.roots[k];
    }
  }
  return { value: msg.value, roots };
}
/* 本端 / 对面的摘要先到哪个都行，凑齐一对就比 */
function netSyncCompare(frame, sync, local) {
  const book = NETG.hash || (NETG.hash = {});
  const entry = book[frame] || (book[frame] = {});
  entry[local ? 'local' : 'remote'] = sync;
  for (const key of Object.keys(book)) if (+key < frame - SYNC_KEEP_FRAMES) delete book[key];
  if (!entry.local || !entry.remote) return;
  delete book[frame];
  NETG.syncChecks = (NETG.syncChecks || 0) + 1;      // 已完成的对账次数（诊断用：确认校验真的在跑）
  if (entry.local.value === entry.remote.value) return;
  NETG.desync = (NETG.desync || 0) + 1;
  if (NETG.desync > 1) return;                       // 只定位第一次分岔（之后的都是它的连锁反应）
  /* 平时双方只交换 4 字节的总摘要（省流量）；第一次对不上时，双方各把自己这一帧的
     分项摘要（约 40 个根）发给对面一次，凑齐了再算出是哪几个根分岔。 */
  netSendSyncRoots(frame, entry.local);
  if (Object.keys(entry.remote.roots).length) { netSyncLocate(frame, entry.local, entry.remote); return; }
  showFriendBattleNotice('双方战斗数据不同步，正在定位原因…');
  NETG.diffWait = { frame, local: entry.local, remote: entry.remote,
    timer: setTimeout(() => { const w = NETG.diffWait; if (w) netSyncLocate(w.frame, w.local, w.remote); }, 3000) };
}
/* 把本端某一帧的分项摘要发给对面（每局只发一次） */
function netSendSyncRoots(frame, local) {
  if (NETG.rootsSent) return;
  NETG.rootsSent = frame;
  netSend({ t: 'hash', match: ROOM.match, frame, value: local.value, roots: local.roots });
}
/* 收到对面带分项的摘要：正在等它就拿来定位，返回 true；否则交给普通比对 */
function netSyncRemoteRoots(frame, remote) {
  const w = NETG.diffWait;
  if (!w || w.frame !== frame) return false;
  netSyncLocate(frame, w.local, remote);
  return true;
}
function netSyncLocate(frame, local, remote) {
  if (NETG.diffWait) { clearTimeout(NETG.diffWait.timer); NETG.diffWait = null; }
  if (NETG.diffLocated) return;
  NETG.diffLocated = true;
  const differ = Object.keys(local.roots)
    .filter(k => remote.roots[k] !== undefined && remote.roots[k] !== local.roots[k]);
  netSaveDesyncReport(frame, local, remote, differ);
  const where = differ.length ? '（' + differ.slice(0, 3).join(' / ') + '）' : '';
  showFriendBattleNotice('双方战斗数据不同步' + where + '，请返回编成重试。诊断已保存。');
}
function netSaveDesyncReport(frame, local, remote, differ) {
  const cfg = NETG.matchConfig || {};
  const report = {
    v: 1, kind: 'xxjz-desync', at: new Date().toISOString(), ua: navigator.userAgent,
    side: NETG.mySide, frame, differ, local, remote,
    match: cfg, inputs: (NETG.log || []).slice(0, (frame + 1) * 2),
  };
  // 本端在分歧帧上的完整叶子（只存不一致的那几个根，体积可控）
  report.leaves = {};
  for (const name of differ.slice(0, 4)) report.leaves[name] = netSyncLeaves(name);
  report.leavesFrame = battleFrame;   // 注意：叶子是「发现分歧时」的状态，可能比 frame 晚几帧
  try { localStorage.setItem('xxjz.desync.last', JSON.stringify(report)); } catch (e) { /* 存不下就算了 */ }
  try { console.warn('[联机] 战斗数据分岔', report); } catch (e) {}
  window.NET_LAST_DESYNC = report;
  netUploadDesyncReport(report);
}
/* 顺手传给服务器（server/data/desync/日期/），开发者不用等玩家截图反馈就能复现。
   失败无所谓：本地 localStorage 里还有一份。 */
function netUploadDesyncReport(report) {
  if ((typeof netAvailable === 'function' ? !netAvailable() : location.protocol === 'file:') || !ROOM.code || !ROOM.token) return;
  try {
    fetch(typeof netUrl === 'function' ? netUrl('/lobby/desync') : '/lobby/desync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: ROOM.code, token: ROOM.token, report }),
    }).then(r => r.json()).then(r => {
      if (r && r.saved) report.uploaded = r.saved;
    }).catch(() => {});
  } catch (e) { /* 忽略 */ }
}

