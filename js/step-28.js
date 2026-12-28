
/* 新宿决战 · 局域网直连（WebRTC DataChannel）
   ------------------------------------------------------------------
   局域网房间里，服务器只做两件事：列出房间、转交一次握手（offer / answer / ICE 候选，几 KB）。
   之后对局的输入、校验全部在两台设备之间直接传，不经过服务器：
     · iceServers 为空 —— 不用 STUN / TURN，只收集本机局域网地址，连接只可能走局域网内部
     · 通道 ordered + reliable：锁步输入不能丢、不能乱序
   房主（A）发起 offer，客机（B）应答。直连没打通（路由器开了 AP 隔离、访客 Wi-Fi 等）时
   netSend 自动退回服务器中转，界面上标出「服务器中转」，并定时重试直连。

   重连（局域网对局服务器没有输入日志）：
     · 刷新页面的一方发 lanHello{fresh:true}，对手把「开局以来双方的全部输入」分片传回（lanLog），
       刷新方照服务器重连那套从头重演追帧（netResumeFromLog）。
     · 双方都没刷新（只是断了一下）：互发 lanHello{fresh:false}，各自把最近的本方输入补发一遍。 */
'use strict';

const LAN = {
  pc: null, dc: null, gen: 0, rtt: null, pending: [], retryTimer: 0, openTimer: 0, tries: 0,
  failed: false, pingAt: 0, chunks: null, helloTimer: 0, awaitStart: null,
};
const LAN_CONNECT_TIMEOUT_MS = 8000;
const LAN_CHUNK = 5000;

function lanOpen() { return !!(LAN.dc && LAN.dc.readyState === 'open'); }
function lanRoom() { return ROOM.mode === 'lan' && !!ROOM.channel; }
function lanSupported() { return typeof RTCPeerConnection === 'function'; }

/* 发给服务器（握手、开局登记等），不走直连 */
function netSendServer(message) {
  if (!ROOM.channel || ROOM.channel.readyState !== WebSocket.OPEN) return false;
  ROOM.channel.send(JSON.stringify({ match: ROOM.match, ...message }));
  return true;
}
function lanSend(message) {
  if (!lanOpen()) return false;
  try { LAN.dc.send(JSON.stringify(message)); return true; } catch (e) { return false; }
}

function lanTeardown() {
  clearTimeout(LAN.retryTimer);
  clearTimeout(LAN.openTimer);
  clearInterval(LAN.helloTimer);
  LAN.retryTimer = LAN.openTimer = LAN.helloTimer = 0;
  const { pc, dc } = LAN;
  LAN.pc = LAN.dc = null;
  LAN.pending = [];
  if (dc) { dc.onopen = dc.onclose = dc.onmessage = null; try { dc.close(); } catch (e) {} }
  if (pc) { pc.onicecandidate = pc.ondatachannel = pc.onconnectionstatechange = null; try { pc.close(); } catch (e) {} }
}
/* 离开房间时彻底复位 */
function lanReset() {
  lanTeardown();
  LAN.rtt = null;
  LAN.failed = false;
  LAN.tries = 0;
  LAN.chunks = null;
  LAN.awaitStart = null;
}

function lanNewPeer() {
  const pc = new RTCPeerConnection({ iceServers: [] });
  const gen = LAN.gen;
  pc.onicecandidate = event => {
    if (!event.candidate || LAN.pc !== pc) return;
    const c = event.candidate;
    netSendServer({ t: 'rtc', kind: 'cand', gen, cand: c.candidate, mid: c.sdpMid || '', idx: c.sdpMLineIndex || 0 });
  };
  pc.onconnectionstatechange = () => {
    if (LAN.pc !== pc) return;
    if (pc.connectionState === 'failed') lanLost('failed');
  };
  return pc;
}
function lanBindChannel(dc) {
  LAN.dc = dc;
  dc.onopen = () => {
    if (LAN.dc !== dc) return;
    clearTimeout(LAN.openTimer);
    LAN.failed = false;
    LAN.tries = 0;
    lanPing();
    syncFriendLatency();
    lanLinkChanged();
    // 对局中重新接通：互相报一下，必要时补帧 / 传日志
    if (LAN.awaitStart || (NETG.on && ROOM.match)) lanSendHello();
  };
  dc.onclose = () => { if (LAN.dc === dc) lanLost('close'); };
  dc.onmessage = event => {
    if (LAN.dc !== dc) return;
    let msg;
    try { msg = JSON.parse(event.data); } catch (e) { return; }
    if (!msg || typeof msg !== 'object') return;
    if (msg.t === 'lping') { lanSend({ t: 'lpong', at: msg.at }); return; }
    if (msg.t === 'lpong') {
      const rtt = performance.now() - msg.at;
      if (rtt >= 0 && rtt < 5000) LAN.rtt = LAN.rtt === null ? rtt : LAN.rtt * 0.7 + rtt * 0.3;
      syncFriendLatency();
      return;
    }
    msg.from = ROOM.peer;              // 直连上只有对手，补上来源，复用同一套消息处理
    receiveFriendMessage(msg);
  };
}
function lanPing() { lanSend({ t: 'lping', at: performance.now() }); }

