
/* 白色死神 · 西蒙海耶 —— 单文件离线版新增第19人；九十九由基 / 乙骨忧太 / 虎杖悠仁 / 五条悟专属强化开关。 */
(function(){
'use strict';
if (typeof CHARS === 'undefined' || typeof SKILL === 'undefined' || typeof RIG === 'undefined') return;

var YUKI_BUFF_KEY = 'xxjz.yukiBuff.v1';
var yukiBuff = false;
try { var ybv = localStorage.getItem(YUKI_BUFF_KEY); if (ybv === '1') yukiBuff = true; } catch (e) {}
var YUKI_PASSIVE_OFF = CHARS.yuki.passive;
var YUKI_PASSIVE_ON = '被动「星之怒」：离敌人越近，伤害越高。被动「凰轮庇护」：每 3 秒自动获得一次庇护，抵消一次受击并短暂无敌。';
window.yukiBuffOn = function(){ return !!yukiBuff; };
window.yukiDamageMult = function(){ return yukiBuff ? 1.7 : 1; };
function simoApplyYukiRecharge(){
  try { YUKI_SHIELD_RECHARGE = yukiBuff ? 180 : 600; } catch (e) {}
  try { CHARS.yuki.passive = yukiBuff ? YUKI_PASSIVE_ON : YUKI_PASSIVE_OFF; } catch (e) {}
}
simoApplyYukiRecharge();

/* ---------- 乙骨忧太 · 专属强化开关（默认关闭） ---------- */
var YUTA_BUFF_KEY = 'xxjz.yutaBuff.v1';
var yutaBuff = false;
try { var ytb = localStorage.getItem(YUTA_BUFF_KEY); if (ytb === '1') yutaBuff = true; } catch (e) {}
window.yutaBuffOn = function(){ return !!yutaBuff; };
var YUTA_DESC_OFF = {
  e: CHARS.yuta.skills.e.desc, f: CHARS.yuta.skills.f.desc, r: CHARS.yuta.skills.r.desc,
  pe: PANEL.yuta.e, pf: PANEL.yuta.f, pr: PANEL.yuta.r
};
var YUTA_DESC_ON = {
  e: '【强化】袈裟斩：6 秒冷却，直接伤害提升到 150；命中后立刻刷新 Q 冷却并获得 1 个储存术式（每次施放只触发一次）；流血照旧。',
  f: '【强化】术式模仿：冷却减半（6 秒 → 3 秒）；所有术式前摇取消（雅各布天梯 / 咒言 / 宇守罗弹），按下 F 立刻释放。',
  r: '【强化】真赝相爱：纯爱大炮持续时间 +30%（5 秒 → 6.5 秒），其余效果照旧。',
  pe: '【强化】6 秒冷却，伤害提升到 150；命中后立刻刷新 Q 冷却并获得 1 个储存术式（每次袈裟斩只触发一次）；流血照旧。',
  pf: '【强化】冷却减半（6 秒 → 3 秒）；所有术式前摇取消（雅各布天梯 / 咒言 / 宇守罗弹），按下 F 立刻释放。',
  pr: '【强化】纯爱大炮持续时间增加 30%（5 秒 → 6.5 秒）。'
};
function simoApplyYutaBuff(){
  try { CHARS.yuta.skills.e.cd = yutaBuff ? 360 : 480; } catch (e) {}
  try { CHARS.yuta.skills.f.cd = yutaBuff ? 180 : 360; } catch (e) {}
  try { PURITY_DUR = yutaBuff ? 390 : 300; } catch (e) {}
  try {
    var d = yutaBuff ? YUTA_DESC_ON : YUTA_DESC_OFF;
    CHARS.yuta.skills.e.desc = d.e; CHARS.yuta.skills.f.desc = d.f; CHARS.yuta.skills.r.desc = d.r;
    PANEL.yuta.e = d.pe; PANEL.yuta.f = d.pf; PANEL.yuta.r = d.pr;
  } catch (e) {}
  try { if (typeof A !== 'undefined' && A && A.key === 'yuta') { A.cdMax.e = yutaBuff ? 360 : 480; A.cdMax.f = yutaBuff ? 180 : 360; } } catch (e) {}
  try { if (typeof B !== 'undefined' && B && B.key === 'yuta') { B.cdMax.e = yutaBuff ? 360 : 480; B.cdMax.f = yutaBuff ? 180 : 360; } } catch (e) {}
}
simoApplyYutaBuff();

/* ---------- 虎杖悠仁 · 专属强化开关（默认关闭） ---------- */
var YUJI_BUFF_KEY = 'xxjz.yujiBuff.v1';
var yujiBuff = false;
try { var yjb = localStorage.getItem(YUJI_BUFF_KEY); if (yjb === '1') yujiBuff = true; } catch (e) {}
window.yujiBuffOn = function(){ return !!yujiBuff; };
var YUJI_DESC_OFF = {
  passive: CHARS.yuji.passive, q: CHARS.yuji.skills.q.desc, e: CHARS.yuji.skills.e.desc,
  f: CHARS.yuji.skills.f.desc, r: CHARS.yuji.skills.r.desc, atk: CHARS.yuji.skills.atk.desc,
  pp: PANEL.yuji.passive, pq: PANEL.yuji.q, pe: PANEL.yuji.e, pf: PANEL.yuji.f, pr: PANEL.yuji.r, pa: PANEL.yuji.atk
};
var YUJI_DESC_ON = {
  passive: '【强化】被动「被黑色火花眷顾之人」：任何攻击都有 20% 概率触发黑闪，迸发黑色闪电并回复自身体力。黑闪基础伤害 ×2.5，黑闪概率越高越痛（满概率 ×3.5）；每触发一次黑闪，概率 +1%（上限 100%）',
  q: '【强化】向前暴起一记冲拳，把敌人击飞并眩晕 0.5 秒。使用后立即刷新并可释放二段冲拳：位移缩短一半，其余效果相同；二段后进入正常冷却。',
  e: '【强化】操纵血液，扇形射出 3 枚高速穿血（速度 17→24，偏转 ±0.16 弧度）；每枚伤害与贯穿照旧。',
  f: '【强化】在身前拉出一条横贯全场的裁剪线，前摇减半（约 0.6 秒 → 0.3 秒），伤害 +50%（240→360），并摧毁场上的敌方飞行物。',
  r: '【强化】把双方拽到场地两侧钉死 6 秒：细光圈收进粗判定圈里的一瞬间按瞬移键（手机点屏幕），每踩中一个圈就砸一发黑闪到对手身上、黑闪概率 +3%（共 6 个圈，节奏每局随机）',
  atk: '一次挥拳，打出两段冲击（每段 18，各自判定黑闪）；强化后黑闪基础倍率 2.5。',
  pp: '【强化】被动：黑闪基础伤害 ×2.5（随黑闪概率最高 ×3.5）；其余照旧。',
  pq: '【强化】向前暴起一记冲拳；使用后立即开启二段冲拳，位移缩短一半，其余不变；二段后恢复普通冷却。',
  pe: '【强化】扇形射出 3 枚高速穿血（速度 17→24，±0.16 弧度），每枚仍可贯穿。',
  pf: '【强化】裁剪线前摇 19 帧，伤害 240→360，并摧毁场上的敌方飞行物。',
  pr: '【强化】领域完美判定 +3% 黑闪概率（原本 +2%）。',
  pa: '一次挥拳，打出两段冲击；强化后黑闪基础倍率 2.5。'
};
function simoApplyYujiBuff(){
  try {
    var d = yujiBuff ? YUJI_DESC_ON : YUJI_DESC_OFF;
    CHARS.yuji.passive = d.passive; CHARS.yuji.skills.q.desc = d.q; CHARS.yuji.skills.e.desc = d.e; CHARS.yuji.skills.f.desc = d.f; CHARS.yuji.skills.r.desc = d.r; CHARS.yuji.skills.atk.desc = d.atk;
    PANEL.yuji.passive = d.pp; PANEL.yuji.q = d.pq; PANEL.yuji.e = d.pe; PANEL.yuji.f = d.pf; PANEL.yuji.r = d.pr; PANEL.yuji.atk = d.pa;
  } catch (e) {}
  try {
    if (typeof A !== 'undefined' && A && A.key === 'yuji') { A.yujiQArmed = false; A.yujiDash2 = false; }
    if (typeof B !== 'undefined' && B && B.key === 'yuji') { B.yujiQArmed = false; B.yujiDash2 = false; }
  } catch (e) {}
}
simoApplyYujiBuff();

/* ---------- 五条悟 · 专属强化开关（默认关闭） ---------- */
var GOJO_BUFF_KEY = 'xxjz.gojoBuff.v1';
var gojoBuff = false;
try { var gjb = localStorage.getItem(GOJO_BUFF_KEY); if (gjb === '1') gojoBuff = true; } catch (e) {}
window.gojoBuffOn = function(){ return !!gojoBuff; };
var GOJO_DESC_OFF = {
  passive: CHARS.gojo.passive, q: CHARS.gojo.skills.q.desc, e: CHARS.gojo.skills.e.desc,
  f: CHARS.gojo.skills.f.desc, r: CHARS.gojo.skills.r.desc,
  pq: PANEL.gojo.q, pe: PANEL.gojo.e, pf: PANEL.gojo.f, pr: PANEL.gojo.r, pa: PANEL.gojo.atk, pp: PANEL.gojo.passive
};
var GOJO_DESC_ON = {
  passive: '【强化】被动「无下限」：受伤时消耗咒力抵挡伤害，无法抵挡领域必中与魔虚罗适应攻击；无下限咒力充能速度翻倍。被动「反转术式」：持续自动回复体力。',
  q: '【强化】术式顺转·苍：引力提升 50%，吸引范围提升 50%（140→210），并能牵引范围内的敌方飞行物。',
  e: '【强化】术式反转·赫：伤害提升至 200，击退效果照旧。',
  f: '【强化】虚式·茈：伤害提升至 450。',
  r: '【强化】无量空处：领域持续时间提升 50%（8 秒 → 12 秒）。',
  pq: '【强化】引力提升 50%，吸引范围提升 50%（140→210），并能牵引范围内的敌方飞行物。',
  pe: '【强化】伤害提升至 200，击退效果照旧。',
  pf: '【强化】伤害提升至 450。',
  pr: '【强化】领域持续时间提升 50%（8 秒 → 12 秒）。',
  pa: PANEL.gojo.atk,
  pp: '【强化】无下限咒力充能速度翻倍；其余被动效果照旧。'
};
function simoApplyGojoBuff(){
  try {
    var d = gojoBuff ? GOJO_DESC_ON : GOJO_DESC_OFF;
    CHARS.gojo.passive = d.passive; CHARS.gojo.skills.q.desc = d.q; CHARS.gojo.skills.e.desc = d.e; CHARS.gojo.skills.f.desc = d.f; CHARS.gojo.skills.r.desc = d.r;
    PANEL.gojo.passive = d.pp; PANEL.gojo.q = d.pq; PANEL.gojo.e = d.pe; PANEL.gojo.f = d.pf; PANEL.gojo.r = d.pr; PANEL.gojo.atk = d.pa;
  } catch (e) {}
}
simoApplyGojoBuff();

var SIMO = window.Simo = { value: 1 };

function simoState(a) {
  if (!a) return null;
  if (!a._simo) a._simo = {
    hideT: 0, hidden: false, ambush: false, noHideUntil: 0,
    exposures: [], bullets: [], decoys: [], echoes: [], lastShot: null,
    qDir: 0, qLineY: 0,
    lastX: a.x, lastY: a.y, lastHp: a.hp,
    recoilUntil: 0, flashUntil: 0, stabUntil: 0, stormUntil: 0, fx: [],
    echoUntil: 0, echoQueue: []
  };
  return a._simo;
}
function simoFoes(a) {
  try {
    var arr = jogoFoesOf(a) || [];
    return arr.filter(function(f){ return f && f.hp > 0; });
  } catch (e) { return []; }
}
function simoRangeBonus(a, f) {
  return Math.abs(f.x - a.x) >= 120 ? .60 : 0;
}
function simoTone(a, b, d, wave, vol) {
  try { if (typeof audioTone === 'function') audioTone(a, b, d, wave || 'sine', vol || .05); } catch (e) {}
}
function simoDoFlash(color, alpha) { try { doFlash(color, alpha); } catch (e) {} }
function simoShake(v) { try { doShake(v); } catch (e) {} }
function simoBurst(x, y, n, color, spd, life) { try { burst(x, y, n, color, spd, life); } catch (e) {} }
function simoFloater(x, y, text, color, size) { try { floater(x, y, text, color, size); } catch (e) {} }
function simoAnnounce(main, sub, color, dur) { try { announce(main, sub, color, dur); } catch (e) {} }

function simoAddFx(a, kind, x, y, opt) {
  var st = simoState(a), o = opt || {};
  st.fx.push({ kind: kind, x: x, y: y, t: 0, life: o.life || 18, r0: o.r0 || 6, r1: o.r1 || 44,
    width: o.width || 2, color: o.color || '#dff4ff', dir: o.dir || 1, seed: o.seed || 0 });
  if (st.fx.length > 140) st.fx.splice(0, st.fx.length - 140);
}
function simoSnowflake(c, x, y, r, rot, alpha, color) {
  c.save(); c.translate(x, y); c.rotate(rot); c.globalAlpha *= alpha;
  c.strokeStyle = color || '#e7f7ff'; c.lineWidth = Math.max(1, r * .10); c.lineCap = 'round';
  for (var i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.stroke();
    c.beginPath(); c.moveTo(0, -r * .58); c.lineTo(-r * .23, -r * .78); c.moveTo(0, -r * .58); c.lineTo(r * .23, -r * .78); c.stroke();
    c.beginPath(); c.moveTo(0, -r * .30); c.lineTo(-r * .17, -r * .44); c.moveTo(0, -r * .30); c.lineTo(r * .17, -r * .44); c.stroke();
  }
  c.restore();
}

function simoUncloak(a) {
  var st = simoState(a);
  if (st.hidden) { st.hidden = false; st.ambush = true; }
  st.hideT = 0;
}
function simoStartShot(a) {
  var st = simoState(a);
  var amb = st.ambush;
  if (st.hidden) { st.hidden = false; amb = true; st.ambush = false; }
  st.ambush = false;
  st.hideT = 0;
  st.exposures.length = 0;
  st.flashUntil = frame + 4;
  return !!amb;
}
function simoStrike(a, f, base, type, ambush) {
  if (!f || f.hp <= 0) return 0;
  var st = simoState(a);
  var mult = 1 + simoRangeBonus(a, f);
  if (st.stormUntil > frame) mult *= 1.5;
  if (ambush) mult *= 2;
  var amount = Math.max(1, Math.round(base * mult));
  var ok = false;
  try { ok = !!miwaCut(a, f, amount, type || 'simo'); } catch (e) { return 0; }
  if (ok) {
    var hy = f.y - (f.h || 60) * .55;
    simoBurst(f.x, hy, Math.min(28, 10 + amount * .08), '#e8f5ff', 3.8, 20);
    simoBurst(f.x, hy, 5, '#a8d9fa', 2.7, 26);
    simoAddFx(a, 'ring', f.x, hy, { r0: 6, r1: 34 + Math.min(45, amount * .22), life: 16, width: 2.6, color: '#e6f8ff' });
    simoAddFx(a, 'star', f.x, hy, { r0: 10, r1: 30 + Math.min(30, amount * .12), life: 14, color: '#f2fbff', seed: amount });
  }
  return ok ? amount : 0;
}
function simoSpawn(a, o) {
  var st = simoState(a);
  var dir = o.dir || a.facing || 1;
  var speed = o.speed || 28;
  var x = o.x === undefined ? a.x + dir * 30 : o.x;
  var range = o.range || 560;
  var life = o.life === undefined ? Math.ceil(range / speed) : o.life;
  st.bullets.push({
    x: x, y: o.y === undefined ? a.y - a.h * .62 : o.y,
    vx: dir * speed, dir: dir, speed: speed, life: life,
    base: o.base, kind: o.kind || 'j', ambush: !!o.ambush,
    maxHits: o.maxHits === undefined ? 1 : o.maxHits, hit: [],
    echo: !!o.echo, hits: 0
  });
  if (!o.echo && (o.kind === 'j' || o.kind === 'q') && st.echoUntil > frame) {
    var made = st.bullets[st.bullets.length - 1];
    st.echoQueue = st.echoQueue || [];
    st.echoQueue.push({ at: frame + 24, x: made.x, y: made.y, dir: dir, speed: speed, life: life,
      base: Math.max(1, Math.round((o.base || 0) * .8)), kind: o.kind, ambush: !!o.ambush,
      maxHits: o.maxHits === undefined ? 1 : o.maxHits });
  }
}
function simoRemember(a, kind, base, dir, y, startX, range, speed) {
  var st = simoState(a);
  var ex = startX + dir * range;
  var endX = dir > 0 ? Math.min(ex, W - 18) : Math.max(ex, 18);
  st.lastShot = { kind: kind, base: base, dir: dir, y: y, startX: startX,
    endX: endX, speed: speed, range: Math.abs(endX - startX), at: frame };
}

function simoDomainFor(actor) {
  try { return domains.find(function(d){ return d.type === 'simo' && d.owner === actor && !d.collapsing; }) || null; }
  catch (e) { return null; }
}
window.simoDomainFor = simoDomainFor;
function simoDomainTarget(actor) {
  var f = null;
  try { f = foeOfF(actor); } catch (e) {}
  if (f && f.hp > 0) return f;
  var fs = simoFoes(actor);
  return fs.length ? fs[0] : null;
}
function simoScopePos(dom) {
  var t = (dom && dom.t) || 0;
  var out = { x: W / 2, y: H / 2, zone: 'center', target: null };
  var f = simoDomainTarget(dom.owner);
  out.target = f;
  if (!f) return out;
  var h = f.h || 66;
  var by = f.y - h * .5, hy = f.y - h * .84;
  if (t >= 90) {
    var ph = (t - 90) % 90;
    if (ph < 6) { var k = ph / 6; k = k * k * (3 - 2 * k); out.x = W / 2 + (f.x - W / 2) * k; out.y = H / 2 + (by - H / 2) * k; out.zone = 'sweepBody'; }
    else if (ph < 22) { out.x = f.x; out.y = by; out.zone = 'body'; }
    else if (ph < 28) { var k2 = (ph - 22) / 6; k2 = k2 * k2 * (3 - 2 * k2); out.x = f.x; out.y = by + (hy - by) * k2; out.zone = 'sweepHead'; }
    else if (ph < 38) { out.x = f.x; out.y = hy; out.zone = 'head'; } // 10f（约 0.17s），比旧 14f 缩短约 30%
    else if (ph < 44) { var k3 = (ph - 38) / 6; k3 = k3 * k3 * (3 - 2 * k3); out.x = f.x + (W / 2 - f.x) * k3; out.y = hy + (H / 2 - hy) * k3; out.zone = 'return'; }
  }
  return out;
}
window.simoScopeInfo = function(ownerOrDom) {
  var dom = ownerOrDom && ownerOrDom.type === 'simo' ? ownerOrDom : simoDomainFor(ownerOrDom || (typeof gojo !== 'undefined' ? gojo : null));
  if (!dom) return null;
  var s = simoScopePos(dom);
  return { t: dom.t, dur: dom.dur, x: s.x, y: s.y, zone: s.zone,
    targetX: s.target ? s.target.x : null, targetY: s.target ? s.target.y : null,
    targetKey: s.target ? s.target.key : null };
};
function simoSnipe(a) {
  var st = simoState(a), d = simoDomainFor(a);
  if (!d) return;
  var sc = simoScopePos(d), f = sc.target;
  setCd('atk', 24);
  var amb = simoStartShot(a);
  st.recoilUntil = frame + 10;
  var dir = a.facing || 1, sx = a.x + dir * 30, sy = a.y - a.h * .62;
  simoTone(880, 190, .1, 'sawtooth', .055);
  simoShake(1.8);
  simoBurst(sx, sy, 7, '#effaff', 2.8, 12);
  simoAddFx(a, 'ring', sx, sy, { r0: 3, r1: 24, life: 10, width: 2, color: '#e8f8ff' });
  if (!f) { simoFloater(a.x, a.y - a.h - 24, '空 枪', '#c6d9e7', 15); return; }
  var head = sc.zone === 'head', body = sc.zone === 'body';
  var ty = head ? f.y - (f.h || 66) * .84 : f.y - (f.h || 66) * .5;
  var dmg = (head ? 240 : 120) * (amb ? 2 : 1);
  if (head || body) {
    var ok = false;
    try { ok = !!miwaCut(a, f, dmg, 'simo_snipe_' + (head ? 'head' : 'body')); } catch (e) {}
    if (ok) {
      simoFloater(f.x, f.y - f.h - 24, head ? '头 部 · ' + dmg : '命 中 · ' + dmg, head ? '#ffd980' : '#e8f8ff', head ? 22 : 19);
      simoBurst(f.x, ty, head ? 44 : 30, head ? '#fff1c1' : '#e8f5ff', head ? 6.2 : 4.8, 30);
      simoBurst(f.x, ty, 14, head ? '#ffd27a' : '#a8d9fa', 3.4, 36);
      simoAddFx(a, 'ring', f.x, ty, { r0: 6, r1: head ? 96 : 72, life: 18, width: 3.2, color: head ? '#ffe8aa' : '#e6f8ff' });
      simoAddFx(a, 'star', f.x, ty, { r0: 12, r1: head ? 64 : 46, life: 16, color: '#ffffff', seed: dmg });
      simoDoFlash(head ? '#fff0bd' : '#def2ff', head ? .30 : .16);
      simoShake(head ? 7 : 4.5);
    } else simoFloater(f.x, f.y - f.h - 24, '被 挡 下', '#9bb6c9', 16);
  } else {
    simoFloater(a.x + dir * 22, a.y - a.h - 24, '空 枪 · 未 对 准', '#9fc1d8', 15);
    simoDoFlash('#d1e8f5', .07);
    simoAddFx(a, 'star', W / 2, H / 2, { r0: 5, r1: 20, life: 10, color: '#bcdff3' });
  }
  try {
    st.fx.push({ kind: 'snipe', x: sx, y: sy, x2: f.x, y2: ty, t: 0, life: 13, width: 4.2,
      color: head ? '#ffe8ad' : '#e7f8ff', seed: dmg || 0 });
    if (st.fx.length > 140) st.fx.splice(0, st.fx.length - 140);
  } catch (e) {}
}

window.simoJ = function(){
  var a = gojo, st = simoState(a);
  if (simoDomainFor(a)) { simoSnipe(a); return; }
  setCd('atk', 24);
  var near = null, nd = 1e9;
  var fs = simoFoes(a);
  for (var i = 0; i < fs.length; i++) {
    var f = fs[i];
    var dx = Math.abs(f.x - a.x);
    var dy = Math.abs((f.y - (f.h || 66) / 2) - (a.y - a.h / 2));
    if (dx <= 85 && dy <= 86 && dx < nd) { near = f; nd = dx; }
  }
  if (near) {
    simoUncloak(a);
    simoAnnounce('刺 刀', '「——别靠太近。」', '#d8e8f3', 46);
    st.stabUntil = frame + 13;
    simoStrike(a, near, 50, 'simo_bayonet', false);
    try { applyBasicKnockback(near, a.facing || 1); } catch (e) {}
    simoShake(2.5); simoTone(310, 180, .09, 'triangle', .055);
    simoBurst(a.x + (a.facing || 1) * 34, a.y - a.h * .53, 8, '#eef8ff', 2.8, 12);
    simoAddFx(a, 'ring', a.x + (a.facing || 1) * 32, a.y - a.h * .53, { r0: 10, r1: 64, life: 14, width: 2.4, color: '#f0faff' });
    return;
  }
  simoAnnounce('莫 辛 - 纳 甘', '「—— 一枪。」', '#d8e8f3', 46);
  var amb = simoStartShot(a);
  var dir = a.facing || 1;
  var y = a.y - a.h * .62;
  var sx = a.x + dir * 30;
  simoRemember(a, 'j', 27, dir, y, sx, 700, 36);
  simoSpawn(a, { x: sx, y: y, dir: dir, speed: 36, range: 700, base: 27, kind: 'j', ambush: amb, maxHits: 3 });
  st.recoilUntil = frame + 10;
  simoTone(760, 210, .08, 'triangle', .06);
  simoShake(1.2);
  simoAddFx(a, 'ring', sx, y, { r0: 3, r1: 24, life: 10, width: 2, color: '#e8f8ff' });
  simoBurst(sx, y, 5, '#eaf8ff', 2.4, 10);
};

window.simoQ = function(){
  var a = gojo, st = simoState(a);
  setCd('q', 240);
  st.qDir = a.facing || 1;
  st.qLineY = a.y - a.h * .62;
  simoUncloak(a);
  startCharge('q', 27, '屏 息', '「—— 屏住呼吸。」　0.45 秒后贯穿一整条白线', '#d8e8f3');
  simoTone(420, 690, .2, 'sine', .04);
};
window.simoQRelease = function(){
  var a = gojo, st = simoState(a);
  var dir = st.qDir || a.facing || 1;
  var y = st.qLineY || (a.y - a.h * .62);
  var amb = simoStartShot(a);
  var sx = a.x + dir * 30;
  simoRemember(a, 'q', 160, dir, y, sx, 120 * 52, 52);
  simoSpawn(a, { x: sx, y: y, dir: dir, speed: 52, range: 120 * 52, base: 160, kind: 'q', ambush: amb, maxHits: 9999 });
  st.qDir = 0;
  st.recoilUntil = frame + 13;
  simoTone(240, 1050, .22, 'sawtooth', .05);
  simoShake(8.5);
  simoBurst(sx, y, 36, '#e8f6ff', 6.4, 34);
  simoAddFx(a, 'ring', sx, y, { r0: 12, r1: 142, life: 24, width: 5, color: '#e8f9ff' });
  simoAddFx(a, 'ring', sx, y, { r0: 4, r1: 84, life: 16, width: 2, color: '#9ed7fa' });
  simoAddFx(a, 'star', sx, y, { r0: 16, r1: 88, life: 18, color: '#ffffff' });
  simoDoFlash('#def3ff', .22);
};

window.simoE = function(){
  var a = gojo, st = simoState(a);
  setCd('e', 300);
  simoUncloak(a);
  a.blinkInvuln = Math.max(a.blinkInvuln || 0, 24);
  a.dodgeInvuln = Math.max(a.dodgeInvuln || 0, 24);
  simoAnnounce('雪 地 诱 饵', '「——雪地里，留下另一个我。」', '#d8e8f3', 54);
  var dir = a.facing || 1;
  var d = { x: a.x, y: a.y, facing: dir, expire: frame + 240, actor: a, dead: false, blocks: 3 };
  st.decoys.push(d);
  var nx = a.x - dir * 220;
  try { a.x = battleX(a, nx); } catch (e) { a.x = nx; }
  a.vx = 0;
  simoBurst(d.x, d.y - 26, 28, '#e6f4ff', 4.1, 30);
  simoBurst(a.x, a.y - 26, 12, '#cfe7fa', 2.2, 18);
  simoAddFx(a, 'ring', d.x, d.y - 28, { r0: 12, r1: 100, life: 20, width: 2.4, color: '#dff3ff' });
  simoAddFx(a, 'star', d.x, d.y - 44, { r0: 8, r1: 46, life: 16, color: '#f1faff' });
  simoFloater(d.x, d.y - 78, '雪地诱饵', '#deedff', 13);
  simoTone(520, 330, .15, 'sine', .04);
};

function simoBreakDecoy(a, d) {
  if (!d || d.dead) return;
  d.dead = true;
  var st = simoState(a);
  simoBurst(d.x, d.y - 30, 46, '#f2f9ff', 6.2, 40);
  simoBurst(d.x, d.y - 16, 28, '#b9d8ed', 4.2, 46);
  simoShake(6); simoDoFlash('#d9efff', .18);
  simoAddFx(a, 'ring', d.x, d.y - 28, { r0: 14, r1: 190, life: 24, width: 4, color: '#ecf9ff' });
  simoAddFx(a, 'ring', d.x, d.y - 28, { r0: 6, r1: 110, life: 16, width: 2, color: '#b8e2fa' });
  simoAddFx(a, 'star', d.x, d.y - 30, { r0: 18, r1: 100, life: 20, color: '#f5fcff' });
  var fs = simoFoes(a);
  for (var i = 0; i < fs.length; i++) {
    var f = fs[i];
    if (Math.abs(f.x - d.x) <= 180) {
      simoStrike(a, f, 100, 'simo_e', false);
      if (f.hp > 0) f._simoSlowUntil = frame + 120;
    }
  }
  simoAnnounce('雪 雾', '100 伤害 · 范围减速 40%', '#d8e8f3', 60);
  simoTone(190, 90, .18, 'sine', .045);
}
function simoDecoyHit(d, p) {
  if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') return false;
  var rr = 34 + (p.r || 0);
  var dx = p.x - d.x, dy = p.y - (d.y - 28);
  return dx * dx + dy * dy <= rr * rr;
}

window.simoF = function(){
  var a = gojo, st = simoState(a);
  setCd('f', 720);
  simoUncloak(a);
  st.echoUntil = frame + 420;
  st.echoQueue = st.echoQueue || [];
  simoAnnounce('雪 原 回 响', '「——雪原的回声。」　7 秒内每次 J / Q 开枪，0.4 秒后再现一发 80% 回响弹', '#cfe8ff', 90);
  simoTone(270, 540, .18, 'triangle', .04);
  simoAddFx(a, 'ring', a.x, a.y - a.h * .55, { r0: 10, r1: 80, life: 26, width: 2.2, color: '#cfe4ff' });
  simoAddFx(a, 'ring', a.x, a.y - a.h * .55, { r0: 8, r1: 48, life: 20, width: 1.4, color: '#e8f6ff' });
  simoAddFx(a, 'star', a.x, a.y - a.h * .55, { r0: 6, r1: 42, life: 16, color: '#e6f3ff' });
  simoBurst(a.x, a.y - a.h * .55, 16, '#cfe4ff', 2.8, 22);
  simoFloater(a.x, a.y - a.h - 22, '雪原回响 · 7s', '#deedff', 13);
};

window.simoR = function(){
  var a = gojo, st = simoState(a);
  if (simoDomainFor(a)) return;
  st.stormUntil = 0;
  domains.push({ type: 'simo', owner: a, t: 0, dur: 600 });
  simoAnnounce('领 域 展 开', '「凛冬将至」　「——冬天，是我的战场。」　10 秒雪原 · 每 1.5 秒索敌 · 头部停留 −30%', '#d8e8f3', 150);
  simoDoFlash('#d7f0ff', .48);
  simoShake(10);
  simoTone(120, 620, .4, 'sine', .055);
  simoBurst(a.x, a.y - 28, 54, '#e8f7ff', 7.2, 56);
  simoBurst(a.x, a.y - 28, 24, '#9fd6f7', 4.6, 64);
  simoAddFx(a, 'ring', a.x, a.y - 30, { r0: 16, r1: 240, life: 34, width: 5, color: '#eefbff' });
  simoAddFx(a, 'ring', a.x, a.y - 30, { r0: 8, r1: 160, life: 24, width: 2.5, color: '#a9ddfc' });
  simoAddFx(a, 'star', a.x, a.y - 44, { r0: 24, r1: 130, life: 28, color: '#ffffff' });
};

window.simoBlink = function(){
  var a = gojo;
  setCd('blink', a.cdMax.blink);
  simoUncloak(a);
  blinkMove(230, 24, 0, '#d8e8f3', '雪 步');
};

window.simoSlowMul = function(a){ return (a && a._simoSlowUntil > frame) ? .6 : 1; };

function simoHideNeed(a) {
  return simoDomainFor(a) ? 12 : 24; // 领域内 0.2s，常态 0.4s（60fps）
}
function simoHurtTick(a, st) {
  var hurtNow = a.hp < st.lastHp;
  if (hurtNow) {
    st.hidden = false; st.ambush = false; st.hideT = 0; st.noHideUntil = frame + 30;
  }
  st.lastHp = a.hp;
  return hurtNow;
}
function simoQBreakProjectiles(a, b, px) {
  if (!b || b.kind !== 'q') return;
  if (typeof projectiles === 'undefined' || !projectiles || !projectiles.length) return;
  var left = Math.min(px, b.x), right = Math.max(px, b.x);
  for (var i = projectiles.length - 1; i >= 0; i--) {
    var p = projectiles[i];
    if (!p || typeof p.x !== 'number' || typeof p.y !== 'number') continue;
    if (p.cast && p.cast.caster === a) continue;
    var pr = (p.r || 10) + 18;
    if (p.x + pr < left || p.x - pr > right) continue;
    if (Math.abs(p.y - b.y) > pr + 24) continue;
    projectiles.splice(i, 1);
    simoBurst(p.x, p.y, 18, '#edf9ff', 3.8, 24);
    simoAddFx(a, 'ring', p.x, p.y, { r0: 4, r1: 48, life: 14, width: 2, color: '#d9f3ff' });
    simoAddFx(a, 'star', p.x, p.y, { r0: 6, r1: 38, life: 12, color: '#ffffff' });
    simoFloater(p.x, p.y - 15, '击落', '#cceeff', 12);
    simoTone(880, 1320, .05, 'triangle', .025);
  }
}
function simoUpdateBullets(a, st) {
  var fs = simoFoes(a);
  var keep = [];
  for (var bi = 0; bi < st.bullets.length; bi++) {
    var b = st.bullets[bi];
    var px = b.x;
    b.x += b.vx; b.life--;
    simoQBreakProjectiles(a, b, px);
    var rm = b.life <= 0 || b.x < -80 || b.x > W + 80;
    if (!rm) {
      for (var fi = 0; fi < fs.length; fi++) {
        var f = fs[fi];
        if (f.hp <= 0 || b.hit.indexOf(f) >= 0) continue;
        var hw = (f.w || 34) / 2;
        if (f.x + hw < Math.min(px, b.x) - 8 || f.x - hw > Math.max(px, b.x) + 8) continue;
        if (b.y < f.y - f.h - 16 || b.y > f.y + 16) continue;
        b.hit.push(f);
        b.hits++;
        simoStrike(a, f, b.base, 'simo_' + b.kind + (b.echo ? '_echo' : ''), b.ambush);
        if (!(st.stormUntil > frame) && b.maxHits > 0 && b.hits >= b.maxHits) { rm = true; break; }
      }
    }
    if (!rm) keep.push(b);
  }
  st.bullets = keep;
}
function simoUpdateDecoys(a, st) {
  if (!st.decoys.length) return;
  var projs = (typeof projectiles !== 'undefined' && projectiles) ? projectiles : null;
  for (var i = st.decoys.length - 1; i >= 0; i--) {
    var d = st.decoys[i];
    if (!d || d.dead) continue;
    if (d.expire <= frame) { simoBreakDecoy(a, d); continue; }
    if (projs) {
      for (var j = projs.length - 1; j >= 0; j--) {
        var p = projs[j];
        if (!p || simoDecoyHit(d, p) === false) continue;
        var owner = p.cast && p.cast.caster;
        if (owner === a) continue;
        projs.splice(j, 1);
        d.blocks = Math.max(0, (d.blocks === undefined ? 3 : d.blocks) - 1);
        simoBurst(d.x, d.y - 30, 12, '#eaf8ff', 3.4, 20);
        simoAddFx(a, 'ring', d.x, d.y - 28, { r0: 8, r1: 72, life: 14, width: 2, color: '#e8f8ff' });
        simoFloater(d.x, d.y - 82, '格挡 · 剩 ' + d.blocks + ' 次', '#deedff', 12);
        simoTone(620, 420, .08, 'triangle', .03);
        if (d.blocks <= 0) simoBreakDecoy(a, d);
        break;
      }
    }
  }
  st.decoys = st.decoys.filter(function(d){ return !d.dead; });
}
function simoUpdateEchoes(a, st) {
  if (!st.echoes.length) return;
  var keep = [];
  for (var i = 0; i < st.echoes.length; i++) {
    var e = st.echoes[i];
    if (e.at > frame) { keep.push(e); continue; }
    var r = e.rec;
    var dir = -r.dir;
    var life = Math.max(1, Math.ceil(Math.max(1, r.range) / Math.max(1, r.speed)));
    simoSpawn(a, { x: r.endX, y: r.y, dir: dir, speed: r.speed, life: life,
      base: Math.max(1, r.base), kind: r.kind,
      ambush: false, maxHits: 9999, echo: true });
    simoBurst(r.endX, r.y, 22, '#d7eaff', 4.5, 24);
    simoAddFx(a, 'ring', r.endX, r.y, { r0: 8, r1: 92, life: 20, width: 3, color: '#d9edff' });
    simoAddFx(a, 'star', r.endX, r.y, { r0: 12, r1: 62, life: 16, color: '#f0f8ff' });
    simoTone(520, 260, .12, 'triangle', .035);
  }
  st.echoes = keep;
}
function simoUpdateEchoQueue(a, st) {
  if (!st.echoQueue || !st.echoQueue.length) return;
  var keepq = [];
  for (var i = 0; i < st.echoQueue.length; i++) {
    var e = st.echoQueue[i];
    if (e.at > frame) { keepq.push(e); continue; }
    st.bullets.push({ x: e.x, y: e.y, vx: e.dir * e.speed, dir: e.dir, speed: e.speed,
      life: e.life, base: e.base, kind: e.kind, ambush: e.ambush, maxHits: e.maxHits,
      hit: [], echo: true, hits: 0 });
    simoBurst(e.x, e.y, 14, '#d7eaff', 4.5, 22);
    simoAddFx(a, 'ring', e.x, e.y, { r0: 8, r1: 70, life: 18, width: 2.6, color: '#d9edff' });
    simoAddFx(a, 'star', e.x, e.y, { r0: 8, r1: 38, life: 14, color: '#f0f8ff' });
    simoTone(520, 260, .12, 'triangle', .035);
  }
  st.echoQueue = keepq;
}

function simoTickOne(a) {
  var st = simoState(a);
  if (!st) return;
  var storm = st.stormUntil > frame;
  var hurtNow = simoHurtTick(a, st);
  st.exposures = st.exposures.filter(function(e){ return e.expire > frame; });
  var dx = a.x - st.lastX, dy = a.y - st.lastY;
  var moving = Math.abs(dx) > .3 || Math.abs(dy) > .3;
  st.lastX = a.x; st.lastY = a.y;
  var blocked = false;
  for (var fxi = st.fx.length - 1; fxi >= 0; fxi--) {
    st.fx[fxi].t++;
    if (st.fx[fxi].t >= st.fx[fxi].life) st.fx.splice(fxi, 1);
  }
  var still = a.hp > 0 && a.onGround && !moving && !(a.swing > 0) && !(a.charging > 0) && !blocked && frame >= st.noHideUntil;
  if (st.hidden && (st.stormGraceUntil || 0) > frame) still = true; // 冬将军起手：不因技能挥臂动画破隐
  if (still) {
    if (!st.hidden) {
      st.hideT++;
      var need = simoHideNeed(a);
      if (st.hideT >= need) {
        st.hidden = true;
        a.blinkInvuln = Math.max(a.blinkInvuln || 0, 12); // 完成雪隐的 0.2s 短无敌
        a.dodgeInvuln = Math.max(a.dodgeInvuln || 0, 12);
        simoFloater(a.x, a.y - a.h - 22, '雪隐 · 待发', '#dceeff', 14);
        simoTone(640, 880, .08, 'sine', .025);
        simoBurst(a.x, a.y - 8, 18, '#e8f7ff', 2.8, 22);
        simoAddFx(a, 'ring', a.x, a.y - 4, { r0: 8, r1: 74, life: 22, width: 2.4, color: '#e5f6ff' });
        simoAddFx(a, 'star', a.x, a.y - a.h * .55, { r0: 10, r1: 56, life: 20, color: '#eefaff' });
      }
    }
  } else if (a.hp > 0) {
    if (st.hidden && !hurtNow) st.ambush = true;
    st.hidden = false;
    st.hideT = 0;
  } else {
    st.hidden = false; st.hideT = 0;
  }
  if (!(a.charging > 0 && a.chargeSkill === 'q')) st.qDir = 0;
  simoUpdateBullets(a, st);
  simoUpdateDecoys(a, st);
  simoUpdateEchoes(a, st);
  simoUpdateEchoQueue(a, st);
}

window.simoTick = function(){
  try { if (state !== 'play') return; } catch (e) { return; }
  var actors = [];
  try { if (typeof A !== 'undefined' && A && A.key === 'simo') actors.push(A); } catch (e) {}
  try { if (typeof B !== 'undefined' && B && B.key === 'simo' && actors.indexOf(B) < 0) actors.push(B); } catch (e) {}
  for (var i = 0; i < actors.length; i++) simoTickOne(actors[i]);
};

window.simoDecoratePose = function(pose, g) {
  if (!pose || !g._simo) return;
  var st = g._simo;
  pose.simoCamo = !!st.hidden;
  pose.simoAim = !!(g.charging > 0 && g.chargeSkill === 'q');
  pose.simoRecoil = st.recoilUntil > frame;
  pose.simoStab = st.stabUntil > frame;
  pose.simoFlash = st.flashUntil > frame;
  pose.simoAmbush = !!(st.hidden || st.ambush);
};

/* ---------- 绘制：白色兜帽披风 + 雾蓝围巾 + 芬兰莫辛-纳甘 ---------- */
function simoRifle(c, x, y, angle) {
  c.save(); c.translate(x, y); c.rotate(angle);
  c.fillStyle = '#2c3b48'; c.fillRect(-6, -2.6, 64, 3.2);
  c.fillStyle = '#8bb4d2'; c.fillRect(-6, -2.6, 64, .8);
  c.fillStyle = '#6f4528'; c.beginPath();
  c.moveTo(-27, -4); c.lineTo(-12, -4); c.lineTo(-6, -1); c.lineTo(3, 4); c.lineTo(12, 4);
  c.lineTo(13, 7); c.lineTo(-10, 7); c.lineTo(-17, 4); c.lineTo(-27, 3); c.closePath(); c.fill();
  c.strokeStyle = '#ac7848'; c.lineWidth = .75; c.beginPath(); c.moveTo(-23, -3); c.lineTo(-8, -3); c.moveTo(1, 6); c.lineTo(9, 6); c.stroke();
  c.fillStyle = '#d1dde5'; c.beginPath(); c.moveTo(57, -.8); c.lineTo(86, .2); c.lineTo(57, 2.4); c.closePath(); c.fill();
  c.strokeStyle = '#7f9bb1'; c.lineWidth = .6; c.beginPath(); c.moveTo(58, 1); c.lineTo(80, .7); c.stroke();
  c.fillStyle = '#aab6c0'; c.fillRect(42, -4.7, 2.2, 4.7); c.fillRect(51, -3.9, 1.4, 3.5);
  c.fillStyle = '#9ab0c1'; c.beginPath(); c.arc(2, -2.6, 2.1, 0, 6.283); c.fill();
  c.strokeStyle = '#7e96aa'; c.lineWidth = .9; c.beginPath(); c.moveTo(2, -3); c.lineTo(5, -8); c.lineTo(8, -8.3); c.stroke();
  c.fillStyle = '#7b542e'; c.fillRect(-5, -3, 8, 6);
  c.restore();
}

function drawSimoModel(c, pose) {
  pose = pose || {};
  var aim = !!pose.simoAim, camo = !!pose.simoCamo, stab = !!pose.simoStab;
  var rec = !!pose.simoRecoil, fl = !!pose.simoFlash;
  var legA = pose.legA || 0, legB = pose.legB || 0;
  var bob = pose.bob || 0, lean = (pose.lean || 0) * (aim ? .18 : 1);
  var lunge = pose.lunge || 0;
  var hold = aim || rec || stab;
  var gx = hold ? 20 - (rec ? 2.2 : 0) : 16;
  var gy = hold ? -44 : -18;
  var TAU = Math.PI * 2;

  c.save(); c.fillStyle = 'rgba(0,0,0,.30)'; c.beginPath(); c.ellipse(lunge * .3, 1, 19, 3.6, 0, 0, TAU); c.fill(); c.restore();
  c.save(); c.translate(lunge - (rec ? 1.2 : 0), bob); c.rotate(lean);
  if (camo) c.globalAlpha *= .86;

  // 背后的白披风：左右对称，随动作飘动
  var wind = Math.sin(frame * .055 + (pose.simoPhase || 0)) * 2.6;
  c.fillStyle = '#83a0b8'; c.beginPath();
  c.moveTo(-14, -52); c.quadraticCurveTo(-24, -39, -20 + wind, -14);
  c.quadraticCurveTo(-18 + wind, -6, -10, -10); c.lineTo(0, -36); c.lineTo(10, -10);
  c.quadraticCurveTo(18 + wind, -6, 20 + wind, -14); c.quadraticCurveTo(24, -39, 14, -52); c.closePath(); c.fill();
  c.fillStyle = '#e1eff9';
  c.beginPath(); c.moveTo(-14, -51); c.quadraticCurveTo(-21, -36, -17 + wind, -17);
  c.quadraticCurveTo(-14 + wind, -12, -11, -15); c.lineTo(-9, -37); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(14, -51); c.quadraticCurveTo(21, -36, 17 + wind, -17);
  c.quadraticCurveTo(14 + wind, -12, 11, -15); c.lineTo(9, -37); c.closePath(); c.fill();
  c.strokeStyle = '#a7c2d6'; c.lineWidth = .9; c.beginPath();
  c.moveTo(-12, -40); c.quadraticCurveTo(-15, -27, -14 + wind, -16);
  c.moveTo(12, -40); c.quadraticCurveTo(15, -27, 14 + wind, -16); c.stroke();

  // 双腿和雪地靴
  c.lineCap = 'round';
  c.strokeStyle = '#bfd6e5'; c.lineWidth = 7.4;
  c.beginPath(); c.moveTo(-5, -28); c.lineTo(-6.5 + legA * 7, -5); c.stroke();
  c.beginPath(); c.moveTo(5, -28); c.lineTo(6.5 + legB * 7, -5); c.stroke();
  c.strokeStyle = '#26394c'; c.lineWidth = 6.3;
  c.beginPath(); c.moveTo(-6.5 + legA * 7, -5); c.lineTo(-4.5 + legA * 7, -2); c.stroke();
  c.beginPath(); c.moveTo(6.5 + legB * 7, -5); c.lineTo(8.5 + legB * 7, -2); c.stroke();
  c.strokeStyle = '#eef8ff'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-10 + legA * 7, -7.5); c.lineTo(-3 + legA * 7, -7.5); c.stroke();
  c.beginPath(); c.moveTo(3 + legB * 7, -7.5); c.lineTo(10 + legB * 7, -7.5); c.stroke();

  // 白色雪地军装（正中对称）
  c.fillStyle = '#dcebf6'; c.beginPath();
  c.moveTo(-12, -49); c.lineTo(12, -49); c.lineTo(14, -29); c.lineTo(10, -24);
  c.lineTo(-10, -24); c.lineTo(-14, -29); c.closePath(); c.fill();
  c.fillStyle = '#b6cfe0'; c.fillRect(-13, -39, 4.5, 11); c.fillRect(8.5, -39, 4.5, 11);
  c.strokeStyle = '#a8c2d5'; c.lineWidth = .8; c.beginPath(); c.moveTo(0, -47); c.lineTo(0, -26); c.stroke();
  c.fillStyle = '#cfa75e'; c.beginPath(); c.arc(0, -42, 1.2, 0, TAU); c.fill();
  c.beginPath(); c.arc(0, -36, 1.2, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -30, 1.2, 0, TAU); c.fill();
  c.fillStyle = '#30485d'; c.fillRect(-12.5, -29, 25, 4);
  c.fillStyle = '#d6b168'; c.fillRect(-2.2, -29.5, 4.4, 5);

  // 莫辛-纳甘
  if (hold) simoRifle(c, gx, gy, stab ? -.06 : 0);
  else { c.save(); c.translate(16, -17); c.scale(.72, .72); c.rotate(-Math.PI / 2); simoRifle(c, 0, 0, 0); c.restore(); }

  // 手臂
  c.strokeStyle = '#c8deed'; c.lineWidth = 6.2; c.lineCap = 'round';
  if (hold) {
    c.beginPath(); c.moveTo(-9, -45); c.lineTo(gx - 2, -45); c.stroke();
    c.beginPath(); c.moveTo(8, -44); c.lineTo(gx + 8, -42.5); c.stroke();
    c.fillStyle = '#f3fbff'; c.beginPath(); c.arc(gx - 1, -45, 3.2, 0, TAU); c.fill();
    c.beginPath(); c.arc(gx + 9, -42, 3, 0, TAU); c.fill();
  } else {
    c.beginPath(); c.moveTo(-10, -45); c.quadraticCurveTo(-16, -34, -13, -25); c.stroke();
    c.beginPath(); c.moveTo(10, -45); c.quadraticCurveTo(17, -41, 16, -36); c.stroke();
    c.fillStyle = '#f3fbff'; c.beginPath(); c.arc(-13, -23, 3.1, 0, TAU); c.fill();
    c.beginPath(); c.arc(16, -35, 3.1, 0, TAU); c.fill();
  }

  // 雾蓝围巾与左右飘带
  c.fillStyle = '#73a6c7'; c.beginPath();
  c.moveTo(-10, -47); c.quadraticCurveTo(-19, -39, -18 + wind, -30); c.lineTo(-13 + wind, -32);
  c.quadraticCurveTo(-12, -40, -4, -46); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(10, -47); c.quadraticCurveTo(19, -39, 18 + wind, -30); c.lineTo(13 + wind, -32);
  c.quadraticCurveTo(12, -40, 4, -46); c.closePath(); c.fill();
  c.fillStyle = '#75a9ca'; c.beginPath(); c.ellipse(0, -48, 14.5, 5.4, 0, 0, TAU); c.fill();
  c.fillStyle = '#9bcbe4'; c.beginPath(); c.ellipse(0, -49, 10.2, 2.8, 0, 0, TAU); c.fill();

  // 正面兜帽：头、脸都在中轴线上；完全无眼
  c.fillStyle = '#e7f2fb'; c.strokeStyle = '#aac4d9'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(-14, -48); c.quadraticCurveTo(-19, -61, -12, -73);
  c.quadraticCurveTo(0, -82, 12, -73); c.quadraticCurveTo(19, -61, 14, -48);
  c.quadraticCurveTo(0, -43, -14, -48); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9bb4ca'; c.beginPath(); c.ellipse(0, -59.5, 10.2, 12.3, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c2d8e8'; c.lineWidth = .8; c.beginPath(); c.ellipse(0, -59.5, 10.2, 12.3, 0, 0, TAU); c.stroke();
  // 整张白色面罩：不露眼鼻口，只留冰蓝刻纹
  c.fillStyle = '#f4f9fd'; c.beginPath(); c.ellipse(0, -59, 8.1, 10.7, 0, 0, TAU); c.fill();
  c.strokeStyle = '#a9c4d8'; c.lineWidth = .7; c.beginPath(); c.ellipse(0, -59, 8.1, 10.7, 0, 0, TAU); c.stroke();
  c.fillStyle = '#dbe9f3'; c.beginPath(); c.ellipse(0, -50.5, 6.3, 2.3, 0, 0, Math.PI); c.fill();
  c.strokeStyle = '#bdd7e8'; c.lineWidth = .55; c.beginPath(); c.moveTo(0, -69.6); c.lineTo(0, -49.8); c.stroke();
  simoSnowflake(c, 0, -61.3, 3.2, 0, .85, '#a9cfe8');
  c.fillStyle = '#e9f7ff'; c.beginPath(); c.arc(0, -61.3, .9, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#9db8cc'; c.lineWidth = .8; c.beginPath(); c.moveTo(-10, -69); c.quadraticCurveTo(-5, -78, 0, -79); c.stroke();
  c.fillStyle = '#fff'; c.globalAlpha = c.globalAlpha * .65;
  c.beginPath(); c.arc(-5, -74, 1.4, 0, TAU); c.arc(4, -76.5, 1.1, 0, TAU); c.fill(); c.globalAlpha = camo ? .86 : 1;

  // 白气
  c.strokeStyle = 'rgba(238,250,255,.62)'; c.lineWidth = 1.1; c.lineCap = 'round';
  c.beginPath(); c.moveTo(8, -53); c.quadraticCurveTo(14, -57, 19, -53); c.stroke();
  c.beginPath(); c.moveTo(10, -50); c.quadraticCurveTo(15, -53, 19, -50); c.stroke();

  if (camo) {
    simoSnowflake(c, -17, -68, 4.4, frame * .01, .55, '#effaff');
    simoSnowflake(c, 17, -58, 3.2, -frame * .012, .45, '#effaff');
    simoSnowflake(c, 14, -78, 3.8, frame * .008 + .4, .5, '#effaff');
  }
  if (fl) {
    var mx = hold ? gx + 58 : 16, my = hold ? -45 : -80;
    c.strokeStyle = 'rgba(246,253,255,.95)'; c.lineWidth = 1.4;
    for (var fi = 0; fi < 6; fi++) {
      var an = fi * 1.05 + .2;
      c.beginPath(); c.moveTo(mx + Math.cos(an) * 3, my + Math.sin(an) * 3);
      c.lineTo(mx + Math.cos(an) * (9 + (fi % 3) * 3), my + Math.sin(an) * (9 + (fi % 3) * 3)); c.stroke();
    }
    c.fillStyle = 'rgba(255,250,225,.74)'; c.beginPath(); c.arc(mx, my, 4.2, 0, TAU); c.fill();
  }
  c.restore();
}
var __oldRigDraw = RIG.draw;
RIG.draw = function(c, key, rig, pose) {
  if (key === 'simo') { drawSimoModel(c, pose || rig); return; }
  return __oldRigDraw.apply(this, arguments);
};

/* ---------- 世界特效/HUD ---------- */
var simoSnow = [];
for (var si = 0; si < 90; si++) simoSnow.push({ x: (si * 197.31) % 1, y: (si * 71.77) % 1, s: .35 + (si % 7) * .13, v: .6 + (si % 5) * .19 });

function simoDrawBullet(c, b) {
  var TAU = Math.PI * 2;
  var isEcho = !!b.echo, isQ = b.kind === 'q', isF = b.kind === 'f';
  var glow = isEcho ? 'rgba(158,175,255,' : 'rgba(130,213,255,';
  c.save(); c.translate(b.x, b.y); c.scale((b.dir || 1) * .78, .78);
  c.globalCompositeOperation = 'lighter';
  var hr = isQ ? 92 : (isF ? 50 : 34);
  var rg = c.createRadialGradient(0, 0, 1, 0, 0, hr);
  rg.addColorStop(0, glow + '.32)'); rg.addColorStop(.46, glow + '.11)'); rg.addColorStop(1, glow + '0)');
  c.fillStyle = rg; c.beginPath(); c.arc(0, 0, hr, 0, TAU); c.fill();

  if (isQ) {
    // 屏息：冰晶长枪 / 贯星白线
    var tl = isEcho ? 275 : 245;
    var qg = c.createLinearGradient(-tl, 0, 20, 0);
    qg.addColorStop(0, glow + '0)'); qg.addColorStop(.55, glow + '.26)'); qg.addColorStop(.86, glow + '.67)'); qg.addColorStop(1, 'rgba(250,254,255,.96)');
    c.fillStyle = qg; c.beginPath(); c.moveTo(-tl, 0); c.lineTo(-72, -5); c.lineTo(-18, -18); c.lineTo(30, 0);
    c.lineTo(-18, 18); c.lineTo(-72, 5); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(247,254,255,.94)'; c.lineWidth = 2.3; c.beginPath(); c.moveTo(-tl * .78, 0); c.lineTo(20, 0); c.stroke();
    for (var qk = 0; qk < 6; qk++) {
      var qx = -52 - qk * 31;
      c.globalAlpha = .48 - qk * .045; c.fillStyle = isEcho ? '#bfc9ff' : '#d2f0ff';
      c.beginPath(); c.moveTo(qx + 16, -(10 + (qk % 3) * 4)); c.lineTo(qx - 20, -(14 + (qk % 3) * 6)); c.lineTo(qx + 4, -3); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(qx + 10, (8 + (qk % 2) * 5)); c.lineTo(qx - 20, (14 + (qk % 2) * 7)); c.lineTo(qx + 4, 3); c.closePath(); c.fill();
    }
    c.globalAlpha = 1;
    for (var qr = 0; qr < 3; qr++) {
      c.globalAlpha = .34 - qr * .08; c.strokeStyle = '#d6f3ff'; c.lineWidth = 1.3;
      c.beginPath(); c.ellipse(-26 - qr * 43, 0, 13 + qr * 4, 10 + qr * 5, 0, 0, TAU); c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = isEcho ? '#e8eaff' : '#f5fdff'; c.beginPath();
    c.moveTo(39, 0); c.lineTo(8, -18); c.lineTo(-27, -12); c.lineTo(-41, 0); c.lineTo(-27, 12); c.lineTo(8, 18); c.closePath(); c.fill();
    c.fillStyle = isEcho ? '#a9b6f4' : '#9edcf8'; c.beginPath();
    c.moveTo(22, 0); c.lineTo(4, -10); c.lineTo(-20, -7); c.lineTo(-29, 0); c.lineTo(-20, 7); c.lineTo(4, 10); c.closePath(); c.fill();
    simoSnowflake(c, -1, 0, 13.5, frame * .07, .96, isEcho ? '#f1f2ff' : '#ffffff');
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(17, 0, 3, 0, TAU); c.fill();
  } else if (isF) {
    // 回响 / 真空枪：冰晶彗星 + 旋转雪花
    var fl = isEcho ? 100 : 86;
    var fg = c.createLinearGradient(-fl, 0, 4, 0);
    fg.addColorStop(0, glow + '0)'); fg.addColorStop(.5, glow + '.22)'); fg.addColorStop(1, glow + '.8)');
    c.fillStyle = fg; c.beginPath(); c.moveTo(-fl, 0); c.lineTo(-38, -15); c.lineTo(-8, -23); c.lineTo(20, 0);
    c.lineTo(-8, 23); c.lineTo(-38, 15); c.closePath(); c.fill();
    for (var fk = 0; fk < 4; fk++) {
      var fx0 = -40 - fk * 18;
      c.strokeStyle = isEcho ? 'rgba(195,205,255,.60)' : 'rgba(185,235,255,.62)'; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(fx0 - 9, -(9 + fk)); c.lineTo(fx0 + 10, -(3 + fk)); c.moveTo(fx0 - 7, 8 + fk); c.lineTo(fx0 + 8, 3 + fk); c.stroke();
    }
    var orb = c.createRadialGradient(-2, -3, 2, 0, 0, 24);
    orb.addColorStop(0, 'rgba(255,255,255,.95)'); orb.addColorStop(.52, isEcho ? 'rgba(182,192,255,.80)' : 'rgba(167,227,255,.80)'); orb.addColorStop(1, 'rgba(137,203,250,0)');
    c.fillStyle = orb; c.beginPath(); c.arc(0, 0, 25, 0, TAU); c.fill();
    simoSnowflake(c, 0, 0, 16.5, frame * .045, .96, isEcho ? '#f0f1ff' : '#ffffff');
    c.strokeStyle = 'rgba(220,247,255,.58)'; c.lineWidth = 1.3;
    c.beginPath(); c.arc(0, 0, 24 + Math.sin(frame * .12) * 2, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(5, 0, 3.4, 0, TAU); c.fill();
  } else {
    // 莫辛-纳甘：加长霜晶弹头与霜尾
    var jl = isEcho ? 70 : 60;
    var jg = c.createLinearGradient(-jl, 0, 16, 0);
    jg.addColorStop(0, glow + '0)'); jg.addColorStop(.5, glow + '.18)'); jg.addColorStop(1, glow + '.78)');
    c.fillStyle = jg; c.beginPath(); c.moveTo(-jl, 0); c.lineTo(-31, -10); c.lineTo(-8, -10); c.lineTo(18, 0);
    c.lineTo(-8, 10); c.lineTo(-31, 10); c.closePath(); c.fill();
    var bgr = c.createLinearGradient(-40, 0, 20, 0);
    bgr.addColorStop(0, isEcho ? 'rgba(133,148,239,.38)' : 'rgba(142,212,250,.42)');
    bgr.addColorStop(.6, isEcho ? 'rgba(199,210,255,.92)' : 'rgba(207,240,255,.96)'); bgr.addColorStop(1, '#ffffff');
    c.fillStyle = bgr; c.beginPath(); c.moveTo(24, 0); c.lineTo(5, -11); c.lineTo(-31, -8); c.lineTo(-45, 0); c.lineTo(-31, 8); c.lineTo(5, 11); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .9;
    c.beginPath(); c.moveTo(24, 0); c.lineTo(5, 0); c.lineTo(-31, 0); c.stroke();
    c.beginPath(); c.moveTo(5, -11); c.lineTo(-10, 0); c.lineTo(5, 11); c.stroke();
    simoSnowflake(c, -13, 0, 8.2, frame * .045, .93, isEcho ? '#f0f1ff' : '#ffffff');
    c.strokeStyle = 'rgba(213,245,255,.52)'; c.lineWidth = 1.1;
    c.beginPath(); c.arc(0, 0, 22 + Math.sin(frame * .14) * 1.6, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(17, 0, 3, 0, TAU); c.fill();
  }
  c.restore();
}

window.simoDrawWorld = function(){
  if (typeof ctx === 'undefined' || !ctx) return;
  var actors = [];
  try { if (typeof A !== 'undefined' && A && A.key === 'simo') actors.push(A); } catch (e) {}
  try { if (typeof B !== 'undefined' && B && B.key === 'simo' && actors.indexOf(B) < 0) actors.push(B); } catch (e) {}
  var TAU = Math.PI * 2;
  for (var ai = 0; ai < actors.length; ai++) {
    var a = actors[ai], st = a._simo; if (!st) continue;
    var storm = st.stormUntil > frame;
    ctx.save();
    if (storm) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      var ag = ctx.createRadialGradient(a.x, a.y - 30, 4, a.x, a.y - 30, 142);
      ag.addColorStop(0, 'rgba(180,229,255,.22)'); ag.addColorStop(.55, 'rgba(138,202,255,.09)'); ag.addColorStop(1, 'rgba(150,210,255,0)');
      ctx.fillStyle = ag; ctx.beginPath(); ctx.ellipse(a.x, a.y - 30, 146, 110, 0, 0, TAU); ctx.fill();
      for (var ak = 0; ak < 7; ak++) {
        simoSnowflake(ctx, a.x + Math.cos(ak * .9 + frame * .006) * (42 + ak * 9), a.y - 36 + Math.sin(ak * 1.3 + frame * .008) * (26 + ak * 4),
          3.4 + (ak % 3) * 1.6, frame * .012 + ak, .25, '#e3f6ff');
      }
      ctx.restore();
    }
    if (st.hidden) {
      var hg = ctx.createRadialGradient(a.x, a.y - a.h * .55, 3, a.x, a.y - a.h * .55, 54);
      hg.addColorStop(0, 'rgba(223,246,255,.17)'); hg.addColorStop(1, 'rgba(191,225,250,0)');
      ctx.fillStyle = hg; ctx.beginPath(); ctx.ellipse(a.x, a.y - a.h * .55, 50, 48, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(211,240,255,' + (.32 + .12 * Math.sin(frame * .12)) + ')'; ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 7]); ctx.lineDashOffset = frame * .35;
      ctx.beginPath(); ctx.ellipse(a.x, a.y - 2, 30, 7.5, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      for (var hk = 0; hk < 3; hk++) {
        simoSnowflake(ctx, a.x - 21 + hk * 21, a.y - a.h - 9 - hk * 7 + Math.sin(frame * .05 + hk) * 3, 5 + hk * 1.5,
          frame * .013 * (hk % 2 ? -1 : 1) + hk, .48, '#e9f8ff');
      }
    } else if (st.ambush) {
      ctx.strokeStyle = 'rgba(205,236,255,.28)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 5]);
      ctx.beginPath(); ctx.arc(a.x, a.y - a.h * .55, 35 + Math.sin(frame * .1) * 3, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      simoSnowflake(ctx, a.x + 31, a.y - a.h - 4, 5.2, -frame * .012, .46, '#dff5ff');
    }
    if (a.charging > 0 && a.chargeSkill === 'q' && st.qDir) {
      var ly = st.qLineY || (a.y - a.h * .62);
      var lx1 = a.x + st.qDir * 28, lx2 = st.qDir > 0 ? W : 0;
      var cp = 1 - Math.max(0, a.charging) / Math.max(1, a.chargeMax);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(136,207,252,' + (.10 + cp * .08) + ')'; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(lx1, ly); ctx.lineTo(lx2, ly); ctx.stroke();
      var lg = ctx.createLinearGradient(lx1, 0, lx2, 0);
      lg.addColorStop(0, 'rgba(236,251,255,' + (.50 + .36 * cp) + ')'); lg.addColorStop(.42, 'rgba(157,220,255,.30)'); lg.addColorStop(1, 'rgba(150,218,255,.03)');
      ctx.strokeStyle = lg; ctx.lineWidth = 2; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -frame * 1.8 * st.qDir;
      ctx.beginPath(); ctx.moveTo(lx1, ly); ctx.lineTo(lx2, ly); ctx.stroke(); ctx.setLineDash([]);
      for (var di = 0; di < 8; di++) {
        var ddx = lx1 + st.qDir * (50 + ((di * 77 + frame * 2.2) % 520));
        if (ddx < 0 || ddx > W) continue;
        ctx.save(); ctx.translate(ddx, ly); ctx.rotate(Math.PI / 4); ctx.globalAlpha = .35 + .25 * Math.sin(frame * .15 + di);
        ctx.strokeStyle = '#dff5ff'; ctx.lineWidth = 1.3; ctx.strokeRect(-3, -3, 6, 6); ctx.restore();
      }
      ctx.strokeStyle = 'rgba(222,247,255,.74)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(lx1, ly, 10 + (1 - cp) * 22, 0, TAU); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,220,255,.35)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(lx1, ly, 20 + cp * 16, frame * .08, frame * .08 + 1.9); ctx.stroke();
      ctx.restore();
    }
    for (var fxi = 0; fxi < st.fx.length; fxi++) {
      var f = st.fx[fxi], p = f.t / f.life, e = 1 - Math.pow(1 - p, 3);
      ctx.save();
      if (f.kind === 'ring') {
        ctx.globalAlpha = Math.max(0, (1 - p) * .92); ctx.strokeStyle = f.color; ctx.lineWidth = Math.max(.6, f.width * (1 - p * .55));
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r0 + (f.r1 - f.r0) * e, 0, TAU); ctx.stroke();
        if (p < .55) {
          ctx.globalAlpha *= .42; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r0 + (f.r1 - f.r0) * e * .62, 0, TAU); ctx.stroke();
        }
      } else if (f.kind === 'star') {
        var srad = f.r0 + (f.r1 - f.r0) * e;
        ctx.globalAlpha = Math.max(0, 1 - p); ctx.strokeStyle = f.color; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
        for (var sk = 0; sk < 8; sk++) {
          var an = sk * Math.PI / 4 + p * .35 + (f.seed % 7) * .1, sr = srad * (sk % 2 ? .56 : 1);
          ctx.beginPath(); ctx.moveTo(f.x + Math.cos(an) * srad * .18, f.y + Math.sin(an) * srad * .18);
          ctx.lineTo(f.x + Math.cos(an) * sr, f.y + Math.sin(an) * sr); ctx.stroke();
        }
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(f.x, f.y, Math.max(1, 2.4 * (1 - p)), 0, TAU); ctx.fill();
      } else if (f.kind === 'snipe') {
        var sfa = Math.max(0, 1 - p);
        ctx.globalAlpha = sfa; ctx.lineCap = 'round'; ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = 'rgba(170,226,255,.30)'; ctx.lineWidth = Math.max(3, (f.width || 3) * 2.8);
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke();
        ctx.strokeStyle = f.color || '#ffffff'; ctx.lineWidth = Math.max(1.1, (f.width || 3) * .55);
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(f.x2, f.y2, 4 + sfa * 12, 0, TAU); ctx.fill();
        ctx.strokeStyle = 'rgba(232,250,255,.76)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(f.x2, f.y2, 13 + (1 - sfa) * 36, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
    for (var qi = 0; qi < st.echoes.length; qi++) {
      var er = st.echoes[qi], rec = er.rec, ed = rec.endX >= rec.startX ? 1 : -1;
      ctx.save();
      var eg = ctx.createLinearGradient(rec.startX, rec.y, rec.endX, rec.y);
      eg.addColorStop(0, 'rgba(126,190,255,.06)'); eg.addColorStop(.58, 'rgba(177,219,255,.34)'); eg.addColorStop(1, 'rgba(231,248,255,.78)');
      ctx.strokeStyle = eg; ctx.lineWidth = 1.5; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -frame * .9 * ed;
      ctx.beginPath(); ctx.moveTo(rec.startX, rec.y); ctx.lineTo(rec.endX, rec.y); ctx.stroke(); ctx.setLineDash([]);
      var rem = Math.max(0, er.at - frame), ep = 1 - rem / 30;
      ctx.strokeStyle = 'rgba(207,238,255,.80)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(rec.endX, rec.y, 11 + Math.sin(frame * .2) * 1.4, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.arc(rec.endX, rec.y, 11, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(0, Math.min(1, ep))); ctx.stroke();
      simoSnowflake(ctx, rec.endX, rec.y, 6 + ep * 4, frame * .02, .55 + ep * .3, '#dff5ff');
      ctx.restore();
    }
    for (var bi = 0; bi < st.bullets.length; bi++) simoDrawBullet(ctx, st.bullets[bi]);
    for (var di2 = 0; di2 < st.decoys.length; di2++) {
      var d = st.decoys[di2]; if (d.dead) continue;
      var sway = Math.sin(frame * .05) * 1.2;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(d.x, d.y, 18, 4, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(216,242,255,.32)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(d.x, d.y - 1, 27 + Math.sin(frame * .08) * 3, 6, 0, 0, TAU); ctx.stroke();
      simoSnowflake(ctx, d.x, d.y - 36, 27, frame * .008, .18, '#e8f8ff');
      ctx.fillStyle = '#e8f4fc'; ctx.beginPath(); ctx.arc(d.x, d.y - 22, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = '#cfe2ee'; ctx.beginPath(); ctx.ellipse(d.x + 6, d.y - 24, 7, 12, -.3, 0, TAU); ctx.fill();
      ctx.fillStyle = '#e8f4fc'; ctx.beginPath(); ctx.arc(d.x + sway, d.y - 46, 11, 0, TAU); ctx.fill();
      ctx.fillStyle = '#c2d7e6'; ctx.beginPath(); ctx.arc(d.x + sway + 2, d.y - 46, 7, 0, TAU); ctx.fill();
      ctx.fillStyle = '#5f7e98'; ctx.fillRect(d.x + sway - 10, d.y - 49, 20, 2); ctx.fillRect(d.x + sway - 5, d.y - 60, 11, 11);
      ctx.fillStyle = '#7f9bb1'; ctx.fillRect(d.x - 2, d.y - 31, 4, 8);
      ctx.fillStyle = '#dfad7e'; ctx.beginPath(); ctx.arc(d.x + 3, d.y - 47, 1.3, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#33506a'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(d.x - 14, d.y - 34); ctx.lineTo(d.x + d.facing * 27, d.y - 27); ctx.stroke();
      ctx.globalAlpha = .36 + .25 * Math.abs(Math.sin(frame * .08));
      ctx.strokeStyle = '#dff3ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(d.x, d.y - 30, 31, 0, TAU); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  try { simoDrawReticles(ctx); } catch (e) {}
};

window.simoStatusGauge = function(p){
  var st = p && p._simo;
  if (!st) return { progress: 0, color: '#8cb7d3', label: '雪隐 · 未就绪', short: '未就绪', title: '雪隐' };
  var dom = (typeof simoDomainFor === 'function') ? simoDomainFor(p) : null;
  if (dom) {
    var dr = Math.max(0, dom.dur - dom.t), dtxt = '凛冬将至 ' + (dr / 60).toFixed(1) + 's';
    return { progress: clamp(dr / dom.dur, 0, 1), color: '#c7efff', label: dtxt + ' · 狙击镜', short: (dr / 60).toFixed(1) + 's', title: '领域' };
  }
  var ec = Math.max(0, (st.echoUntil || 0) - frame);
  if (ec > 0) {
    var etxt = '雪原回响 ' + (ec / 60).toFixed(1) + 's';
    return { progress: clamp(ec / 420, 0, 1), color: '#a9dcff', label: etxt + ' · 开枪追加80%', short: etxt, title: '回响' };
  }
  var remain = Math.max(0, (st.stormUntil || 0) - frame);
  if (remain > 0) {
    var stormTxt = '冬将军 ' + (remain / 60).toFixed(1) + 's';
    return { progress: clamp(remain / 840, 0, 1), color: '#b9eaff', label: '雪隐 · ' + stormTxt + ' · 伤害+50%', short: stormTxt, title: '雪隐' };
  }
  if (st.hidden) return { progress: 1, color: '#e8faff', label: '雪隐 · 伏击待发', short: '伏击 ×2', title: '雪隐' };
  if (st.ambush) return { progress: 1, color: '#c8eeff', label: '雪隐 · 伏击待发 · 下一发 ×2', short: '伏击 ×2', title: '雪隐' };
  var cd = Math.max(0, (st.noHideUntil || 0) - frame);
  if (cd > 0) return { progress: 1 - Math.min(1, cd / 30), color: '#8aaac2', label: '雪隐 · 冷却 ' + (cd / 60).toFixed(1) + 's', short: '冷却 ' + (cd / 60).toFixed(1) + 's', title: '雪隐' };
  var hn = simoHideNeed(p);
  var ht = Math.max(0, Math.min(hn, st.hideT || 0));
  if (ht > 0) { var pct = Math.round(ht / hn * 100); return { progress: ht / hn, color: '#a5ddf6', label: '雪隐 · 蓄势 ' + pct + '%', short: '蓄势 ' + pct + '%', title: '雪隐' }; }
  return { progress: 0, color: '#7fa6c2', label: '雪隐 · 未就绪', short: '未就绪', title: '雪隐' };
};

function simoDrawReticles(c) {
  var rlist = null;
  try { rlist = domains; } catch (e) { return; }
  if (!rlist) return;
  for (var i = 0; i < rlist.length; i++) {
    var dom = rlist[i];
    if (!dom || dom.type !== 'simo' || dom.collapsing) continue;
    var s = simoScopePos(dom);
    var hit = s.zone === 'head' || s.zone === 'body';
    var isHead = s.zone === 'head';
    var col = isHead ? '#ffe1a1' : (hit ? '#b4efff' : '#dff5ff');
    c.save(); c.translate(s.x, s.y); c.globalCompositeOperation = 'lighter';
    var rg = c.createRadialGradient(0, 0, 1, 0, 0, 58);
    rg.addColorStop(0, hit ? 'rgba(214,245,255,.32)' : 'rgba(173,223,247,.16)');
    rg.addColorStop(1, 'rgba(170,220,250,0)');
    c.fillStyle = rg; c.beginPath(); c.arc(0, 0, 58, 0, Math.PI * 2); c.fill();
    c.globalAlpha = .9; c.strokeStyle = col; c.lineWidth = 1.8;
    c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = isHead ? '#ffcf6a' : (hit ? '#e5f9ff' : 'rgba(190,230,250,.68)'); c.lineWidth = hit ? 2.5 : 1.3;
    c.beginPath(); c.arc(0, 0, 27 + Math.sin(frame * .11) * 2.3, 0, Math.PI * 2); c.stroke();
    c.globalAlpha = .95; c.strokeStyle = col; c.lineWidth = 1.5;
    for (var k = 0; k < 4; k++) {
      var an = k * Math.PI / 2 + Math.PI / 4;
      c.beginPath(); c.moveTo(Math.cos(an) * 30, Math.sin(an) * 30); c.lineTo(Math.cos(an) * 38, Math.sin(an) * 38); c.stroke();
      c.beginPath(); c.moveTo(Math.cos(an) * 46, Math.sin(an) * 46); c.lineTo(Math.cos(an) * 53, Math.sin(an) * 53); c.stroke();
    }
    for (var k2 = 0; k2 < 4; k2++) {
      var an2 = k2 * Math.PI / 2, r0 = 33, r1 = 50;
      c.beginPath(); c.moveTo(Math.cos(an2) * r0, Math.sin(an2) * r0); c.lineTo(Math.cos(an2) * r1, Math.sin(an2) * r1); c.stroke();
    }
    c.strokeStyle = 'rgba(211,240,255,.62)'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(0, 0, 21, frame * .06, frame * .06 + 1.05); c.stroke();
    c.beginPath(); c.arc(0, 0, 21, frame * .06 + Math.PI, frame * .06 + Math.PI + 1.05); c.stroke();
    c.fillStyle = isHead ? '#ffe2a0' : (hit ? '#ffffff' : 'rgba(230,248,255,.72)');
    c.beginPath(); c.arc(0, 0, hit ? 3.5 : 1.7, 0, Math.PI * 2); c.fill();
    if (hit) {
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = isHead ? '#ffd782' : '#dff8ff'; c.font = '700 10px "Microsoft YaHei"'; c.textAlign = 'center';
      c.fillText(isHead ? '头 部' : '躯 干', 0, -34);
      if (isHead) { c.strokeStyle = 'rgba(255,212,128,.88)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 26, 0, Math.PI * 2); c.stroke(); }
    }
    c.restore();
  }
}

var simoDomainBg = null;
function simoBuildDomainBg() {
  var c = document.createElement('canvas'); c.width = W; c.height = H;
  var g = c.getContext('2d'), i, x, y;
  var sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#04101e'); sky.addColorStop(.32, '#103049'); sky.addColorStop(.64, '#4b829e'); sky.addColorStop(.80, '#a6d5e4'); sky.addColorStop(1, '#d6eef5');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (i = 0; i < 100; i++) { x = (i * 149.2 + 37) % W; y = (i * 61.7) % (H * .5); g.fillStyle = 'rgba(215,245,255,' + (.12 + (i % 5) * .08) + ')'; g.fillRect(x, y, (i % 7 === 0) ? 2 : 1, (i % 7 === 0) ? 2 : 1); }
  var mx = W * .81, my = H * .20;
  var mg = g.createRadialGradient(mx, my, 8, mx, my, 250);
  mg.addColorStop(0, 'rgba(223,248,255,.66)'); mg.addColorStop(.23, 'rgba(146,217,249,.25)'); mg.addColorStop(1, 'rgba(110,190,235,0)');
  g.fillStyle = mg; g.fillRect(0, 0, W, H);
  g.fillStyle = '#e4f6ff'; g.beginPath(); g.arc(mx, my, 46, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(146,192,218,.36)'; g.beginPath(); g.arc(mx - 15, my - 8, 10, 0, Math.PI * 2); g.arc(mx + 12, my + 12, 12, 0, Math.PI * 2); g.arc(mx + 8, my - 17, 5, 0, Math.PI * 2); g.fill();
  g.save(); g.globalCompositeOperation = 'lighter';
  for (i = 0; i < 5; i++) {
    var ay = 66 + i * 20;
    var ag = g.createLinearGradient(0, ay, 0, ay + 170);
    ag.addColorStop(0, 'rgba(105,247,225,0)'); ag.addColorStop(.42, i % 2 ? 'rgba(111,244,218,.14)' : 'rgba(119,180,255,.14)'); ag.addColorStop(1, 'rgba(140,210,255,0)');
    g.fillStyle = ag; g.beginPath(); g.moveTo(-30, ay + 70);
    g.bezierCurveTo(W * .2, ay - 20, W * .38, ay + 92, W * .56, ay + 30);
    g.bezierCurveTo(W * .67, ay - 4, W * .84, ay + 98, W + 30, ay + 32);
    g.lineTo(W + 30, ay + 112); g.bezierCurveTo(W * .8, ay + 150, W * .62, ay + 64, W * .45, ay + 112);
    g.bezierCurveTo(W * .28, ay + 148, W * .16, ay + 60, -30, ay + 142); g.closePath(); g.fill();
  }
  g.restore();
  function ridge(base, amp, col, off, freq) {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, H);
    for (var xx = 0; xx <= W; xx += 6) {
      var yy = base - Math.abs(Math.sin((xx + off) * .004 * freq)) * amp - Math.sin((xx + off) * .012 * freq) * amp * .33;
      g.lineTo(xx, yy);
    }
    g.lineTo(W, H); g.closePath(); g.fill();
  }
  ridge(H * .67, 122, '#173b54', 86, 1);
  ridge(H * .70, 92, '#255a76', 290, 1.5);
  ridge(H * .745, 70, '#37708d', 520, 2.1);
  g.save(); g.globalAlpha = .35; g.strokeStyle = '#c1e3ef'; g.lineWidth = 2;
  for (i = 0; i < 16; i++) { x = (i * 77 + 20) % W; y = H * .60 - (i % 4) * 9; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 18, y + 30); g.lineTo(x + 39, y + 28); g.stroke(); }
  g.restore();
  function pine(px, py, hh, dark, snow) {
    g.fillStyle = '#102d3c'; g.fillRect(px - 2, py - hh * .15, 4, hh * .22);
    for (var lay = 0; lay < 4; lay++) {
      var ww = hh * (.22 + lay * .055), yy2 = py - hh * (.22 + lay * .2);
      g.fillStyle = dark; g.beginPath(); g.moveTo(px, yy2 - hh * .26); g.lineTo(px - ww, yy2); g.lineTo(px + ww, yy2); g.closePath(); g.fill();
      if (snow) { g.strokeStyle = 'rgba(203,232,243,.62)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(px, yy2 - hh * .255); g.lineTo(px + ww * .74, yy2 - 1); g.stroke(); }
    }
  }
  for (i = 0; i < 42; i++) { x = -12 + i * 24 + (i % 3) * 5; y = H * .745 - (i % 4) * 3; pine(x, y, 46 + (i * 29) % 52, i % 2 ? '#0e2b3d' : '#113449', i % 3 === 0); }
  var snow = g.createLinearGradient(0, H * .74, 0, H);
  snow.addColorStop(0, 'rgba(189,229,245,0)'); snow.addColorStop(.1, '#bddff0'); snow.addColorStop(.5, '#7fb6d1'); snow.addColorStop(1, '#365f7b');
  g.fillStyle = snow; g.fillRect(0, H * .74, W, H * .26);
  g.beginPath(); g.moveTo(0, H * .81); g.bezierCurveTo(W * .23, H * .76, W * .37, H * .82, W * .53, H * .80); g.bezierCurveTo(W * .69, H * .78, W * .86, H * .845, W, H * .80); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); g.fillStyle = 'rgba(207,236,247,.43)'; g.fill();
  g.strokeStyle = 'rgba(225,246,255,.30)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, H * .80); g.bezierCurveTo(W * .22, H * .76, W * .37, H * .83, W * .53, H * .80); g.bezierCurveTo(W * .70, H * .78, W * .88, H * .845, W, H * .80); g.stroke();
  g.strokeStyle = 'rgba(20,59,82,.30)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, H * .815); g.bezierCurveTo(W * .22, H * .78, W * .37, H * .845, W * .53, H * .815); g.bezierCurveTo(W * .7, H * .79, W * .86, H * .862, W, H * .82); g.stroke();
  function birch(px, wb, hh) {
    g.save();
    g.fillStyle = '#d7e8ef'; g.beginPath(); g.moveTo(px - wb, H); g.lineTo(px - wb * .62, H - hh); g.lineTo(px + wb * .58, H - hh); g.lineTo(px + wb, H); g.closePath(); g.fill();
    g.fillStyle = 'rgba(30,52,66,.78)';
    for (var k = 0; k < 13; k++) { var yy3 = H - hh * (.04 + k * .072); g.fillRect(px - wb * .68 + (k % 3) * wb * .32, yy3, wb * (k % 2 ? .45 : .23), 2 + (k % 3)); }
    g.strokeStyle = '#d7e8ef'; g.lineWidth = wb * .2; g.lineCap = 'round';
    for (var j = 0; j < 4; j++) { var by = H - hh * (.58 + j * .13); g.beginPath(); g.moveTo(px + (j % 2 ? wb * .25 : -wb * .2), by); g.lineTo(px + (j % 2 ? 1 : -1) * (wb * 1.8 + j * 4), by - 30 - j * 8); g.stroke(); }
    g.restore();
  }
  birch(52, 12, 480); birch(W - 42, 15, 520); birch(132, 4, 320); birch(W - 112, 5, 356);
  var fg = g.createLinearGradient(0, H - 70, 0, H); fg.addColorStop(0, 'rgba(8,26,41,0)'); fg.addColorStop(1, 'rgba(4,19,32,.64)'); g.fillStyle = fg; g.fillRect(0, H - 70, W, 70);
  return c;
}
window.simoDrawDomain = function(dom) {
  if (typeof ctx === 'undefined' || !ctx) return;
  try { if (!simoDomainBg) simoDomainBg = simoBuildDomainBg(); } catch (e) {}
  var t = (dom && dom.t) || 0, dur = (dom && dom.dur) || 600, i;
  var vis = Math.min(1, t / 14, Math.max(0, (dur - t) / 16));
  ctx.save(); ctx.globalAlpha = Math.max(.05, vis);
  if (simoDomainBg) ctx.drawImage(simoDomainBg, 0, 0, W, H);
  else { ctx.fillStyle = '#0d2c43'; ctx.fillRect(0, 0, W, H); }
  ctx.globalAlpha = 1;
  var vg = ctx.createRadialGradient(W / 2, H * .46, H * .18, W / 2, H * .5, W * .72);
  vg.addColorStop(0, 'rgba(214,244,255,.08)'); vg.addColorStop(.65, 'rgba(96,165,206,.03)'); vg.addColorStop(1, 'rgba(5,17,31,.46)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (i = 0; i < 70; i++) {
    var sp = .7 + (i % 5) * .25;
    var xx = ((i * 97.3 + t * sp * 2.4) % (W + 60)) - 30;
    var yy4 = ((i * 61.7 + t * sp * 1.8) % (H + 20)) - 10;
    var ll = 6 + (i % 4) * 3;
    ctx.strokeStyle = 'rgba(230,249,255,' + (.10 + (i % 7) * .035) + ')'; ctx.lineWidth = 1 + (i % 3) * .4;
    ctx.beginPath(); ctx.moveTo(xx, yy4); ctx.lineTo(xx - ll * .45, yy4 + ll); ctx.stroke();
  }
  ctx.restore();
  for (i = 0; i < 5; i++) simoSnowflake(ctx, 60 + i * 210 + Math.sin(t * .008 + i) * 40, 90 + (i % 3) * 138 + Math.cos(t * .012 + i) * 22, 8 + (i % 3) * 5, t * .006 + i, .12, '#eaf9ff');
  if (t < 26) { var fa = 1 - t / 26; var fg2 = ctx.createRadialGradient(W / 2, H * .5, 0, W / 2, H * .5, W * .7); fg2.addColorStop(0, 'rgba(235,250,255,' + (fa * .55) + ')'); fg2.addColorStop(1, 'rgba(177,220,255,0)'); ctx.fillStyle = fg2; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
};
window.simoDrawHud = function(){
  if (typeof ctx === 'undefined' || !ctx) return;
  var p = null;
  try { p = (typeof A !== 'undefined' && A) ? A : gojo; } catch (e) { return; }
  if (!p || p.key !== 'simo' || !p._simo) return;
  var st = p._simo, storm = st.stormUntil > frame, TAU = Math.PI * 2;
  if (storm) {
    ctx.save();
    var vg = ctx.createRadialGradient(W / 2, H * .47, H * .22, W / 2, H * .5, H * .80);
    vg.addColorStop(0, 'rgba(170,220,255,0)'); vg.addColorStop(.68, 'rgba(150,205,255,.045)'); vg.addColorStop(1, 'rgba(185,226,255,.22)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (var i = 0; i < simoSnow.length; i++) {
      var s = simoSnow[i];
      var sx = ((s.x * W - frame * s.v * 1.45) % W + W) % W;
      var sy = ((s.y * H + frame * s.v * 2.25) % H + H) % H;
      ctx.strokeStyle = 'rgba(236,250,255,' + (.24 + .30 * s.s) + ')'; ctx.lineWidth = 1.1 + s.s * .6;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 13 * s.s, sy + 22 * s.s); ctx.stroke();
    }
    for (var k = 0; k < 6; k++) {
      simoSnowflake(ctx, W * (.08 + .18 * k) + Math.sin(frame * .01 + k) * 34, H * (.18 + .14 * (k % 3)) + Math.cos(frame * .012 + k) * 18,
        12 + (k % 3) * 5, frame * .004 * (k % 2 ? -1 : 1) + k, .16, '#f0fbff');
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(231,248,255,.15)'; ctx.lineWidth = 1.2;
    for (var gk = 0; gk < 7; gk++) {
      var gy = (gk * 79 + frame * 4.2) % (H + 40) - 20;
      ctx.beginPath(); ctx.moveTo(W + 10, gy); ctx.bezierCurveTo(W * .76, gy - 18, W * .55, gy + 22, W * .28, gy + 8); ctx.stroke();
    }
    ctx.restore();
  }
  // 雪隐状态改由血条下的充能条显示（simoStatusGauge）；此处仅保留冬将军全屏风雪。
};

/* ---------- 数据/入口注册 ---------- */
(function registerSimo(){
  if (CHARS.simo) return;
  CHARS.simo = {
    name: '西蒙海耶', tag: '白色死神', hp: 1000, speed: 4.9, jumps: 3, color: '#d8e8f3',
    passive: '被动「白色死神」：120px 外伤害 +60%。站定 0.4 秒进入「雪隐」并获 0.2 秒无敌，下一发伤害 ×2，脱隐后仍保留一次伏击；受击后 0.5 秒内不能再次隐身。领域内站定只需 0.2 秒。',
    skills: {
      atk: { name: '莫辛-纳甘', cd: 24, desc: '27伤害，射程700，弹速36，可额外穿透2名敌人；85px 内改为 50伤害刺刀并重推。领域「凛冬将至」中改为狙杀：光点对准身体 120、头部 240，均吃伏击×2（并消耗伏击）。' },
      q: { name: '屏息', cd: 240, desc: '架枪 0.45 秒，沿白线贯穿所有敌人，造成 160 伤害，并可击落弹道上的敌方飞行道具' },
      e: { name: '雪地诱饵', cd: 300, desc: '留下 4 秒持枪雪人并反向滑退 220px，施放时获得 0.4 秒无敌；雪人可阻挡 3 次敌方飞行道具，破裂后 180px 内 100 伤害并减速 40% 2 秒' },
      f: { name: '雪原回响', cd: 720, desc: '7 秒内每次 J / Q 开枪，0.4 秒后从同一弹道再射出一发 80% 伤害的回响弹；回响弹不会再次触发' },
      r: { name: '领域展开·凛冬将至', cd: 1500, desc: '展开雪地森林领域 10 秒，可参与领域对拼。瞄准镜每 1.5 秒扫向敌人（头部停留缩短 30%），普通攻击变为狙杀：光点对准身体 120、头部 240，可吃「雪隐」伏击×2（会消耗伏击）' },
      blink: { name: '雪步', cd: 90, desc: '横向闪身 230px 并短暂无敌' }
    },
    win: { t: '白色死神', s: '「目标已清除。」' },
    lose: { t: '雪原寂静', s: '「……看不见他。」' },
    lose2: { t: '死神陨落', s: '「下次……我会藏得更好。」' }
  };
  PANEL.simo = {
    passive: '「雪距」120px 外伤害 +60%。站定 0.4 秒进入「雪隐」并获 0.2 秒短暂无敌，下一发伤害 ×2，脱隐后仍保留一次伏击；受击后 0.5 秒内不能再次隐身。领域「凛冬将至」内站定只需 0.2 秒。',
    q: '按住蓄力 0.45 秒，白线贯穿整条弹道上的所有敌人，造成 160 基础伤害；还能击落弹道上的敌方飞行道具。',
    e: '原地留下 4 秒雪人诱饵并向后滑退 220px，施放时获得 0.4 秒无敌。诱饵可阻挡 3 次敌方飞行道具，破裂时对 180px 内敌人造成 100 伤害并减速 40% 2 秒。',
    f: '「雪原回响」：7 秒内每次 J / Q 开枪，0.4 秒后再从同一弹道射出一发 80% 伤害的回响弹；回响弹不会递归。',
    r: '「领域展开·凛冬将至」：雪地森林领域持续 10 秒，冷却 25 秒，可参与领域对拼。瞄准镜从中央出现，每 1.5 秒极速移向对手，头部停留时间缩短 30%；领域内普通攻击变为狙杀，光点对准身体 120 伤害、对准头部 240 伤害；狙杀同样可吃「雪隐」伏击加成 ×2（并消耗）。',
    atk: '27 伤害，射程 700，可穿透 2 名额外目标；85px 内自动刺刀（50 伤害并重推）。领域展开中变为狙杀：中身 120 / 爆头 240，可吃「雪隐」伏击×2（并消耗）。',
    blink: '雪步：横向闪避 230px，短暂无敌；离开雪隐会保留一次伏击机会。'
  };
  J_DMG.simo = 27;
  SKILL.simo = { atk: window.simoJ, q: window.simoQ, e: window.simoE, f: window.simoF, r: window.simoR, blink: window.simoBlink };
  CHAR_OPERATION_DIFFICULTY.simo = 4;
  BW_RANGE.simo = 650;
  BW_KEYS.push('simo');
  BW_KARD.simo = 'simo';
  if (!CHAR_RAIL_ORDER.includes('simo')) CHAR_RAIL_ORDER.push('simo');
  CHAR_FACTIONS.push({ name: '雪原', keys: ['simo'] });
  if (!RIG.CHARS.simo) {
    var base = RIG.CHARS.gojo || RIG.CHARS.yuki || RIG.CHARS.choso || {};
    try { RIG.CHARS.simo = Object.assign({}, base); } catch (e) { RIG.CHARS.simo = { name: '西蒙海耶', hair: '#e4edf4', hairDark: '#9bb0c2', cloth: '#dce9f3', clothDark: '#9db5ca', lower: '#3b5064', atk: 'punch', outfit: 'simo' }; }
    RIG.CHARS.simo.name = '西蒙海耶';
    RIG.CHARS.simo.hair = '#e4edf4';
    RIG.CHARS.simo.hairDark = '#9bb0c2';
    RIG.CHARS.simo.cloth = '#dce9f3';
    RIG.CHARS.simo.clothDark = '#9db5ca';
    RIG.CHARS.simo.lower = '#3b5064';
    RIG.CHARS.simo.accent = '#9ed5f2';
    RIG.CHARS.simo.atk = 'punch';
    RIG.CHARS.simo.outfit = 'simo';
    RIG.CHARS.simo.gameScale = 1.02;
  }
  try { buildCharButtons(); } catch (e) {}
})();

/* 西蒙海耶专属主题曲：并入角色专属曲表（默认「角色专属」音乐模式下生效，可随回放/切换）。 */
try {
  var __simoBgIdx = BGM_SONGS.length;
  BGM_SONGS.push({ label: 'HEAVENLY JUMPSTYLE', artist: 'XFinds', owner: '西蒙海耶', id: '' });
  BGM_FILES.push('bgm/simo');
  BGM_EXTS.push('.wav');
  BGM_CHAR_SONG.simo = __simoBgIdx;
  bgmBad[__simoBgIdx + ':0'] = 1; bgmBad[__simoBgIdx + ':1'] = 1; bgmBad[__simoBgIdx + ':2'] = 1;
} catch (e) {}

/* 结算分享卡：补上西蒙海耶的立绘，与 SHARE_BG_URLS/SHARE_SKINS 下标保持对齐。 */
try {
  if (SHARE_BG_URLS.indexOf('kard/simo.jpg') < 0) {
    SHARE_BG_URLS.push('kard/simo.jpg');
    SHARE_SKINS.push({ accent: '#a7d7ec', title: '#e5faff', zoom: 1, cx: .5, cy: .5 });
  }
} catch (e) {}

/* ---------- 九十九由基 / 乙骨忧太 专属强化开关 UI ---------- */
function simoSyncButton(){
  var on = !!(window.yukiBuffOn && window.yukiBuffOn());
  var qb = document.getElementById('yukiBuffQuick');
  if (qb) {
    qb.style.display = (typeof charKey !== 'undefined' && charKey === 'yuki') ? 'block' : 'none';
    qb.textContent = on ? '强化 ON · ×1.7 · 3秒盾' : '强化 OFF · 原版';
    qb.setAttribute('aria-pressed', String(on));
  }
  var sb = document.getElementById('yukiBuffBtn');
  if (sb) {
    sb.textContent = on ? '强化：开启（×1.7 · 3秒盾）' : '强化：关闭（原版）';
    sb.setAttribute('aria-pressed', String(on));
  }
  var onT = !!(window.yutaBuffOn && window.yutaBuffOn());
  var qt = document.getElementById('yutaBuffQuick');
  if (qt) {
    qt.style.display = (typeof charKey !== 'undefined' && charKey === 'yuta') ? 'block' : 'none';
    qt.textContent = onT ? '强化 ON · 袈裟斩6s · 天梯瞬发' : '强化 OFF · 原版';
    qt.setAttribute('aria-pressed', String(onT));
  }
  var sbt = document.getElementById('yutaBuffBtn');
  if (sbt) {
    sbt.textContent = onT ? '强化：开启（点击关闭）' : '强化：关闭（点击开启）';
    sbt.setAttribute('aria-pressed', String(onT));
  }
  var onU = !!(window.yujiBuffOn && window.yujiBuffOn());
  var qu = document.getElementById('yujiBuffQuick');
  if (qu) {
    qu.style.display = (typeof charKey !== 'undefined' && charKey === 'yuji') ? 'block' : 'none';
    qu.textContent = onU ? '强化 ON · 黑闪2.5× · 二段冲拳 · 三连穿血' : '强化 OFF · 原版';
    qu.setAttribute('aria-pressed', String(onU));
  }
  var sbu = document.getElementById('yujiBuffBtn');
  if (sbu) {
    sbu.textContent = onU ? '强化：开启（点击关闭）' : '强化：关闭（点击开启）';
    sbu.setAttribute('aria-pressed', String(onU));
  }
  var onG = !!(window.gojoBuffOn && window.gojoBuffOn());
  var qg = document.getElementById('gojoBuffQuick');
  if (qg) {
    qg.style.display = (typeof charKey !== 'undefined' && charKey === 'gojo') ? 'block' : 'none';
    qg.textContent = onG ? '强化 ON · Q吸弹 · 茈500范围+50% · 领域12秒' : '强化 OFF · 原版';
    qg.setAttribute('aria-pressed', String(onG));
  }
  var sbg = document.getElementById('gojoBuffBtn');
  if (sbg) {
    sbg.textContent = onG ? '强化：开启（点击关闭）' : '强化：关闭（点击开启）';
    sbg.setAttribute('aria-pressed', String(onG));
  }
}
window.simoSyncYukiUI = simoSyncButton;
window.toggleYukiBuff = function(force){
  yukiBuff = (typeof force === 'boolean') ? force : !yukiBuff;
  try { localStorage.setItem(YUKI_BUFF_KEY, yukiBuff ? '1' : '0'); } catch (e) {}
  simoApplyYukiRecharge();
  simoSyncButton();
  try { if (typeof renderPanel === 'function' && typeof charKey !== 'undefined') renderPanel(charKey, true); } catch (e) {}
  simoSyncButton();
};
window.toggleYutaBuff = function(force){
  yutaBuff = (typeof force === 'boolean') ? force : !yutaBuff;
  try { localStorage.setItem(YUTA_BUFF_KEY, yutaBuff ? '1' : '0'); } catch (e) {}
  simoApplyYutaBuff();
  simoSyncButton();
  try { if (typeof renderPanel === 'function' && typeof charKey !== 'undefined') renderPanel(charKey, true); } catch (e) {}
  simoSyncButton();
};
window.toggleYujiBuff = function(force){
  yujiBuff = (typeof force === 'boolean') ? force : !yujiBuff;
  try { localStorage.setItem(YUJI_BUFF_KEY, yujiBuff ? '1' : '0'); } catch (e) {}
  simoApplyYujiBuff();
  simoSyncButton();
  try { if (typeof renderPanel === 'function' && typeof charKey !== 'undefined') renderPanel(charKey, true); } catch (e) {}
  simoSyncButton();
};
window.toggleGojoBuff = function(force){
  gojoBuff = (typeof force === 'boolean') ? force : !gojoBuff;
  try { localStorage.setItem(GOJO_BUFF_KEY, gojoBuff ? '1' : '0'); } catch (e) {}
  simoApplyGojoBuff();
  simoSyncButton();
  try { if (typeof renderPanel === 'function' && typeof charKey !== 'undefined') renderPanel(charKey, true); } catch (e) {}
  simoSyncButton();
};

(function initSimoUI(){
  var prof = document.querySelector('#start .sel-prof');
  if (prof && !document.getElementById('yukiBuffQuick')) {
    var qb = document.createElement('button');
    qb.id = 'yukiBuffQuick'; qb.type = 'button';
    qb.title = '九十九由基专属强化：伤害 ×1.7，凰轮庇护每 3 秒自动充能';
    qb.onclick = function(){ window.toggleYukiBuff(); };
    qb.style.cssText = 'display:none;position:absolute;right:14px;top:24px;z-index:7;border:1px solid #ffd76a;background:#211a31dd;color:#ffd76a;font:700 10px/1.25 Microsoft YaHei,sans-serif;letter-spacing:.02em;padding:4px 8px;cursor:pointer;border-radius:2px';
    prof.appendChild(qb);
  }
  if (prof && !document.getElementById('yutaBuffQuick')) {
    var qt = document.createElement('button');
    qt.id = 'yutaBuffQuick'; qt.type = 'button';
    qt.title = '乙骨忧太专属强化：袈裟斩 6 秒 / 伤害 150 / 命中刷新 Q 并储术 / F 冷却减半 / 所有术式瞬发 / 纯爱大炮 +30%';
    qt.onclick = function(){ window.toggleYutaBuff(); };
    qt.style.cssText = 'display:none;position:absolute;right:14px;top:24px;z-index:7;border:1px solid #a8d8ff;background:#211a31dd;color:#cfe6ff;font:700 10px/1.25 Microsoft YaHei,sans-serif;letter-spacing:.02em;padding:4px 8px;cursor:pointer;border-radius:2px';
    prof.appendChild(qt);
  }
  if (prof && !document.getElementById('yujiBuffQuick')) {
    var qu = document.createElement('button');
    qu.id = 'yujiBuffQuick'; qu.type = 'button';
    qu.title = '虎杖悠仁专属强化：黑闪×2.5 / 领域完美+3% / Q二段冲拳半程 / E三连高速穿血 / F消弹+前摇减半+伤害360';
    qu.onclick = function(){ window.toggleYujiBuff(); };
    qu.style.cssText = 'display:none;position:absolute;right:14px;top:24px;z-index:7;border:1px solid #ffb5b5;background:#211a31dd;color:#ffd7d7;font:700 10px/1.25 Microsoft YaHei,sans-serif;letter-spacing:.02em;padding:4px 8px;cursor:pointer;border-radius:2px';
    prof.appendChild(qu);
  }
  if (prof && !document.getElementById('gojoBuffQuick')) {
    var qg = document.createElement('button');
    qg.id = 'gojoBuffQuick'; qg.type = 'button';
    qg.title = '五条悟专属强化：Q引力/范围+50%并吸引敌方飞行物 / E 200 / 茈500范围+50% / F 450 / 无下限充能×2 / 无量空处12秒';
    qg.onclick = function(){ window.toggleGojoBuff(); };
    qg.style.cssText = 'display:none;position:absolute;right:14px;top:24px;z-index:7;border:1px solid #9fd8ff;background:#211a31dd;color:#dcefff;font:700 10px/1.25 Microsoft YaHei,sans-serif;letter-spacing:.02em;padding:4px 8px;cursor:pointer;border-radius:2px';
    prof.appendChild(qg);
  }
  var s = document.createElement('style');
  s.textContent = '#yukiBuffQuick:hover,#yutaBuffQuick:hover,#yujiBuffQuick:hover,#gojoBuffQuick:hover{background:#3b2f52ee!important}#yukiBuffQuick[aria-pressed="true"]{color:#fff3bd;border-color:#ffe7a6}#yutaBuffQuick[aria-pressed="true"]{color:#e8f6ff;border-color:#bfe4ff}#yujiBuffQuick[aria-pressed="true"]{color:#ffe2e2;border-color:#ffb5b5}#gojoBuffQuick[aria-pressed="true"]{color:#f0fbff;border-color:#9fd8ff}#yukiBuffBtn[aria-pressed="true"],#yutaBuffBtn[aria-pressed="true"],#yujiBuffBtn[aria-pressed="true"],#gojoBuffBtn[aria-pressed="true"]{background:rgba(255,215,106,.18)!important}#yukiBuffBtn[aria-pressed="false"],#yutaBuffBtn[aria-pressed="false"],#yujiBuffBtn[aria-pressed="false"],#gojoBuffBtn[aria-pressed="false"]{opacity:.8}';
  document.head.appendChild(s);
  var orig = window.renderPanel;
  if (typeof orig === 'function' && !orig.__simoWrapped) {
    var wrapped = function(k, noAnim){ var r = orig.apply(this, arguments); simoSyncButton(); return r; };
    wrapped.__simoWrapped = true;
    window.renderPanel = wrapped;
  }
  if (typeof window.resetKeys === 'function' && !window.resetKeys.__simoWrapped) {
    var rk = window.resetKeys;
    var rkw = function(){ var r = rk.apply(this, arguments); simoSyncButton(); return r; };
    rkw.__simoWrapped = true;
    window.resetKeys = rkw;
  }
  simoSyncButton();
  try { if (typeof renderPanel === 'function' && typeof charKey !== 'undefined') renderPanel(charKey, true); } catch (e) {}
})();

})();