/* 房主发起（或重新发起）直连 */
function lanStart() {
  if (!lanRoom() || ROOM.side !== 'A' || !lanSupported()) {
    if (lanRoom() && !lanSupported()) { LAN.failed = true; lanLinkChanged(); }
    return;
  }
  lanTeardown();
  LAN.gen++;
  LAN.tries++;
  let pc;
  try {
    pc = lanNewPeer();
    LAN.pc = pc;
    lanBindChannel(pc.createDataChannel('xxjz', { ordered: true }));
  } catch (e) { lanLost('unsupported'); return; }
  const gen = LAN.gen;
  pc.createOffer()
    .then(offer => pc.setLocalDescription(offer))
    .then(() => { if (LAN.pc === pc) netSendServer({ t: 'rtc', kind: 'offer', gen, sdp: pc.localDescription.sdp }); })
    .catch(() => { if (LAN.pc === pc) lanLost('offer'); });
  LAN.openTimer = setTimeout(() => { if (LAN.pc === pc && !lanOpen()) lanLost('timeout'); }, LAN_CONNECT_TIMEOUT_MS);
}
/* 直连断了 / 没打通：标记为「中转」，房主过一会儿重试（5 → 10 → 20 → 30 秒） */
function lanLost(why) {
  const wasOpen = lanOpen();
  lanTeardown();
  LAN.failed = true;
  LAN.rtt = null;
  syncFriendLatency();
  lanLinkChanged();
  // 断开瞬间还在路上的输入可能丢了：立刻经服务器补发一遍最近的本方输入
  if (wasOpen && NETG.on && ROOM.match) netResendRecent();
  if (!lanRoom() || !ROOM.peer) return;
  if (ROOM.side === 'A') {
    const wait = Math.min(30000, 5000 * 2 ** Math.max(0, LAN.tries - 1));
    LAN.retryTimer = setTimeout(() => { if (lanRoom() && ROOM.peer && !lanOpen()) lanStart(); }, wait);
  }
  if (LAN.awaitStart) lanStartHelloLoop();
  LAN.lastLost = why;
}

/* 握手信令（经服务器转交） */
async function lanOnSignal(msg) {
  if (!lanRoom() || !lanSupported()) return;
  try {
    if (msg.kind === 'offer' && ROOM.side === 'B') {
      lanTeardown();
      LAN.gen = msg.gen;
      const pc = lanNewPeer();
      LAN.pc = pc;
      pc.ondatachannel = event => { if (LAN.pc === pc) lanBindChannel(event.channel); };
      await pc.setRemoteDescription({ type: 'offer', sdp: msg.sdp });
      await lanFlushCandidates(pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      if (LAN.pc === pc) netSendServer({ t: 'rtc', kind: 'answer', gen: msg.gen, sdp: pc.localDescription.sdp });
      LAN.openTimer = setTimeout(() => { if (LAN.pc === pc && !lanOpen()) lanLost('timeout'); }, LAN_CONNECT_TIMEOUT_MS);
    } else if (msg.kind === 'answer' && ROOM.side === 'A' && LAN.pc && msg.gen === LAN.gen) {
      await LAN.pc.setRemoteDescription({ type: 'answer', sdp: msg.sdp });
      await lanFlushCandidates(LAN.pc);
    } else if (msg.kind === 'cand' && msg.gen === LAN.gen) {
      const cand = { candidate: msg.cand, sdpMid: msg.mid || null, sdpMLineIndex: msg.idx || 0 };
      if (LAN.pc && LAN.pc.remoteDescription) await LAN.pc.addIceCandidate(cand);
      else LAN.pending.push(cand);
    }
  } catch (e) {
    lanLost('signal');
  }
}
async function lanFlushCandidates(pc) {
  const list = LAN.pending.splice(0);
  for (const cand of list) { try { await pc.addIceCandidate(cand); } catch (e) {} }
}

/* 连接状态变化：刷新等待面板 / 对局内提示 */
function lanLinkChanged() {
  const view = document.getElementById('friendLinkState');
  if (!view) return;
  if (!lanRoom()) { view.hidden = true; return; }
  view.hidden = !ROOM.peer;
  view.classList.toggle('warn', !lanOpen());
  view.textContent = lanOpen() ? '✓ 已与对手直连（局域网内，不经过服务器）'
    : LAN.failed ? '⚠ 暂时没能直连（路由器可能开启了设备隔离），先经服务器中转，正在重试…'
    : '正在与对手建立局域网直连…';
}

// ---------- 局域网对局的重连 ----------
/* 本端已知的双方输入（与服务器日志同格式：下标 = 帧号，0 号帧占位） */
function lanLocalLogs() {
  const out = {};
  for (const [side, idx] of [['A', 0], ['B', 1]]) {
    const log = [0];
    for (let f = 1; ; f++) {
      let bits;
      if (f <= (NETG.rb ? NETG.rb.confirmed : battleFrame)) bits = NETG.log && NETG.log[f * 2 + idx];
      else if (NETG.buf[f] && NETG.buf[f][side]) bits = netEncodeInput(NETG.buf[f][side]);
      if (bits === undefined) break;
      log.push(bits);
    }
    out[side] = log;
  }
  return out;
}
function lanEncodeLog(log) {
  let bin = '';
  for (const v of log) bin += String.fromCharCode(v & 255, (v >> 8) & 255);
  return btoa(bin);
}
function lanSendHello() {
  const fresh = !!LAN.awaitStart;
  netSend({ t: 'lanHello', fresh, known: { A: 0, B: 0 } });
}
/* 刷新后的一方：直连没通也要能恢复 —— 每 3 秒（经直连或服务器）请求一次日志，直到收到 */
function lanStartHelloLoop() {
  clearInterval(LAN.helloTimer);
  lanSendHello();
  LAN.helloTimer = setInterval(() => {
    if (!LAN.awaitStart) { clearInterval(LAN.helloTimer); LAN.helloTimer = 0; return; }
    lanSendHello();
  }, 3000);
}
function lanOnHello(msg) {
  if (msg.fresh) {
    // 对手刷新了页面：把整局输入传过去（分片，每片 ≤ 5000 字符，直连或服务器都能过）
    if (!NETG.on || !ROOM.match) return;
    const logs = lanLocalLogs();
    const payload = JSON.stringify({ match: ROOM.match, a: lanEncodeLog(logs.A), b: lanEncodeLog(logs.B) });
    const n = Math.max(1, Math.ceil(payload.length / LAN_CHUNK));
    for (let i = 0; i < n; i++) netSend({ t: 'lanLog', i, n, d: payload.slice(i * LAN_CHUNK, (i + 1) * LAN_CHUNK) });
  } else if (NETG.on && ROOM.match) {
    netResendRecent();
  }
}
function lanOnLog(msg) {
  if (!LAN.awaitStart) return;
  if (!LAN.chunks || LAN.chunks.n !== msg.n) LAN.chunks = { n: msg.n, parts: [] };
  LAN.chunks.parts[msg.i] = msg.d;
  if (LAN.chunks.parts.filter(p => typeof p === 'string').length < msg.n) return;
  let data;
  try { data = JSON.parse(LAN.chunks.parts.join('')); } catch (e) { LAN.chunks = null; return; }
  LAN.chunks = null;
  const start = LAN.awaitStart;
  if (!data || data.match !== start.match) return;
  LAN.awaitStart = null;
  clearInterval(LAN.helloTimer);
  LAN.helloTimer = 0;
  netResumeFromLog(start, { A: netDecodeLog(data.a), B: netDecodeLog(data.b) });
}
/* 服务器的 resume 带 p2p:true（局域网对局）时由 netHandleResume 调用 */
function lanResume(msg, inPlace) {
  if (inPlace) {
    // 内存里的对局还在：直连若也断了，房主重新发起；补发最近的本方输入
    if (!lanOpen() && ROOM.side === 'A' && msg.peerOnline) lanStart();
    netResendRecent();
    NETG.resumes = (NETG.resumes || 0) + 1;
    NETG.lastResume = { kind: 'inPlace', frame: battleFrame, resent: -1, lan: true };
    setNetNotice('已重新连接', 2000);
    return;
  }
  // 刷新了页面：等对手把日志传过来
  LAN.awaitStart = msg.start;
  ROOM.resumeFresh = true;
  setNetNotice('正在从对手处恢复对局…');
  if (ROOM.side === 'A' && msg.peerOnline) lanStart();
  lanStartHelloLoop();
}

// 直连心跳：每秒一次，测延迟
setInterval(() => { if (lanOpen()) lanPing(); }, 1000);

