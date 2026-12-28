
const ROOM = {
  channel: null, id: '', peer: '', code: '', side: 'A', picks: {}, bans: {}, skins: {}, draftNotice: '',
  match: '', lastSeen: 0, keyboard: {}, remoteKeys: {}, remoteTaps: {},
  savedSetup: null, savedClash: null, peerConfig: null, token: '', busy: false,
  lobbySnapshot: '', sharedKeyboard: false, latency: { A: null, B: null },
  mode: 'net', name: '', locked: false, peerNick: '',
  // 房间规则（建房时就定好；房主在选人界面还能改）：hp 血量倍率、secs 每局时长、rnd 1 = 双方随机、bo = 1|3|5 赛制、stage 地图
  rules: { hp: 1, secs: 60, rnd: 0, bo: 1, stage: 'shinjuku' },
  rndPick: {},          // 本局双方是不是随机出战（ready 时定，随 start 下发 ra / rb）
  rndForced: false,     // 我的「随机」是被「双方随机」规则强制打开的（规则取消时跟着关）
  series: { A: 0, B: 0, over: false, winner: '' },   // 本房间 BO3 / BO5 系列大比分
  rematch: { A: false, B: false },                   // 战绩卡上双方是否已点「再战一局 / 下一局」
  lastEmoteAt: 0,
};
const ROOM_ACTIONS = ['left', 'right', 'down', 'jump', 'blink', 'atk', 'q', 'e', 'f', 'r'];
/* 联机协议版本：与 server/protocol.cjs 的 PROTOCOL 必须相同。
   改了任何联机消息的格式就加 1 —— 旧页面缓存的玩家会被提示刷新，而不是进房后莫名卡住。 */
const NET_PROFILE=window.XXJZ_NET_PROFILE;
const NET_PROTOCOL=NET_PROFILE.protocol;
const draft14=NET_PROTOCOL===14;
function netRollbackEnabled() {
  return draft14 && typeof rbCreate === 'function';
}
/* 断线重连：服务器为对局中掉线的一方保座 10 秒（server/config.cjs 的 RESUME_GRACE_SECS）。
   客户端在这段时间里按 0.5 → 1 → 2 → 4 秒退避自动重连；刷新页面也能凭 sessionStorage 里的令牌接上。 */
const NET_RESUME_GRACE_MS = 10000;
const NET_RESUME_KEY = draft14 ? 'xxjz.'+NET_PROFILE.pool+'.resume' : 'xxjz.friend.resume';
const NET_WATCHDOG_MS = 6000;     // 对局中超过这么久没收到服务器任何消息（每秒至少一条延迟播报）就当连接已死
const roomScreen = document.getElementById('friendRoom');
const roomStatus = document.getElementById('friendStatus');
const roomCode = document.getElementById('friendCode');
const roomList = document.getElementById('friendList');
const hostPassword = document.getElementById('friendHostPassword');
const joinPassword = document.getElementById('friendJoinPassword');
let friendScreenVisit = 0;

/* ================= 对战大厅 =================
   两种联机方式（顶栏切换）：
   · 网络联机 net：输入经服务器转发，任何地方都能连
   · 局域网   lan：大厅服务器配对并交换信令，优先 WebRTC 直连，失败时由大厅中转。 */
const LOBBY = {
  mode: 'net', rooms: [], search: '', filters: { open: false, nopass: false, rnd: false }, sort: 'open',
  snapshot: '', pwRoom: null, loaded: false, unavailable: false,
};
const HAS_LOCAL_CODE_MODE = !!document.getElementById('friendModeLan');
try {
  const saved = JSON.parse(localStorage.getItem('xxjz.lobby') || '{}');
  if (HAS_LOCAL_CODE_MODE && saved.mode === 'lan') LOBBY.mode = 'lan';
  if (saved.filters) LOBBY.filters = { open: !!saved.filters.open, nopass: !!saved.filters.nopass, rnd: !!saved.filters.rnd };
  if (['open', 'new', 'old'].includes(saved.sort)) LOBBY.sort = saved.sort;
} catch (e) { /* 读不到偏好就用默认 */ }
function saveLobbyPrefs() {
  try { localStorage.setItem('xxjz.lobby', JSON.stringify({ mode: LOBBY.mode, filters: LOBBY.filters, sort: LOBBY.sort })); } catch (e) {}
}

// ---------- 联机服务器地址（net-config.js 里配；空 = 同源） ----------
const NET_SERVER = NET_PROFILE.server;
function netUrl(path) { return NET_SERVER + path; }
function netWsUrl(path) {
  if (NET_SERVER) return NET_SERVER.replace(/^http/i, 'ws') + path;
  return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + path;
}
/* 能不能联机：配了服务器地址，或者页面本身就是从联机服务器打开的（不是本地文件） */
function netAvailable() { return !!NET_SERVER || location.protocol !== 'file:'; }

// ---------- 昵称：用 B站昵称（Toy SDK 的 getUserProfile），不提供输入框 ----------
// B站 Toy 规范禁止自由输入（UGC），所以昵称不能自己填。拿不到 B站昵称时（本机测试 / 游客）
// 用一个固定的系统名「咒术师 + 4 位数字」，同一台设备一直是同一个。
function friendNick() {
  if(NET_PROFILE.toy && ROOM.publicNick)return ROOM.publicNick;
  const name=friendBaseNick();
  return window.Dec24?Dec24.wire(name):name;
}
function friendDisplayNick(name){return window.Dec24?Dec24.display(name):name;}
function friendBaseNick() {
  let nick = '';
  try { nick = typeof netMyNick === 'function' ? netMyNick() : ''; } catch (e) {}
  nick = String(nick || '').replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 12);
  if (nick) return nick;
  return friendAutoNick();
}
function friendAutoNick(){
  let nick='';
  try { nick = localStorage.getItem('xxjz.nick.auto') || ''; } catch (e) {}
  if (!/^咒术师\d{4}$/.test(nick)) {
    nick = '咒术师' + String(1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
    try { localStorage.setItem('xxjz.nick.auto', nick); } catch (e) {}
  }
  return nick;
}
// 仅检查会发给其他玩家的展示文本。密码、六位邀请码及本地搜索不上传给内容检测。
let safetyBackoff=0;
async function publicRoomText(host){
  const nick=friendNick().replace(/\s+/g,' ').trim().replace(/[\uD800-\uDBFF]$/,'');
  const plain=window.Dec24?Dec24.plain(nick):nick;
  const name=host?(document.getElementById('friendRoomName').value.trim()||plain+'的房间'):'';
  const toy=window.toy;
  let timer,reason='暂时无法核验，请稍后重试';
  if(Date.now()<safetyBackoff)reason='核验频繁，请稍后重试';
  else if(toy && typeof toy.checkInputSafety==='function' && plain){
    try{
      const text=host?plain+'\n'+name:plain;
      const r=await Promise.race([toy.checkInputSafety({text,scene:host?'lobby.create':'lobby.nickname'}),
        new Promise(resolve=>{timer=setTimeout(()=>resolve(null),5000)})]);
      if(r&&r.status==='ok'&&r.passed===true)return {nick,name};
      if(r&&r.status==='rejected')reason='展示文本未通过检测';
    }catch(e){
      if(e&&Number(e.code)===307044){safetyBackoff=Date.now()+60000;reason='核验频繁，请稍后重试'}
    }finally{clearTimeout(timer)}
  }
  const alias=friendAutoNick();
  return {nick:window.Dec24?Dec24.wire(alias):alias,name:host?'随便玩玩':'',notice:reason+'，本房使用系统代号'};
}
const nickView = document.getElementById('friendNick');
function syncNickView() { nickView.textContent = friendDisplayNick(friendNick()); }
/* 进大厅时向 B站要一次昵称（点按钮的手势里调用，SDK 才肯给），拿到后刷新显示 */
function warmBiliNick() {
  try { window.ToyRank && window.ToyRank._warmNick && window.ToyRank._warmNick(); } catch (e) {}
  for (const ms of [600, 1800, 4000]) setTimeout(syncNickView, ms);
}
syncNickView();
function localKeyboardGroup() {
  try {
    const key = 'xxjz.friend.keyboard-group';
    let id = localStorage.getItem(key);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
      localStorage.setItem(key, id);
    }
    return id;
  } catch (e) {
    return '';
  }
}

function syncFriendLatency() {
  const peer = ROOM.side === 'A' ? 'B' : 'A';
  let text;
  if (ROOM.mode === 'lan' && typeof lanOpen === 'function' && lanOpen()) {
    text = '局域网直连 · ' + (LAN.rtt === null ? '—' : Math.max(1, Math.round(LAN.rtt)) + ' ms');
  } else {
    const label = side => ROOM.latency[side] === null ? '—' : ROOM.latency[side] + ' ms';
    text = (ROOM.mode === 'lan' && ROOM.peer ? '直连未通 · 服务器中转  ' : '')
      + '你 ' + label(ROOM.side) + '  ·  ' + (friendDisplayNick(ROOM.peerNick) || '对手') + ' ' + label(peer);
  }
  if (NETG.on && NETG.clock) text += ' · 服务器定帧';
  else if (NETG.on && NETG.delay) text += '  ·  缓冲 ' + NETG.delay + ' 帧' + (netUdpOpen() ? ' · UDP' : '');
  if (NETG.on && NETG.rb && NETG.rb.limit) text += ' · 回滚';
  for (const id of ['friendLobbyLatency', 'friendDraftLatency', 'friendMatchLatency']) {
    const view = document.getElementById(id);
    if (!view) continue;
    view.textContent = text;
    view.hidden = !ROOM.channel || (id === 'friendMatchLatency' && !NETG.on);
  }
}

const LOBBY_UNREACHABLE_TEXT = '暂时无法连接联机服务器，请检查网络后重试。';
async function lobbyRequest(action, data) {
  const response = await fetch(netUrl('/lobby/' + action), data ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
    keepalive: action === 'leave'||action==='queue'&&!!data.cancel
  } : undefined).catch(() => { throw Object.assign(new Error(LOBBY_UNREACHABLE_TEXT), { code: 'unreachable' }); });
  if (!(response.headers.get('Content-Type') || '').includes('application/json')) {
    throw Object.assign(new Error('联机服务没有响应，请稍后再试。'), { code: 'unreachable' });
  }
  const result = await response.json();
  if (!response.ok) throw Object.assign(new Error(result.error), { status: response.status, code: result.code });
  return result;
}

// ---------- 房间列表：拉取 → 本地搜索 / 筛选 / 排序 → 渲染 ----------
const STATE_TEXT = { waiting: '等待加入', full: '编成中', fighting: '对战中' };
function roomJoinable(room) { return room.players < 2 && room.state === 'waiting'; }
function rulesText(rules) {
  if (!rules) return '';
  const bo = rules.bo === 3 ? ' · BO3' : rules.bo === 5 ? ' · BO5' : '';
  const st = (rules.stage && rules.stage !== 'shinjuku' && typeof brawlStageMeta === 'function')
    ? (' · ' + brawlStageMeta(rules.stage).short) : '';
  return (rules.secs ? rules.secs + ' 秒/局' : '不限时')
    + (rules.rnd ? ' · 双方随机' : '') + bo + st + (draft14?(rules.blind?' · 暗箱':'')+' · 禁'+rules.bans:'');
}
function visibleRooms() {
  const q = LOBBY.search.trim().toLowerCase();
  let list = LOBBY.rooms.filter(room => room.mode === LOBBY.mode);
  if (LOBBY.filters.open) list = list.filter(roomJoinable);
  if (LOBBY.filters.nopass) list = list.filter(room => !room.locked);
  if (LOBBY.filters.rnd) list = list.filter(room => room.rules && room.rules.rnd);
  if (q) list = list.filter(room => room.name.toLowerCase().includes(q) || room.code.includes(q)
    || (room.host || '').toLowerCase().includes(q));
  const byAge = (a, b) => a.age - b.age;
  if (LOBBY.sort === 'new') list.sort(byAge);
  else if (LOBBY.sort === 'old') list.sort((a, b) => b.age - a.age);
  else list.sort((a, b) => (roomJoinable(b) - roomJoinable(a)) || (a.locked - b.locked) || byAge(a, b));
  return list;
}
function appendHighlighted(parent, text, q) {
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) { parent.append(text); return; }
  const mark = document.createElement('mark');
  mark.textContent = text.slice(at, at + q.length);
  parent.append(text.slice(0, at), mark, text.slice(at + q.length));
}
function showFriendRoomListNotice(message, action) {
  const notice = document.createElement('li');
  notice.className = 'fr-empty';
  const text = document.createElement('span');
  text.textContent = message;
  notice.append(text);
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = action.label;
    button.onclick = action.run;
    notice.append(button);
  }
  roomList.textContent = '';
  roomList.appendChild(notice);
}
function friendLobbyUnavailableText() {
  return LOBBY.mode === 'lan'
    ? '暂时无法连接局域网房间服务。当前版本仍需服务器查找房间、建立直连；直连成功后，对局数据在设备间传输。'
    : LOBBY_UNREACHABLE_TEXT;
}
function renderRoomList() {
  if (LOBBY.unavailable || !netAvailable()) {
    document.getElementById('friendCount').textContent = '';
    showFriendRoomListNotice(netAvailable() ? friendLobbyUnavailableText()
      : (LOBBY.mode === 'lan' ? '局域网模式仍需房间服务建立直连，请用联机网址打开游戏。' : '本地文件无法连接联机服务，请用联机网址打开游戏。'),
      netAvailable() ? { label: '重试', run: () => void refreshFriendLobby(true) } : null);
    return;
  }
  const all = LOBBY.rooms.filter(room => room.mode === LOBBY.mode);
  const list = visibleRooms();
  const q = LOBBY.search.trim().toLowerCase();
  const active = document.activeElement;
  const focused = active && active.dataset && active.dataset.room;
  const open = all.filter(roomJoinable).length;
  document.getElementById('friendCount').textContent = all.length
    ? `共 ${all.length} 间 · 可加入 ${open} 间` + (list.length !== all.length ? ` · 当前显示 ${list.length} 间` : '') : '';
  if (!LOBBY.loaded) return;
  if (!list.length) {
    if (all.length) {
      showFriendRoomListNotice('没有符合条件的房间', { label: '清除搜索和筛选', run: clearLobbyFilters });
    } else {
      showFriendRoomListNotice(LOBBY.mode === 'lan'
        ? '同一网络下还没有房间。\n让一台设备点「创建房间」，另一台在这里就能看到。'
        : '还没有人开房间，来当第一个房主吧',
      { label: '创建房间', run: () => void enterFriendRoom({ host: true }) });
    }
    return;
  }
  roomList.textContent = '';
  for (const room of list) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'fr-room-row';
    button.dataset.room = room.code;
    button.dataset.state = room.state;
    const joinable = roomJoinable(room);
    button.disabled = !joinable;
    const main = document.createElement('span');
    main.className = 'fr-room-main';
    const name = document.createElement('strong');
    appendHighlighted(name, window.Dec24&&room.host&&room.name.startsWith(room.host)?Dec24.plain(room.name):room.name, q);
    const meta = document.createElement('small');
    if(room.premium){meta.textContent='包月建房 · 粉丝可加入';name.style.color='#ffda80';}
    else appendHighlighted(meta, '#' + room.code, q);
    meta.append(' · 房主 ');
    appendHighlighted(meta, (window.Dec24?Dec24.plain(room.host):room.host) || '—', q);
    if(window.Dec24)Dec24.lobby(main,room.host);
    meta.append(' · ' + rulesText(room.rules));
    main.append(name, meta);
    const badges = document.createElement('span');
    badges.className = 'fr-badges';
    const badge = (text, cls) => {
      const b = document.createElement('span');
      b.className = 'fr-badge ' + cls;
      b.textContent = text;
      badges.append(b);
    };
    if (room.premium) badge('充电房','bo');
    if (room.locked) badge('🔒 密码', 'lock');
    if (room.rules && room.rules.rnd) badge('🎲 双方随机', 'rnd');
    if (room.rules && room.rules.bo > 1) badge('BO' + room.rules.bo, 'bo');
    if (room.mode === 'net' && room.sameNet) badge('同一网络', 'net');
    badge(STATE_TEXT[room.state] || '', 'st-' + room.state);
    const capacity = document.createElement('span');
    capacity.className = 'fr-capacity';
    capacity.textContent = room.players + '/2';
    const action = document.createElement('span');
    action.className = 'fr-row-action';
    action.textContent = joinable ? (room.locked ? '输密码' : '加入') : room.state === 'fighting' ? '对战中' : '已满';
    button.onclick = () => {
      if (ROOM.busy) return;
      if (room.locked) openPasswordDialog(room);
      else void enterFriendRoom({ host: false, code: room.code });
    };
    button.append(main, badges, capacity, action);
    item.append(button);
    roomList.append(item);
    if (focused === room.code) button.focus({ preventScroll: true });
  }
}
async function refreshFriendLobby(force) {
  if (roomScreen.hidden || ROOM.channel || ROOM.busy || !netAvailable()) return;
  try {
    const rooms = await lobbyRequest('rooms');
    if (roomScreen.hidden || ROOM.channel) return;
    LOBBY.loaded = true;
    LOBBY.unavailable = false;
    // 年龄每秒都变，不计入「有没有变化」的比较，免得列表每秒重绘、抢走焦点
    const snapshot = JSON.stringify(rooms.map(({ age, ...rest }) => rest));
    LOBBY.rooms = rooms;
    if (!force && snapshot === LOBBY.snapshot) return;
    LOBBY.snapshot = snapshot;
    renderRoomList();
  } catch (e) {
    if (roomScreen.hidden || ROOM.channel) return;
    LOBBY.snapshot = '';
    LOBBY.rooms = [];
    LOBBY.loaded = true;
    LOBBY.unavailable = true;
    renderRoomList();
  }
}
function clearLobbyFilters() {
  LOBBY.search = '';
  LOBBY.filters = { open: false, nopass: false, rnd: false };
  document.getElementById('friendSearch').value = '';
  syncLobbyControls();
  saveLobbyPrefs();
  renderRoomList();
}
function syncLobbyControls() {
  for (const tab of document.querySelectorAll('#friendRoom .fr-modes button')) {
    tab.setAttribute('aria-selected', String(tab.dataset.mode === LOBBY.mode));
  }
  for (const chip of document.querySelectorAll('#friendRoom .fr-chip')) {
    chip.setAttribute('aria-pressed', String(!!LOBBY.filters[chip.dataset.filter]));
  }
  document.getElementById('friendSort').value = LOBBY.sort;
  const tip = document.getElementById('friendModeTip');
  tip.textContent = '';
  if (LOBBY.mode === 'lan') {
    const b = document.createElement('b');
    b.textContent = '局域网：';
    tip.append(b, '连接同一 Wi-Fi，联网配对。优先直连，失败时由服务器中转。');
  } else {
    const b = document.createElement('b');
    b.textContent = '网络联机：';
    tip.append(b, '和任何地方的玩家对战，对局数据经服务器转发。');
  }
  const lan = LOBBY.mode === 'lan';
  document.getElementById('friendHost').textContent = lan ? '创建局域网房间' : '创建房间';
  document.getElementById('friendQuick').hidden = lan;
  document.getElementById('friendRoster').hidden = !!ROOM.channel;
}
function setLobbyMode(mode) {
  if (mode !== 'net' && (mode !== 'lan' || !HAS_LOCAL_CODE_MODE)) return;
  if (ROOM.channel || ROOM.busy || LOBBY.mode === mode) return;
  LOBBY.mode = mode;
  saveLobbyPrefs();
  syncLobbyControls();
  renderRoomList();
  renderFriendRoom();
  void refreshFriendLobby(true);
}

// ---------- 密码弹窗 ----------
const pwDialog = document.getElementById('friendPwDialog');
// 只复位页面偏移，不动大厅列表的滚动位置，也不打断切换输入框。
if (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
  let edit = 0;
  const field = el => el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName);
  roomScreen.addEventListener('focusin', e => { if (field(e.target)) edit++; });
  roomScreen.addEventListener('focusout', e => {
    if (!field(e.target)) return;
    const token = ++edit;
    for (const ms of [80, 360, 650]) setTimeout(() => {
      if (edit !== token || field(document.activeElement)) return;
      window.scrollTo(0, 0);
      queueViewportFit();
    }, ms);
  });
  roomScreen.addEventListener('submit', e => {
    const el = document.activeElement;
    if (field(el) && e.target.contains(el) && (el !== joinPassword || el.value)) el.blur();
  }, true);
}
function openPasswordDialog(room, error) {
  LOBBY.pwRoom = room;
  document.getElementById('friendPwRoom').textContent = room.name + (room.premium?' · 充电房':'  #' + room.code);
  document.getElementById('friendPwError').textContent = error || '';
  joinPassword.value = '';
  pwDialog.hidden = false;
  joinPassword.focus({ preventScroll: true });
}
function closePasswordDialog() {
  if (document.activeElement === joinPassword) joinPassword.blur();
  pwDialog.hidden = true;
  LOBBY.pwRoom = null;
}

function openVerifiedLobby() {
  if (!ROOM.channel && !window.NetGate.ready()) return window.NetGate.check(openFriendRoom);
  friendScreenVisit++;
  const brawlCard = document.querySelector('.bw-card');
  roomScreen.dataset.p = (brawlCard && brawlCard.dataset.p) || '';
  document.getElementById('titleScreen').style.display = 'none';
  roomScreen.hidden = false;
  syncNickView();
  warmBiliNick();
  closePasswordDialog();
  syncLobbyControls();
  renderFriendRoom();
  if (!netAvailable()) {
    LOBBY.loaded = true;
    renderRoomList();
  } else {
    if (!LOBBY.loaded) showFriendRoomListNotice('正在读取房间…');
    void refreshFriendLobby(true);
  }
  (ROOM.channel ? document.getElementById('friendTitle') : document.getElementById(LOBBY.mode === 'lan' ? 'friendHost' : 'friendQuick')).focus({ preventScroll: true });
}
function renderFriendRoom(message) {
  const joined = !!ROOM.channel;
  document.getElementById('friendLayout').classList.toggle('waiting', joined);
  document.getElementById('friendRoster').hidden = joined;
  document.getElementById('friendEntry').hidden = joined;
  document.getElementById('friendLobby').hidden = !joined;
  for (const tab of document.querySelectorAll('#friendRoom .fr-modes button')) tab.disabled = joined || ROOM.busy;
  for (const id of ['friendHost', 'friendJoin', 'friendQuick']) document.getElementById(id).disabled = ROOM.busy;
  document.getElementById('friendClose').textContent = joined ? '← 退出房间' : '← 返回主菜单';
  roomStatus.textContent = message || '';
  if (joined) {
    const lan = ROOM.mode === 'lan';
    document.getElementById('friendRoomMode').textContent = lan ? '局域网 · 优先直连' : '网络联机';
    document.getElementById('friendPreviewTitle').textContent = ROOM.name || ('房间 ' + ROOM.code);
    document.getElementById('friendRoomCode').textContent = ROOM.code;
    document.getElementById('friendRoomRules').textContent =
      rulesText(ROOM.rules) + (ROOM.locked ? ' · 🔒 有密码' : '');
    const plain=window.Dec24?Dec24.plain:friendDisplayNick;
    const me = plain(friendNick()) || '你';
    const seatA = document.getElementById('friendSeatA'), seatB = document.getElementById('friendSeatB');
    const host = ROOM.side === 'A';
    document.getElementById('friendRole').textContent = host ? me + '（你）' : (plain(ROOM.peerNick) || '房主');
    document.getElementById('friendOtherRole').textContent = host ? (ROOM.peer ? plain(ROOM.peerNick) || '对手' : '等待加入…') : me + '（你）';
    if(window.Dec24){Dec24.seat(seatA,'A');Dec24.seat(seatB,'B')}
    seatA.classList.toggle('me', host);
    seatB.classList.toggle('me', !host);
    seatB.classList.toggle('empty', host && !ROOM.peer);
    document.getElementById('friendPreviewInfo').textContent = host
      ? (lan ? '让同一 Wi-Fi 下的朋友打开「对战大厅 → 局域网」，就能在列表里看到这个房间；也可以把房间号告诉他。'
             : '把房间号发给朋友，在「房间号加入」里输入即可；房间也会出现在大厅列表里。')
      : '正在连接房主…';
  }
  syncFriendLatency();
}

function enterFriendDraft() {
  ROOM.readyFlags={};ROOM.rev=0;NETG.peerTeam=null;NETG.peerSkins=null;
  if (!ROOM.savedSetup) {
    const keys = ['myTeam', 'foeTeam', 'myRnd', 'foeRnd', 'myKeep', 'foeKeep',
      'myHidden', 'foeHidden', 'secs', 'pickSecs', 'hpMul', 'aiKey'];
    const battle = {};
    for (const key of keys) battle[key] = BRAWL[key];
    ROOM.savedSetup = {
      battle,
      bans: { ...BW_BANS }, p2: P2.on, charKey
    };
  }
  NET.on = true;
  NET.state = 'ready';
  NET.mySide = ROOM.side;
  NETG.room = ROOM.code;
  refreshQualityView();
  NETG.peerBan = ROOM.bans[ROOM.side === 'A' ? 'B' : 'A'] || '';
  NETG.myTeam = null;
  ROOM.draftNotice = '';
  P2.on = false;
  BW_BANS.my = ROOM.bans[ROOM.side] || '';
  BW_BANS.foe = '';
  bwBanPicking = '';
  BRAWL.myTeam = [];
  BRAWL.foeTeam = [];
  BRAWL.myRnd = BRAWL.foeRnd = false;
  BRAWL.myKeep = BRAWL.foeKeep = BRAWL.myHidden = BRAWL.foeHidden = null;
  NETG.peerRnd = false;
  ROOM.rndPick = {};
  ROOM.rndForced = false;
  // 规则以房间为准（建房表单定的；客机从加入结果 / 房主的 cfg 拿到）
  BRAWL.secs = ROOM.rules.secs;
  BRAWL.pickSecs = ROOM.rules.secs;
  BRAWL.hpMul = 1;
  if (typeof BRAWL_STAGE === 'object') BRAWL_STAGE.pick = ROOM.rules.stage || 'shinjuku';
  friendApplyRndRule();
  roomScreen.hidden = true;
  titleBrawl();
  brawlSendCfg();
  syncSeriesUI();
  syncEmoteDock();
}
/* 选人界面里对手到了 / 走了（房主一直留在选人界面） */
function friendDraftPeerJoined() {
  ROOM.draftNotice = '';
  ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.rematch = { A: false, B: false };
  if (brawlSetupVisible()) {
    brawlSetupSync();
    bwSyncLabels();
  }
  brawlSendCfg();
  bwNetCastSetup(true, true);
  if (draft14)netSend({t:'ban',keys:friendBanList(ROOM.side)});
  else if (BW_BANS.my) netSend({ t: 'ban', key: BW_BANS.my });
  syncSeriesUI();
  syncEmoteDock();
  titleToast((friendDisplayNick(ROOM.peerNick) || '对手') + ' 加入了房间');
}
function friendDraftPeerLeft() {
  ROOM.readyFlags={};ROOM.rev=0;
  ROOM.peer = '';
  ROOM.peerNick = '';
  ROOM.sharedKeyboard = false;
  ROOM.picks = {};
  ROOM.bans = {};
  ROOM.skins = {};
  ROOM.rndPick = {};
  ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.rematch = { A: false, B: false };
  ROOM.latency = { A: null, B: null };
  ROOM.latHist = { A: [], B: [] };
  lanReset();
  NETG.myTeam = null;
  NETG.peerTeam = null;
  NETG.peerSkins = null;
  NETG.peerBan = '';
  NETG.peerRnd = false;
  BW_BANS.my = '';
  bwBanPicking = '';
  syncFriendLatency();
  syncSeriesUI();
  syncEmoteDock();
  showFriendDraftNotice('对手已离开，房间 ' + ROOM.code + ' 继续等待新对手加入…');
  if (brawlSetupVisible()) brawlSetupSync();
}

// ---------- 随机出战 ----------
/* 「双方随机」规则：强制打开自己的随机；规则取消时，把被强制打开的随机关掉（自己点开的保留） */
function friendApplyRndRule() {
  if (!NETG.room || NETG.myTeam) return;
  if (ROOM.rules.rnd) {
    if (!BRAWL.myRnd) { BRAWL.myRnd = true; ROOM.rndForced = true; }
  } else if (ROOM.rndForced) {
    BRAWL.myRnd = false;
    ROOM.rndForced = false;
  }
}
/* 选人界面「禁用」旁边的 RANDOM：联机时只管自己这一队 */
function friendToggleRandom() {
  if (NETG.myTeam) { showFriendDraftNotice('阵容已锁定'); return; }
  if (ROOM.rules.rnd) { showFriendDraftNotice('房主设置了「双方随机」，两队都随机出战'); return; }
  BRAWL.myRnd = !BRAWL.myRnd;
  ROOM.rndForced = false;
  ROOM.draftNotice = '';
  brawlSetupSync();
}
/* 房主在选人界面切换「自选 / 双方随机」 */
function friendSetRndRule(on) {
  if (ROOM.side !== 'A') { showFriendDraftNotice('随机规则由房主决定'); return; }
  if (ROOM.picks.A || ROOM.picks.B) { showFriendDraftNotice('已有人锁定阵容，这一局不能再改随机规则'); return; }
  ROOM.rules.rnd = on ? 1 : 0;
  friendApplyRndRule();
  ROOM.draftNotice = '';
  brawlSetupSync();
  brawlSendCfg();
}
/* 房主在选人界面切换赛制（单局 / BO3 / BO5） */
function friendSetBoRule(bo) {
  if (ROOM.side !== 'A') { showFriendDraftNotice('赛制由房主决定'); return; }
  if (ROOM.picks.A || ROOM.picks.B) { showFriendDraftNotice('已有人锁定阵容，这一局不能再改赛制'); return; }
  const next = RULE_BO_OPTS.includes(bo) ? bo : 1;
  if (ROOM.rules.bo === next) return;
  ROOM.rules.bo = next;
  ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.draftNotice = '';
  brawlSetupSync();
  brawlSendCfg();
  syncSeriesUI();
}
/* 真正的随机阵容：确认出战那一刻才抽（禁用已定），用 crypto 抽 —— 不碰战斗随机数 */
function friendRandomTeam() {
  const pool = BW_KEYS.filter(key => bwBanKey(key) && !COMING_SOON_CHARS[key]
    && !friendBanned(key) && !bwMyCharLocked(key));
  const team = [];
  const r = crypto.getRandomValues(new Uint32Array(3));
  for (let i = 0; i < 3 && pool.length; i++) team.push(pool.splice(r[i] % pool.length, 1)[0]);
  return team;
}
/* 建房 / 加入。opts：{ host, code, password, quiet }
   返回 true = 已进房；false = 没进去（错误已显示在底栏 / 密码框里） */
async function enterFriendRoom(opts = {}) {
  const fanVisit=friendScreenVisit;
  if(NET_PROFILE.toy && (roomScreen.hidden || !(await toyFanCheck()) || roomScreen.hidden || fanVisit!==friendScreenVisit))return false;
  if (!window.NetGate.ready()) { window.NetGate.check(openFriendRoom); return false; }
  if (typeof opts === 'boolean') opts = { host: opts, code: arguments[1] };   // 旧写法 enterFriendRoom(true|false, code)
  if (ROOM.channel || ROOM.busy) return false;
  if (!netAvailable()) {
    renderFriendRoom('请用联机网址打开游戏，本地文件无法联机。');
    return false;
  }
  const host = !!opts.host;
  const code = String(opts.code || '').trim();
  const listed=NET_PROFILE.toy && /^P[a-f0-9]{24}$/.test(code);
  if (!host && !listed && !/^\d{6}$/.test(code)) {
    renderFriendRoom('请输入 6 位数字房间号。');
    roomCode.focus();
    return false;
  }
  ROOM.busy = true;
  const visit = friendScreenVisit;
  renderFriendRoom(host ? '正在创建房间…' : listed ? '正在加入充电房…' : '正在加入房间 ' + code + '…');
  let result,identity;
  try {
    const monthly=NET_PROFILE.toy && host ? await toyMonthlyNow() : false;
    if(roomScreen.hidden||visit!==friendScreenVisit){ROOM.busy=false;return false;}
    const auth=NET_PROFILE.toy?{fan:true,monthly}:{};
    if(NET_PROFILE.toy){
      renderFriendRoom('正在核验联机展示文本…');
      identity=await publicRoomText(host);
      if(roomScreen.hidden||visit!==friendScreenVisit){ROOM.busy=false;return false;}
    }
    const nick=identity?identity.nick:friendNick();
    result = await lobbyRequest(host ? 'create' : 'join', host
      ? { ...auth,v: NET_PROTOCOL, nick, mode: LOBBY.mode, name: identity?identity.name:document.getElementById('friendRoomName').value.trim() || (window.Dec24?Dec24.plain(nick)+'的房间':''),
          password: opts.password == null ? hostPassword.value : opts.password, rules: createFormRules() }
      : { ...auth,v: NET_PROTOCOL, nick, code, password: opts.password || '' });
  } catch (error) {
    ROOM.busy = false;
    if (roomScreen.hidden || visit !== friendScreenVisit) return false;
    if (!host && error.status === 403 && !['lan','fan','invite'].includes(error.code)) {
      const room = LOBBY.rooms.find(r => r.code === code) || { code, name: '房间' };
      openPasswordDialog(room, opts.password ? error.message : '');
      renderFriendRoom();
    } else if (!opts.quiet) {
      renderFriendRoom(error.code === 'unreachable' ? friendLobbyUnavailableText() : error.message);
    } else {
      renderFriendRoom();
    }
    return false;
  }
  ROOM.busy = false;
  if (roomScreen.hidden || visit !== friendScreenVisit) {
    void lobbyRequest('leave', result).catch(() => {});
    if (!roomScreen.hidden) renderFriendRoom();
    return false;
  }
  return acceptSeat(result,host,identity);
}
function acceptSeat(result,host,identity){
  ROOM.publicNick=identity?identity.nick:'';
  if(identity&&identity.notice)titleToast(identity.notice);
  ROOM.until=result.remaining==null?0:performance.now()+result.remaining;
  closePasswordDialog();
  hostPassword.value = '';
  joinPassword.value = '';
  ROOM.code = result.code;
  ROOM.token = result.token;
  ROOM.mode = result.mode === 'lan' ? 'lan' : 'net';
  ROOM.premium=!!result.premium;
  ROOM.name = (ROOM.premium?'【充电房】':'')+(result.name || '');
  ROOM.locked = !!result.locked;
  ROOM.rules = normRules(result.rules);
  ROOM.rndPick = {};
  ROOM.rndForced = false;
  ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.rematch = { A: false, B: false };
  ROOM.peerNick = '';
  ROOM.id = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
  ROOM.side = host ? 'A' : 'B';
  ROOM.lastSeen = Date.now();
  openRoomSocket(false);
  if (host) {
    // 房主不在大厅干等：直接进选人界面，对手进来后就能开始禁用 / 选人
    renderFriendRoom();
    enterFriendDraft();
    showFriendDraftNotice('');
    return true;
  }
  renderFriendRoom('');
  return true;
}
/* 快速加入：当前模式下挑可加入、无密码的房间（同一网络的优先、新开的优先）逐个尝试；都不行就自己开一间 */
let activeQueue=null;
function queueView(text){
  const b=document.getElementById('friendQuick');
  b.firstChild.nodeValue=activeQueue?'取消排队':'快速匹配';
  b.classList.toggle('inQueue',!!activeQueue);
  document.getElementById('friendQuickHint').textContent=text||'按顺序加入公开房，或两人自动组房';
  renderFriendRoom(text||'');b.disabled=false;
}
function cancelQueue(){
  const q=activeQueue;if(!q)return;
  activeQueue=null;ROOM.busy=false;clearTimeout(q.timer);queueView();
  if(q.ticket)void lobbyRequest('queue',{v:14,ticket:q.ticket,cancel:true}).catch(()=>{});
}
async function pollQueue(q){
  try{
    const reply=await lobbyRequest('queue',q.ticket?{v:14,ticket:q.ticket}:{v:14,...q.auth,nick:q.identity?q.identity.nick:friendNick(),rules:createFormRules()});
    if(activeQueue!==q||roomScreen.hidden){
      if(reply.code)void lobbyRequest('leave',reply).catch(()=>{});
      else void lobbyRequest('queue',{v:14,ticket:reply.ticket,cancel:true}).catch(()=>{});
      if(activeQueue===q)cancelQueue();return;
    }
    if(reply.code){activeQueue=null;ROOM.busy=false;queueView();acceptSeat(reply,reply.side==='A',q.identity);return;}
    q.ticket=reply.ticket;q.errors=0;
    queueView((reply.priority?'充电 · ':'')+'前方 '+(reply.position-1)+' 人 · '+(reply.position>1?'当前第 '+reply.position+' 位':reply.full?'等待空房':'等待对手'));
  }catch(e){
    if(activeQueue!==q)return;
    if(!q.ticket||e.status===410||++q.errors>=3){cancelQueue();renderFriendRoom(e.message);return;}
    queueView('正在恢复排队状态…');
  }
  q.timer=setTimeout(()=>pollQueue(q),1000);
}
async function quickJoin() {
  if(activeQueue){cancelQueue();return;}
  if (LOBBY.mode === 'lan' || ROOM.channel || ROOM.busy) return;
  if(draft14){
    if(!window.NetGate.ready()){window.NetGate.check(openFriendRoom);return;}
    const q=activeQueue={auth:{}};ROOM.busy=true;
    if(NET_PROFILE.toy){
      queueView('核验粉丝权益…');
      if(!(await toyFanCheck())){if(activeQueue===q)cancelQueue();return;}
      q.auth={fan:true,monthly:await toyMonthlyNow()};
      if(activeQueue!==q)return;
      queueView('正在核验联机展示文本…');
      q.identity=await publicRoomText(false);
      if(activeQueue!==q)return;
      if(roomScreen.hidden){cancelQueue();return;}
    }
    queueView('正在排队…');return pollQueue(q);
  }
  await refreshFriendLobby(true);
  if (LOBBY.mode !== 'net' || LOBBY.unavailable || !netAvailable() || roomScreen.hidden) return;
  const picks = LOBBY.rooms
    .filter(room => room.mode === LOBBY.mode && roomJoinable(room) && !room.locked)
    .sort((a, b) => (b.sameNet - a.sameNet) || (a.age - b.age));
  for (const room of picks.slice(0, 5)) {
    if (await enterFriendRoom({ host: false, code: room.code, quiet: true })) return;
  }
  if (await enterFriendRoom({ host: true, password: '' })) {
    showFriendDraftNotice('暂时没有空房间，已为你开好房间 ' + ROOM.code + '，等待对手加入…');
  }
}

// ---------- 房间规则：建房表单里就定好（记住上次的选择），进了选人界面房主还能改 ----------
const RULE_SECS_OPTS = [60, 120, 0], RULE_BO_OPTS = [1, 3, 5];
const RULE_STAGE_OPTS = ['shinjuku', 'kyoto-3', 'bousei-2', 'random'];
function normRules(r) {
  return {
    hp: 1,
    secs: r && RULE_SECS_OPTS.includes(r.secs) ? r.secs : 60,
    rnd: r && r.rnd ? 1 : 0,
    bo: r && RULE_BO_OPTS.includes(r.bo) ? r.bo : 1,
    stage: r && RULE_STAGE_OPTS.includes(r.stage) ? r.stage : 'shinjuku',
    blind:draft14&&!!(r&&r.blind),bans:draft14&&r&&[0,1,2,3].includes(r.bans)?r.bans:1,
  };
}
const ruleInputs = {
  secs: document.getElementById('friendRuleSecs'),
  rnd: document.getElementById('friendRuleRnd'),
  bo: document.getElementById('friendRuleBo'),
  bans:document.getElementById('friendBans'),blind:document.getElementById('friendBlind'),
};
function createFormRules() {
  return normRules({
    secs: Number(ruleInputs.secs.value),
    rnd: Number(ruleInputs.rnd.value), bo: Number(ruleInputs.bo.value),
    bans:Number(ruleInputs.bans.value),blind:ruleInputs.blind.value==='1',
    stage: typeof BRAWL_STAGE === 'object' ? BRAWL_STAGE.pick : 'shinjuku',
  });
}
(() => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('xxjz.lobby.rules') || 'null'); } catch (e) {}
  const r = normRules(saved || { secs: BRAWL.secs });
  ruleInputs.secs.value = String(r.secs);
  ruleInputs.rnd.value = String(r.rnd);
  ruleInputs.bo.value = String(r.bo);
  ruleInputs.bans.value=String(r.bans);ruleInputs.blind.value=r.blind?'1':'0';
  if(draft14){document.querySelectorAll('.draft14').forEach(el=>el.hidden=false);queueView();}
  for (const input of Object.values(ruleInputs)) {
    input.addEventListener('change', () => {
      try { localStorage.setItem('xxjz.lobby.rules', JSON.stringify(createFormRules())); } catch (e) {}
    });
  }
})();
/* 建立（或重建）到服务器的连接。resume = 对局中断线重连：服务器会回一条 resume（开局配置 + 双方输入日志）。 */
function openRoomSocket(resume) {
  const socket = new WebSocket(netWsUrl('/lobby/socket'));
  socket.binaryType = 'arraybuffer';
  const old = ROOM.channel;
  ROOM.channel = socket;
  if (old && old !== socket) { try { old.close(); } catch (e) {} }
  ROOM.lastMsgAt = Date.now();
  socket.onopen = () => {
    socket.opened = true;
    socket.send(JSON.stringify({
      t: 'hello', v: NET_PROTOCOL, code: ROOM.code, token: ROOM.token, id: ROOM.id, device: localKeyboardGroup(),
      // 刷新恢复时不重发未经核验的昵称，服务端保留原座席名。
      nick: NET_PROFILE.toy ? (ROOM.publicNick||undefined) : friendNick(),
      ...(resume ? { resume: true } : {})
    }));
  };
  socket.onmessage = event => {
    if (ROOM.channel !== socket) return;
    ROOM.lastMsgAt = Date.now();
    if (typeof event.data !== 'string') {          // 对局中的输入帧 / 对账摘要（二进制）
      const msg = netBinDecode(event.data);
      if(msg&&msg.t==='sealed'&&NETG.clock)NETG.clock.mainAt=performance.now();
      if (msg) receiveFriendMessage(msg);
      return;
    }
    receiveFriendMessage(JSON.parse(event.data),true);
  };
  socket.onerror = () => {};
  socket.onclose = event => {
    if (ROOM.channel !== socket) return;
    if (NETG.on && NETG.perf) { NETG.perf.disconnects++; NETG.perf.lastClose = Number(event.code) || 0; }
    // 对局中：网络抖断 / 切后台被杀 / 换网 —— 自动重连，不结束对局。
    // 例外：服务器重启（1012，日志已随进程消失）、服务器明确拒绝（1008：令牌失效、已超时判负）。
    const rejected = socket.opened && event.code === 1008 && !socket.resumed;
    if (netInMatch() && event.code !== 1012 && !rejected && event.reason !== 'rate') {
      netScheduleReconnect();
      return;
    }
    const reason = event.reason==='kicked'?'你已被房主移出房间。':event.reason==='expired'?'建房 180 秒内未开战，房间已自动解散。':event.code === 1012 ? '服务器正在更新，请稍等片刻后重新进入。'
      : event.reason === 'rate' ? '网络消息过于频繁，连接被服务器断开。'
      : rejected && netInMatch() ? '连接已断开，对局无法恢复（可能已超过 10 秒）。'
      : '联机连接已断开。';
    closeFriendRoom(reason);
  };
  return socket;
}
/* 发消息给对手。局域网房且直连已通：走直连；否则走服务器。
   start / bye 两条都发（服务器要登记开局、知道谁主动离开）；over / meta 只给服务器。 */
const NET_SERVER_ONLY = new Set(['over', 'meta', 'rtc']);
if(draft14)for(const t of ['kick','ban','ready','bw','cfg'])NET_SERVER_ONLY.add(t);
const NET_BOTH = new Set(['start', 'bye']);
function netSend(message) {
  const data = typeof message === 'string' ? JSON.parse(message) : message;
  const full = { match: ROOM.match, ...data };
  // 协议只接收小写皮肤编号，别修改本地配装或原始开局数据。
  if (full.skins) {
    const wire = s => s && s.gojo === 'gojoCat' ? { ...s, gojo:'gojo_cat' } : s;
    full.skins = full.t === 'start' ? { A:wire(full.skins.A), B:wire(full.skins.B) } : wire(full.skins);
  }
  const perf = full.t === 'frame' && NETG.on && NETG.perf;
  if (ROOM.offlineLan) {
    const sent = !NET_SERVER_ONLY.has(full.t) && lanSend(full);
    if (sent && perf) perf.paths |= 1;
    return sent;
  }
  const direct = ROOM.mode === 'lan' && typeof lanOpen === 'function' && lanOpen() && !NET_SERVER_ONLY.has(full.t);
  let sent = false;
  if (direct) sent = lanSend(full);
  if (sent && perf) perf.paths |= 1;
  if (!sent || NET_BOTH.has(full.t)) {
    const bin = netBinEncode(full);
    if (bin && full.t === 'frame') {
      if (netUdpSendFrame(full.frame, full.b)) { sent = true; if (perf) perf.paths |= 2; }
      if (netAuxSend(bin)) { sent = true; if (perf) perf.paths |= 4; }
    }
    if (!ROOM.channel || ROOM.channel.readyState !== WebSocket.OPEN) return sent;
    ROOM.channel.send(bin || JSON.stringify(full));
    if (perf) perf.paths |= 8;
    sent = true;
  }
  // 规则走直连时，另外告诉服务器一声，大厅里的房间信息才会跟着变
  if (direct && full.t === 'cfg') netSendServer({ t: 'meta', hp: full.hp, secs: full.secs, rnd: full.rnd, bo: full.bo, stage: full.stage });
  return sent;
}
/* ---------- 二进制消息（格式见 server/protocol.cjs 的 BIN，全部小端） ----------
   帧 [1][tag u16][frame u32][bits u16] 9 字节；对账 [2][tag u16][frame u32][value u32] 11 字节。
   tag = 本局种子的低 16 位，用来丢掉上一局残留的帧。只有经服务器的才走二进制；局域网直连仍用 JSON。 */
function netMatchTag() { return (NETG.seed >>> 0) & 0xffff; }
function netBinEncode(full) {
  if (!NETG.on || full.match !== ROOM.match) return null;
  if (full.t === 'frame' && Number.isInteger(full.frame) && Number.isInteger(full.b)) {
    const v = new DataView(new ArrayBuffer(9));
    v.setUint8(0, 1); v.setUint16(1, netMatchTag(), true); v.setUint32(3, full.frame, true); v.setUint16(7, full.b, true);
    return v.buffer;
  }
  if (full.t === 'hash' && !full.roots && /^[0-9a-f]{8}$/.test(full.value)) {
    const v = new DataView(new ArrayBuffer(11));
    v.setUint8(0, 2); v.setUint16(1, netMatchTag(), true); v.setUint32(3, full.frame, true);
    v.setUint32(7, parseInt(full.value, 16) >>> 0, true);
    return v.buffer;
  }
  return null;
}
function netBinDecode(buffer) {
  if (!(buffer instanceof ArrayBuffer) || !NETG.on || !ROOM.match) return null;
  const v = new DataView(buffer);
  if (v.byteLength < 7 || v.getUint16(1, true) !== netMatchTag()) return null;
  const base = { match: ROOM.match, from: ROOM.peer, frame: v.getUint32(3, true) };
  if (NETG.clock && v.getUint8(0)===4 && v.byteLength===12) return {t:'sealed',...base,a:v.getUint16(7,true),b:v.getUint16(9,true),missing:v.getUint8(11)};
  if (v.getUint8(0) === 1 && v.byteLength === 9) return { t: 'frame', ...base, b: v.getUint16(7, true) & 0x7ff };
  if (v.getUint8(0) === 2 && v.byteLength === 11) {
    return { t: 'hash', ...base, value: v.getUint32(7, true).toString(16).padStart(8, '0') };
  }
  return null;
}
/* ---------- UDP 通道（WebRTC 不可靠数据通道，经服务器） ----------
   TCP 丢一个包，后面的帧全部排队等重传；UDP 丢了就丢了：每个包捎带最近 8 帧，下一个包到了就补上。
   连接前经 WebSocket 交换一次 SDP（服务器开 offer，本端回 answer）。连不上 / 服务器没开（udp:off）
   就照常走 WebSocket，和以前完全一样；UDP 通了以后备用 TCP 连接就关掉（UDP 顶替它）。
   可靠的 WebSocket 主连接始终也发一份，UDP 全丢也不会卡死。局域网房不开（有自己的直连）。 */
const NET_UDP = { pc: null, dc: null, state: 'idle', retryAt: 0, timer: 0, off: false, rx: 0, tx: 0, fails: 0 };
const NET_UDP_BATCH = 8;
function netUdpOpen() { return !!(NET_UDP.dc && NET_UDP.dc.readyState === 'open'); }
function netUdpWanted() {
  return !NET_UDP.off && typeof RTCPeerConnection === 'function'
    && !!(ROOM.channel && ROOM.channel.readyState === WebSocket.OPEN && ROOM.channel.opened
      && ROOM.code && ROOM.token && ROOM.peer && ROOM.mode !== 'lan');
}
function netUdpReset(retryMs) {
  clearTimeout(NET_UDP.timer);
  const { pc, dc } = NET_UDP;
  NET_UDP.pc = NET_UDP.dc = null;
  NET_UDP.state = 'idle';
  try { dc && dc.close(); } catch (e) {}
  try { pc && pc.close(); } catch (e) {}
  if (retryMs !== undefined) NET_UDP.retryAt = Date.now() + retryMs;
}
function netUdpRequest() {
  netUdpReset();
  NET_UDP.state = 'req';
  netSendServer({ t: 'udp', kind: 'req' });
  // 8 秒还没通：这台设备 / 这个网络大概走不了 UDP，过一阵再试（连续失败越试越慢）
  NET_UDP.timer = setTimeout(() => {
    if (netUdpOpen()) return;
    NET_UDP.fails++;
    netUdpReset(Math.min(300000, 20000 * NET_UDP.fails));
  }, 8000);
}
async function netUdpOnSignal(msg) {
  if (msg.kind === 'off') { NET_UDP.off = true; netUdpReset(); return; }
  if (msg.kind !== 'offer' || NET_UDP.state !== 'req' || typeof msg.sdp !== 'string') return;
  let pc;
  try {
    pc = new RTCPeerConnection({ iceServers: [] });
    NET_UDP.pc = pc;
    NET_UDP.state = 'connecting';
    pc.ondatachannel = event => {
      if (NET_UDP.pc !== pc) return;
      const dc = event.channel;
      dc.binaryType = 'arraybuffer';
      NET_UDP.dc = dc;
      dc.onopen = () => { if (NET_UDP.pc === pc) { NET_UDP.state = 'open'; NET_UDP.fails = 0; clearTimeout(NET_UDP.timer); syncFriendLatency(); } };
      dc.onclose = () => { if (NET_UDP.pc === pc) { netUdpReset(3000); syncFriendLatency(); } };
      dc.onmessage = ev => { if (NET_UDP.pc === pc) netUdpReceive(ev.data); };
    };
    pc.onconnectionstatechange = () => {
      if (NET_UDP.pc === pc && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) netUdpReset(5000);
    };
    await pc.setRemoteDescription({ type: 'offer', sdp: msg.sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    // 不做 trickle：等本端候选收集完（最多 1.5 秒），整份 answer 一次发出
    await new Promise(resolve => {
      if (pc.iceGatheringState === 'complete') return resolve();
      pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') resolve(); };
      setTimeout(resolve, 1500);
    });
    if (NET_UDP.pc !== pc) return;
    netSendServer({ t: 'udp', kind: 'answer', sdp: pc.localDescription.sdp });
  } catch (e) {
    if (NET_UDP.pc === pc || !NET_UDP.pc) { NET_UDP.fails++; netUdpReset(Math.min(300000, 20000 * NET_UDP.fails)); }
  }
}
/* 收到对面的帧：[3][tag][last][n][bits × n] */
function netUdpReceive(data) {
  if (!(data instanceof ArrayBuffer) || !NETG.on || !ROOM.match || data.byteLength < 10) return;
  const v = new DataView(data);
  const n = v.getUint8(7);
  if (v.getUint8(0) !== 3 || v.getUint16(1, true) !== netMatchTag() || data.byteLength !== 8 + 2 * n) return;
  NET_UDP.rx++;
  const last = v.getUint32(3, true);
  for (let i = 0; i < n; i++) {
    receiveFriendMessage({ t: 'frame', match: ROOM.match, from: ROOM.peer, frame: last - n + 1 + i, b: v.getUint16(8 + 2 * i, true) & 0x7ff });
  }
}
/* 发本方第 frame 帧：一包捎带最近 8 帧（本方帧号是连续的，从 NETG.myBits 里取） */
function netUdpSendFrame(frame, bits) {
  const mine = NETG.myBits || (NETG.myBits = {});
  mine[frame] = bits;
  delete mine[frame - 64];
  if (!netUdpOpen()) return false;
  let n = 1;
  while (n < NET_UDP_BATCH && mine[frame - n] !== undefined) n++;
  const v = new DataView(new ArrayBuffer(8 + 2 * n));
  v.setUint8(0, 3); v.setUint16(1, netMatchTag(), true); v.setUint32(3, frame, true); v.setUint8(7, n);
  for (let i = 0; i < n; i++) v.setUint16(8 + 2 * i, mine[frame - n + 1 + i], true);
  try { NET_UDP.dc.send(v.buffer); NET_UDP.tx++; return true; } catch (e) { return false; }
}
setInterval(() => {
  if (!netUdpWanted()) { if (NET_UDP.pc || NET_UDP.state !== 'idle') netUdpReset(); return; }
  if (NET_UDP.state === 'idle' && Date.now() >= NET_UDP.retryAt) netUdpRequest();
}, 1000);
/* ---------- 备用连接（抗丢包） ----------
   网络联机时每人额外开第二条连接，只用来收发对局中的二进制输入帧：每帧两条连接各发一份，
   服务器取先到的那份记日志，再分别送到对手的两条连接。一条 TCP 丢包要等 0.2 秒以上重传、
   后面的帧全被堵住；两条同时被堵的机会小得多。局域网房不开（直连本来就不经过服务器）。 */
const NET_AUX = { socket: null, retryAt: 0 };
function netAuxWanted() {
  return !netUdpOpen() && !!(ROOM.channel && ROOM.channel.readyState === WebSocket.OPEN && ROOM.channel.opened
    && ROOM.code && ROOM.token && ROOM.peer && ROOM.mode !== 'lan');
}
function netAuxOpen() {
  const socket = new WebSocket(netWsUrl('/lobby/socket'));
  socket.binaryType = 'arraybuffer';
  NET_AUX.socket = socket;
  socket.onopen = () => {
    socket.send(JSON.stringify({ t: 'hello', v: NET_PROTOCOL, aux: true, pack14:NET_PROTOCOL===14, code: ROOM.code, token: ROOM.token, id: ROOM.id }));
  };
  socket.onmessage = event => {
    if (NET_AUX.socket !== socket) return;
    if(typeof event.data==='string'){
      if(NET_PROTOCOL===14&&event.data==='{"t":"pack14"}')socket.pack14=true;
      return;
    }
    if(socket.pack14&&NETG.on&&NETG.clock&&ROOM.match&&event.data instanceof ArrayBuffer&&(event.data.byteLength===17||event.data.byteLength===22)){
      const v=new DataView(event.data);
      if(v.getUint8(0)!==5||v.getUint16(1,true)!==netMatchTag())return;
      const first=v.getUint32(3,true);
      for(let i=7,f=first;i<v.byteLength;i+=5,f++){
        if(f>NETG.clock.latest)receiveFriendMessage({t:'sealed',match:ROOM.match,from:ROOM.peer,frame:f,a:v.getUint16(i,true),b:v.getUint16(i+2,true),missing:v.getUint8(i+4)});
      }
      return;
    }
    const msg = netBinDecode(event.data);
    if (msg && (msg.t === 'frame'||msg.t==='sealed')) receiveFriendMessage(msg);
  };
  socket.onerror = () => {};
  socket.onclose = () => {
    if (NET_AUX.socket === socket) { NET_AUX.socket = null; NET_AUX.retryAt = Date.now() + 2000; }
  };
}
function netAuxClose() {
  const socket = NET_AUX.socket;
  NET_AUX.socket = null;
  if (socket) { try { socket.close(); } catch (e) {} }
}
function netAuxFlush(s){
  const q=s.held;s.held=null;if(!q)return;
  clearTimeout(q.timer);
  if(NET_AUX.socket===s&&s.readyState===WebSocket.OPEN&&q.clock===NETG.clock&&q.match===ROOM.match){
    try{s.send(q.buffer)}catch(_){}
  }
}
function netAuxSend(buffer) {
  const socket = NET_AUX.socket;
  if (!socket || socket.readyState !== WebSocket.OPEN) return false;
  try {
    const c=NETG.clock;
    if(socket.pack14&&c&&buffer.byteLength===9){
      const v=new DataView(buffer),f=v.getUint32(3,true),bits=v.getUint16(7,true),now=performance.now();
      const adjacent=socket.lastClock===c&&socket.lastFrame+1===f;
      const same=adjacent&&socket.lastBits===bits;
      socket.lastClock=c;socket.lastBits=bits;socket.lastFrame=f;
      const main=ROOM.channel,rtt=Math.max(c.lastRtt,ROOM.latency[ROOM.side]);
      const ok=adjacent&&main&&main.readyState===WebSocket.OPEN&&!main.bufferedAmount&&!socket.bufferedAmount&&
        !c.run&&!c.canary&&c.latest>=120&&now-c.mainAt<42&&rtt<=125&&f-c.latest-rtt*.06>=1.85&&
        !ROOM.reconnect&&!NETG.catchup&&c.latest>=(c.auxProtect||0);
      const q=socket.held;
      if(q&&ok&&q.clock===c&&q.frame+1===f&&q.match===ROOM.match&&now-q.at<22){
        clearTimeout(q.timer);socket.held=null;
        const pair=new DataView(new ArrayBuffer(12));pair.setUint8(0,3);pair.setUint16(1,netMatchTag(),true);
        // 按下或松开当帧立即发送，顺带捎上等待中的上一帧，不能用新按键覆盖它。
        pair.setUint32(3,f,true);pair.setUint8(7,2);pair.setUint16(8,q.bits,true);pair.setUint16(10,bits,true);
        socket.send(pair.buffer);return true;
      }
      if(q)netAuxFlush(socket);
      if(ok&&same){
        socket.held={buffer,bits,frame:f,clock:c,match:ROOM.match,at:now,timer:setTimeout(()=>netAuxFlush(socket),19)};
        return true;
      }
    }else if(socket.held)netAuxFlush(socket);
    socket.send(buffer);return true;
  } catch (e) { return false; }
}
setInterval(() => {
  if (!netAuxWanted()) { if (NET_AUX.socket) netAuxClose(); return; }
  if (!NET_AUX.socket && Date.now() >= NET_AUX.retryAt) netAuxOpen();
}, 1000);
/* 卡帧自愈：锁步因为等对面的输入停了 1 秒以上，就把最近的本方输入再发一遍。
   连接切换（直连 ↔ 中转、断线重连）时在路上丢掉的那几帧会由此补上；重复的帧对面 / 服务器会忽略。 */
function netResendRecent() {
  if (!NETG.on || !ROOM.match || NETG.catchup) return 0;
  const mine = ROOM.side, idx = mine === 'A' ? 0 : 1;
  let n = 0;
  for (let f = Math.max(1, battleFrame - Math.max(NETG.delay * 2,NETG.rb ? 14 : 0)); f < battleFrame + 64; f++) {
    let bits;
    if (NETG.rb && NETG.buf[f] && NETG.buf[f][mine]) bits = netEncodeInput(NETG.buf[f][mine]);
    else if (f <= battleFrame) bits = NETG.log && NETG.log[f * 2 + idx];
    else if (NETG.buf[f] && NETG.buf[f][mine]) bits = netEncodeInput(NETG.buf[f][mine]);
    if (bits === undefined) { if (f <= battleFrame) continue; break; }
    netSend({ t: 'frame', match: ROOM.match, frame: f, b: bits });
    n++;
  }
  return n;
}
function receiveFriendMessage(msg,server=false) {
  if(draft14&&!server&&['start','draftState','ready','cfg','ban','bw'].includes(msg.t))return;
  if(draft14&&msg.t==='draftState'&&!ROOM.match&&ROOM.peer){
    ROOM.rev=msg.rev;ROOM.readyFlags={A:msg.A,B:msg.B};ROOM.bans=msg.bans;
    const mine=ROOM.side,other=mine==='A'?'B':'A';
    BW_BANS.my=friendBanList(mine)[0]||'';NETG.peerBan=friendBanList(other)[0]||'';
    if(!msg[mine]&&ROOM.picks[mine]){
      delete ROOM.picks[mine];delete ROOM.skins[mine];NETG.myTeam=null;
      ROOM.draftNotice='禁用或规则已更新，请重新准备';
    }
    if(msg[other])ROOM.picks[other]=[];else delete ROOM.picks[other];
    if(brawlSetupVisible())brawlSetupSync();return;
  }
  if(draft14&&msg.t==='start'&&!ROOM.match&&ROOM.peer&&NETG.room){
    ROOM.until=0;netBeginMatch(msg);return;
  }
  if(msg.t==='sealed' && NETG.on && NETG.clock && msg.match===ROOM.match){
    const c=NETG.clock,f=msg.frame;
    if(f<=c.latest || f>216000 || c.pending.has(f) || BRAWL.phase==='matchEnd')return;
    c.pending.set(f,msg);
    const now=performance.now();
    if(c.received&&now-c.received>c.gap){c.gap=now-c.received;c.gapAt=f;}
    c.received=now;
    // 旧帧不重置时钟；每次有新进度都续期，避免稳定收包超过 500ms 后估帧停止。
    if(!c.pulse || f>c.anchor){
      const ahead=c.pulse?c.pulseFrame+(now-c.pulse)*.06-f:0;
      c.anchor=f;c.pulse=now;c.pulseFrame=f+Math.max(0,Math.min(6,ahead-.01));
    }
    if(msg.missing&1)c.A++;
    if(msg.missing&2)c.B++;
    while(c.pending.has(c.latest+1)){
      const m=c.pending.get(++c.latest);c.pending.delete(c.latest);
      if(m.missing){
        const mask=m.missing&3,prev=c.misses[c.misses.length-1];
        if(mask===3)c.both++;
        if(prev&&prev.mask===mask&&prev.end===c.latest-1)prev.end=c.latest;
        else {c.misses.push({mask,start:c.latest,end:c.latest});if(c.misses.length>12)c.misses.shift();}
      }
      const own=m.missing & (ROOM.side==='A'?1:2);
      if(own){
        c.auxProtect=Math.max(c.auxProtect||0,c.latest+(c.latest-c.auxLastMiss<=30?90:12));
        c.auxLastMiss=c.latest;
      }
      c.run=own?c.run+1:0;
      c.longest=Math.max(c.longest,c.run);
      const canaryHit=c.canary && c.canary.frame && c.latest===c.canary.frame;
      if(c.canary && c.canary.frame && c.latest>c.canary.frame)c.canary=null;
      if(canaryHit && !own){
        c.lead=c.canary.lead;
        c.canary=null;
        if(c.lead<=(c.desired||3))c.missTop=0;
        c.reduceAt=c.latest+2;
      }else if(own){
        c.canary=null;
        if(canaryHit || (c.latest>=c.boostAt && c.run===1)){
          c.lead=Math.min(NET_CLOCK_MAX_LEAD,c.lead+1);
          c.missTop=Math.max(c.missTop||0,c.lead);
          c.missRtt=c.lastRtt;
          c.boostAt=c.latest+(canaryHit?c.lead+2:45);
        }
        c.reduceAt=Math.max(c.reduceAt,c.latest+(canaryHit?180:48));
      }
      NETG.buf[c.latest]={A:netDecodeInput(m.a),B:netDecodeInput(m.b)};
    }
    return;
  }
  if (msg.t === 'error' && msg.code === 'version') {
    closeFriendRoom('游戏已更新，请刷新页面（Ctrl+F5 / 手机下拉刷新）后再进入联机。');
    return;
  }
  if (msg.t === 'udp') { void netUdpOnSignal(msg); return; }
  if (msg.t === 'latency') {
    ROOM.latency = { A: msg.a, B: msg.b };
    netLatencySample(msg.a, msg.b);
    syncFriendLatency();
    return;
  }
  if (msg.t === 'resume') {
    netHandleResume(msg);
    return;
  }
  if (msg.t === 'peer' && !ROOM.peer) {
    ROOM.peer = msg.from;
    ROOM.peerNick = typeof msg.nick === 'string' ? msg.nick.slice(0, 12) : '';
    if(window.Dec24){Dec24.seat(document.getElementById('friendSeatA'),'A');Dec24.seat(document.getElementById('friendSeatB'),'B')}
    ROOM.sharedKeyboard = msg.sharedKeyboard;
    if (NETG.room) friendDraftPeerJoined();   // 房主早已在选人界面等着
    else enterFriendDraft();
    if (ROOM.mode === 'lan') { lanStart(); lanLinkChanged(); }
    return;
  }
  if (msg.t === 'peerBack' && ROOM.match) {
    ROOM.peer = msg.from || ROOM.peer;     // 对手刷新页面后连接 id 可能不同
    if (msg.nick) ROOM.peerNick = String(msg.nick).slice(0, 12);
    ROOM.peerLost = null;
    setNetNotice('对手已重新连接', 2500);
    if (ROOM.mode === 'lan' && ROOM.side === 'A' && !lanOpen()) lanStart();
    syncEmoteDock();
    return;
  }
  if (msg.from !== ROOM.peer) return;
  // 局域网直连：握手信令 / 重连时的日志交接
  if (msg.t === 'rtc') { void lanOnSignal(msg); return; }
  if (msg.t === 'lanHello') { lanOnHello(msg); return; }
  if (msg.t === 'lanLog') { lanOnLog(msg); return; }
  if (msg.t === 'peerLost' && ROOM.match) {
    if (!ROOM.peerLost && NETG.on && NETG.perf) NETG.perf.peerLosses++;
    ROOM.graceSecs = Number(msg.secs) || NET_RESUME_GRACE_MS / 1000;
    ROOM.peerLost = { until: Date.now() + ROOM.graceSecs * 1000 };
    netRefreshPeerLost();
    return;
  }
  if (msg.t === 'bye' && ROOM.side === 'A' && !ROOM.match && NETG.room && !NETG.started) {
    friendDraftPeerLeft();   // 还没开打：房主留在选人界面，房间继续等人
    return;
  }
  if (msg.t === 'bye') {
    closeFriendRoom(msg.reason === 'timeout' && ROOM.match
      ? '对手断线超过 ' + (ROOM.graceSecs || NET_RESUME_GRACE_MS / 1000) + ' 秒没有回来，对局结束（判你获胜）。' : '对手已离开房间。');
    return;
  }
  const peerSide = ROOM.side === 'A' ? 'B' : 'A';
  if (msg.t === 'bw') {
    if (Array.isArray(msg.team)) {
      NETG.peerTeam = msg.team.slice(0, 3).map(key => bwBanKey(key) || null);
      NETG.peerSkins = sanitizeSkinLoadout(msg.skins, NETG.peerTeam, peerSide);
    }
    NETG.peerRnd = !!msg.rnd;
    if (!ROOM.match && brawlSetupVisible()) {
      brawlSetupSync();
      if (msg.q) { bwNetCastSetup(true, false); brawlSendCfg(); }
    }
  }
  if (msg.t === 'cfg' && ROOM.side === 'B' && BW_SECS_OPTS.includes(msg.secs) && msg.hp === 1) {
    const prevBo = ROOM.rules.bo || 1;
    ROOM.peerConfig = { secs: msg.secs, hp: msg.hp };
    ROOM.rules = normRules(msg);
    if (ROOM.rules.bo !== prevBo) ROOM.series = { A: 0, B: 0, over: false, winner: '' };
    if (!ROOM.match && brawlSetupVisible()) {
      BRAWL.secs = msg.secs;
      BRAWL.pickSecs = msg.secs;
      BRAWL.hpMul = msg.hp;
      if (typeof BRAWL_STAGE === 'object') BRAWL_STAGE.pick = ROOM.rules.stage;
      friendApplyRndRule();
      brawlSetupSync();
      syncSeriesUI();
    }
  }
  if (msg.t === 'rematch') {
    onPeerRematch(!!msg.want);
    return;
  }
  if (msg.t === 'emote') {
    showFriendEmote(peerSide, msg.id);
    return;
  }
  if (msg.t === 'ban' && !ROOM.match && !ROOM.picks[peerSide] && (msg.key === '' || bwBanKey(msg.key))) {
    friendApplyBan(peerSide, msg.key);
    if (!ROOM.match && brawlSetupVisible()) brawlSetupSync();
  }
  if (msg.t === 'ready' && !ROOM.match && validFriendTeam(msg.team)) {
    ROOM.picks[peerSide] = msg.team;
    ROOM.skins[peerSide] = sanitizeSkinLoadout(msg.skins, msg.team, peerSide);
    ROOM.rndPick[peerSide] = !!msg.rnd;
    startFriendMatchIfReady();
  }
  if (msg.t === 'start' && ROOM.side === 'B' && !ROOM.match && ROOM.picks.A && ROOM.picks.B
      && validFriendTeam(msg.a) && validFriendTeam(msg.b)
      && bwSameLineup(ROOM.picks.A, msg.a) && bwSameLineup(ROOM.picks.B, msg.b)) {
    netBeginMatch({ ...msg, skins: ROOM.skins }); // 以双方各自锁定的外观为准
  }
  if (msg.match !== ROOM.match || !NETG.on) return;
  // 追帧期间本端帧号还落在后面，对面的实时输入可能远超常规窗口，放宽上限
  // 对面的提前量可能和我不同（各自自适应），窗口按上限给
  const span = NETG.catchup ? 216000 : NET_DELAY_MAX * 2 + 4;
  if (!NETG.clock && msg.t === 'frame' && Number.isInteger(msg.frame) && Number.isInteger(msg.b)
      && msg.frame > (NETG.rb && !NETG.catchup ? NETG.rb.confirmed : battleFrame) && msg.frame <= battleFrame + span) {
    const frame = NETG.buf[msg.frame] || (NETG.buf[msg.frame] = {});
    const theirs = ROOM.side === 'A' ? 'B' : 'A';
    if (NETG.rb && (frame[theirs] || msg.b < 0 || msg.b > 2047)) return;
    if (!frame[theirs] && NETG.arrive) NETG.arrive[msg.frame] = performance.now();
    frame[theirs] = netDecodeInput(msg.b);
  }
  if (msg.t === 'slk' && Number.isInteger(msg.v)) netAdaptDelay(msg.v);
  if (msg.t === 'pz' && !NETG.clock) NETG.peerPaused = !!msg.on;
  if (msg.t === 'hash') {
    const remote = validSyncRemote(msg);
    if (remote && !(Object.keys(remote.roots).length && netSyncRemoteRoots(msg.frame, remote))) {
      netSyncCompare(msg.frame, remote, false);
    }
  }
}
function friendBanList(side){const list=ROOM.bans[side];return Array.isArray(list)?list:list?[list]:[];}
function friendBanned(key){return friendBanList('A').includes(key)||friendBanList('B').includes(key);}
function friendToggleBan(key){
  const keys=friendBanList(ROOM.side).slice(),i=keys.indexOf(key);
  if(i>=0)keys.splice(i,1);
  else if(keys.length<ROOM.rules.bans)keys.push(key);
  else {showFriendDraftNotice('禁用已满，先点已禁用角色取消');return;}
  ROOM.bans[ROOM.side]=keys;BW_BANS.my=keys[0]||'';ROOM.draftNotice='';
  if(ROOM.peer)netSend({t:'ban',keys});
  bwBanPicking=keys.length<ROOM.rules.bans?'my':'';brawlSetupSync();
}
function friendBanLocked() { return !!(ROOM.match || ROOM.picks[ROOM.side] || draft14&&!ROOM.rules.bans); }
const draftBar=document.getElementById('draftBar'),kickBtn=document.getElementById('draftKick');
kickBtn.onclick=()=>{if(ROOM.side==='A'&&ROOM.peer&&!ROOM.match)netSend({t:'kick',peer:ROOM.peer});};
function draftStatusUI(){
  const on=draft14&&!!NETG.room;draftBar.hidden=!on;draftBar.parentNode.classList.toggle('draft-active',on);
  if(!on)return;
  const mine=ROOM.side,other=mine==='A'?'B':'A';
  document.getElementById('draftCode').textContent=(ROOM.rules.blind?'暗箱':'普通')+' · 禁'+ROOM.rules.bans;
  const timer=document.getElementById('draftTimer'),s=Math.max(0,Math.ceil((ROOM.until-performance.now())/1000));
  timer.textContent=ROOM.until?s+'s':'';timer.title='建房 180 秒内未开战自动解散';timer.style.color=s<=30?'#ff7979':'';
  for(const [id,side,label] of [['draftMe',mine,'我方'],['draftOther',other,'对手']]){
    const e=document.getElementById(id),yes=!!(ROOM.readyFlags&&ROOM.readyFlags[side]);
    e.classList.toggle('yes',yes);
    const status=label+(yes?' ✓ 已准备':side===other&&!ROOM.peer?' · 等待加入':' · 未准备');
    if(!e.firstChild||e.firstChild.nodeType!==3)e.prepend(document.createTextNode(status));
    else if(e.firstChild.nodeValue!==status)e.firstChild.nodeValue=status;
    if(window.Dec24)Dec24.draft(e,side);
  }
  kickBtn.hidden=mine!=='A'||!ROOM.peer;
}
if(draft14)setInterval(()=>{if(NETG.room)draftStatusUI();},500);
function friendApplyBan(side, key) {
  if ((ROOM.bans[side] || '') === key) return;
  ROOM.bans[side] = key;
  if (side !== ROOM.side) NETG.peerBan = key;
  ROOM.draftNotice = '';
  const other = side === 'A' ? 'B' : 'A';
  if (key && ROOM.picks[other] && ROOM.picks[other].includes(key)) {
    delete ROOM.picks[other];
    delete ROOM.skins[other];
    delete ROOM.rndPick[other];
    if (other === ROOM.side) {
      NETG.myTeam = null;
      ROOM.draftNotice = '对手禁用了你阵容中的角色，请调整阵容后重新准备';
    } else ROOM.draftNotice = '禁用影响了对手的阵容，等待对手重新准备';
  }
}
function friendDraftLabel() {
  if (!ROOM.peer) return '等 待 对 手 加 入<span>WAITING</span>';
  if (ROOM.picks[ROOM.side]) return '等 待 对 手<span>WAIT</span>';
  return '准 备<span>READY</span>';
}
function friendDraftStatus() {
  if(draft14&&bwBanPicking)return '点角色禁用，再点取消 · 我方：'+(friendBanList(ROOM.side).map(k=>CHARS[k].name).join('、')||'未禁用');
  if (ROOM.draftNotice) return ROOM.draftNotice;
  if (!ROOM.peer) return (ROOM.premium?'充电房 · ':'')+'房间 ' + ROOM.code + ' 已开好 · ' + rulesText(ROOM.rules) + ' · 等待对手加入…'
    + (ROOM.rules.rnd ? '' : '（可先点 RANDOM 决定是否随机出战）');
  if (ROOM.picks[ROOM.side]) return '阵容已锁定，等待对手准备';
  if (BRAWL.myRnd) return (ROOM.rules.rnd ? '本房间双方随机' : '你选择了随机出战') + '：点「准备」后抽取阵容，入场时揭晓';
  if(draft14)return (ROOM.rules.blind?'暗箱 · 双方准备后揭晓':'选好阵容后点「准备」')+(ROOM.rules.bans?' · 双方禁用：'+(Array.from(new Set(friendBanList('A').concat(friendBanList('B')))).map(k=>CHARS[k].name).join('、')||'无'):' · 不禁用');
  return '选好阵容后点「准备」；默认不禁用，需要时点「禁用」再选角色';
}
function showFriendDraftNotice(message) {
  ROOM.draftNotice = message;
  bwSyncLabels();
}
function showFriendBattleNotice(message) {
  const notice = document.getElementById('friendBattleStatus');
  notice.textContent = message;
  notice.hidden = false;
}
function validFriendTeam(team) {
  return Array.isArray(team) && team.length === 3 && new Set(team).size === 3
    && team.every(key => bwBanKey(key) && !COMING_SOON_CHARS[key] && !friendBanned(key));
}
async function netBrawlStart() {
  if(NET_PROFILE.toy){
    const channel=ROOM.channel,peer=ROOM.peer,rev=ROOM.rev;
    if(!channel||!peer||ROOM.match||ROOM.picks[ROOM.side])return;
    if(!(await toyFanCheck())||channel!==ROOM.channel||peer!==ROOM.peer||rev!==ROOM.rev)return;
  }
  if (!ROOM.peer || ROOM.match || ROOM.picks[ROOM.side]) return;
  if (settings.bgm > 0 && bgmAudio && bgmAudio.paused) bgmPlay(bgmAudio);
  ROOM.draftNotice = '';
  const random = !!BRAWL.myRnd;
  const team = random ? friendRandomTeam() : BRAWL.myTeam.slice(0, 3);
  if (!validFriendTeam(team) || team.some(bwMyCharLocked)) {
    showFriendDraftNotice('请选择三名不同且未被禁用的角色');
    return;
  }
  bwBanPicking = '';
  ROOM.picks[ROOM.side] = team;
  ROOM.rndPick[ROOM.side] = random;
  NETG.myTeam = team;
  const skins = localSkinLoadout(team);
  ROOM.skins[ROOM.side] = skins;
  if(draft14){netSend({t:'ready',team,skins,rnd:random?1:0,rev:ROOM.rev,simpleClash:!!settings.simpleClash});bwRenderBans();bwSyncLabels();return;}
  netSend({ t: 'ban', key: BW_BANS.my });
  netSend({ t: 'ready', team, skins, rnd: random ? 1 : 0 });
  bwRenderBans();
  startFriendMatchIfReady();
}
/* 输入延迟（帧）由房主按实测延迟算好、随 start 下发，两端用同一个值 —— 锁步要求两边的
   「提前量」完全一致，否则缓冲区的帧号会错开。
   单程 ≈ (A→服务器 RTT + B→服务器 RTT) / 2，再加 25ms 抖动余量，向上取整成帧后 +1 帧处理余量。
   局域网约 3 帧（与旧版一致）；跨城 60ms 级 RTT 约 6~7 帧。测不到延迟时退回 6 帧。 */
const NET_DELAY_MIN = 2, NET_DELAY_MAX = 8, NET_DELAY_FALLBACK = 6;
function netLatencySample(a, b) {
  const h = ROOM.latHist || (ROOM.latHist = { A: [], B: [] });
  for (const [k, v] of [['A', a], ['B', b]]) {
    if (!Number.isFinite(v)) continue;
    h[k].push(v);
    if (h[k].length > 40) h[k].shift();
  }
}
function friendInputDelay() {
  if (netRollbackEnabled()) return 2;
  // 局域网直连：单程 ≈ 直连 RTT / 2，抖动小，余量给 12ms —— 一般是 2 帧（33ms），比经服务器快一截
  if (ROOM.mode === 'lan' && lanOpen() && Number.isFinite(LAN.rtt)) {
    const frames = Math.ceil((LAN.rtt / 2 + 12) / (1000 / 60)) + 1;
    return Math.max(NET_DELAY_MIN, Math.min(NET_DELAY_MAX, frames));
  }
  // 不只看最后一次测量：取最近约 40 秒里偏慢的那一档（90 分位），线路抖的时候开局就留够余量
  let { A: a, B: b } = ROOM.latency;
  const h = ROOM.latHist;
  if (h && h.A.length >= 3 && h.B.length >= 3) { a = netQuantile(h.A, 0.9); b = netQuantile(h.B, 0.9); }
  if (!Number.isFinite(a) || !Number.isFinite(b)) return NET_DELAY_FALLBACK;
  const frames = Math.ceil(((a + b) / 2 + 25) / (1000 / 60)) + 1;
  return Math.max(NET_DELAY_MIN + 1, Math.min(NET_DELAY_MAX, frames));
}
function validFriendDelay(value) {
  return Number.isInteger(value) && value >= NET_DELAY_MIN && value <= NET_DELAY_MAX ? value : NET_DELAY_FALLBACK;
}
function startFriendMatchIfReady() {
  if (brawlSetupVisible()) bwSyncLabels();
  if (ROOM.side !== 'A' || ROOM.match || !validFriendTeam(ROOM.picks.A) || !validFriendTeam(ROOM.picks.B)) return;
  const seed = crypto.getRandomValues(new Uint32Array(1))[0] || 1;
  const stage = typeof brawlResolveStage === 'function'
    ? brawlResolveStage(typeof BRAWL_STAGE === 'object' ? BRAWL_STAGE.pick : ROOM.rules.stage)
    : 'shinjuku';
  const match = { t: 'start', match: ROOM.id + '-' + seed, seed, a: ROOM.picks.A, b: ROOM.picks.B,
    simpleClash: !!settings.simpleClash, secs: BRAWL.secs, hp: 1, skins: ROOM.skins,
    delay: friendInputDelay(), ra: ROOM.rndPick.A ? 1 : 0, rb: ROOM.rndPick.B ? 1 : 0, stage };
  netSend(match);
  netBeginMatch(match);
}
function netBeginMatch(match) {
  if (match.hp !== 1) return closeFriendRoom('联机仅支持 1 倍血量，请双方更新游戏。');
  // 清空选人状态前保留本局自己确认的外观；不改服务器原始消息和对手配装。
  const lockedLook = ROOM.picks[ROOM.side] && ROOM.skins[ROOM.side];
  ROOM.match = match.match;
  ROOM.picks = {};
  ROOM.bans = {};
  ROOM.skins = {};
  ROOM.rematch = { A: false, B: false };
  if (ROOM.series.over) ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.savedClash = settings.simpleClash;
  NETG.room = null;
  NET.on = false;
  NETG.peerTeam = null;
  NETG.peerSkins = null;
  NETG.peerBan = '';
  NETG.myTeam = null;
  BRAWL.myTeam = match.a;
  BRAWL.foeTeam = match.b;
  // 随机出战的一方：入场前阵容显示问号（两端都按 start 里的 ra / rb 设，开局状态一致）
  BRAWL.myRnd = !!match.ra;
  BRAWL.foeRnd = !!match.rb;
  BRAWL.myKeep = BRAWL.foeKeep = BRAWL.myHidden = BRAWL.foeHidden = null;
  BRAWL.secs = match.secs;
  BRAWL.pickSecs = match.secs;
  BRAWL.hpMul = 1;
  BRAWL.aiKey = 'miwa';
  if (typeof BRAWL_STAGE === 'object' && typeof brawlNormStage === 'function') {
    BRAWL_STAGE.active = brawlNormStage(match.stage || 'shinjuku', true);
  }
  settings.simpleClash = match.simpleClash;
  Object.assign(NETG, {
    on: true, started: true, seed: match.seed, mySide: ROOM.side, delay: validFriendDelay(match.delay),
    waitFrames: 0, desync: 0, peerPaused: false, log: [], hash: {}, rootsSent: 0, diffWait: null, diffLocated: false,
    perf: Object.assign(netPerfNew(), {room:/^\d{6}$/.test(ROOM.code) ? String(ROOM.code) : '',
      match:/^\d{1,10}-\d{1,10}-\d{1,10}$/.test(match.match) ? match.match : '', side:ROOM.side === 'B' ? 'B' : 'A'}),
    resumes:0, lastResume:null,
    sentTo: 0, arrive: {}, slack: [], waitSince: 0, adaptHold: 0, adaptGood: 0, delayChanges: 0,
    matchSkins: { A: sanitizeSkinLoadout(match.skins && match.skins.A, match.a, 'A'), B: sanitizeSkinLoadout(match.skins && match.skins.B, match.b, 'B') }
  });
  const ownLook = NETG.matchSkins[ROOM.side];
  if (lockedLook && lockedLook.gojo === 'gojoCat' && ownLook && !ownLook.gojo &&
      (ROOM.side === 'A' ? match.a : match.b).includes('gojo') && catSkinAccess()) ownLook.gojo = 'gojoCat';
  // 重演这一局所需的全部开局信息（分歧报告 / 以后的录像与重连共用）
  NETG.matchConfig = { match: match.match, seed: match.seed, a: match.a, b: match.b, secs: match.secs, hp: match.hp,
    simpleClash: !!match.simpleClash, delay: NETG.delay, skins: NETG.matchSkins };
  NETG.startMsg = match;            // 原样留着：重连时与服务器下发的那份核对
  battleFrame = 0;
  NETG.myBits = {};
  NETG.clock=draft14 && ROOM.mode==='net' && ROOM.match && ROOM.channel ?
    {latest:NETG.delay,A:0,B:0,skip:0,lead:4,pending:new Map(),gap:0,run:0,longest:0,boostAt:0,reduceAt:120,low:0,total:0,peak:0,sendGap:0,both:0,misses:[],waitLog:[]} : null;
  NETG.perf.clock=NETG.clock;
  NETG.rb = netRollbackEnabled() ? rbCreate() : null;
  seedBattleRng(match.seed);
  syncFriendLatency();
  roomScreen.hidden = true;
  // 开局初始化（站位、首回合实体）同样要用确定性数学，否则第 0 帧就可能差一位
  withDetMath(startBrawlWithTeams);
  syncSeriesUI();
  syncEmoteDock();
  netSaveResumeSession();
}
function netRoundEnter() {
  Object.assign(NETG, { buf: {}, inA: {}, inB: {}, prevA: {}, prevB: {}, hash: {}, touch: {}, tap: {} });
  ROOM.keyboard = {};
  ROOM.remoteKeys = {};
  ROOM.remoteTaps = {};
  for (let frame = 1; frame <= NETG.delay; frame++) NETG.buf[frame] = { A: {}, B: {} };
}
// 协议14只改变本人的发送队列，不改变服务器60Hz、对手提前量或回滚窗口。
// 服务端接收未来36帧，预留估帧及调度余量。局域网和旧协议仍走原来的延迟。
const NET_CLOCK_MAX_LEAD=24;
function netClockLead(c,side){
  if(c.checked===c.latest)return;
  c.checked=c.latest;
  // A single RTT spike must not lock the next several seconds of controls into the send queue.
  const history=ROOM.latHist && ROOM.latHist[side];
  const samples=history?history.slice(-5):[];
  const current=ROOM.latency[side];
  const typical=samples.length>=3?netQuantile(samples,.5):Number.isFinite(current)?current:40;
  // 两个新样本恢复就不再沿用开局的高 RTT；单次尖峰不直接堆满发送队列。
  const recent=samples.length>=2?Math.max(samples[samples.length-1],samples[samples.length-2]):typical;
  const base=Math.min(typical,recent);
  const rtt=Number.isFinite(current)?Math.max(base,Math.min(current,base+12)):base;
  const fast=samples.length>=4 && netQuantile(samples,.8)<=10 && current<=10 && c.latest>=120;
  // latest 是已走过下行的确认帧，发回去还需上行，按完整 RTT 留量。
  const desired=fast?2:Math.min(NET_CLOCK_MAX_LEAD,Math.max(3,Math.ceil(rtt*.06+1.45)));
  c.desired=desired;c.lastRtt=rtt;
  if(desired>c.lead){c.lead=desired;c.canary=null;}
  if(desired>=(c.missTop||0) || (c.missTop && (fast || (Number.isFinite(c.missRtt) && rtt<=c.missRtt-15)))){
    c.missTop=0;c.canary=null;c.reduceAt=Math.min(c.reduceAt,c.latest+6);
  }
  // RTT 可能滞后。连续丢输入时按确认帧数分步补偿，而非仅在首帧加一次。
  // 在发送端判断，避免积压回包一口气抬满队列；每次调节后等反馈回来。
  if(c.run>=3 && c.latest>=(c.retryAt||0)){
    c.canary=null;
    c.lead=Math.min(NET_CLOCK_MAX_LEAD,c.lead+(c.run>=9?4:2));
    c.missTop=Math.max(c.missTop||0,c.lead);
    c.missRtt=rtt;
    c.retryAt=Math.max(c.latest+c.lead+2,(NETG.sentTo||0)+2);
    c.reduceAt=Math.max(c.reduceAt,c.latest+48);
  }else if(desired<c.lead && c.latest>=c.reduceAt && !c.canary){
    if((c.missTop||0)>desired){
      c.canary={lead:c.lead-1,frame:0};
    }else{
      c.lead--;
      c.reduceAt=c.latest+(c.lead>=8?3:10);
    }
  }
  // 高 RTT 时让本地实战靠近服务器当前帧，而不是跟着延后的回包画面走。
  // 至少留两帧给抖动，慢设备重算太贵时只保留原窗口。
  c.viewLead=c.lead>=7?4:c.lead>=5?3:1;
  // 到达整数帧再轮询会损失近一帧的上行余量。只在高延迟线上提前半拍发。
  c.sendMargin=c.lead>=8?0.65:0;
}
function netSubmitControls(){
  const next = battleFrame + 1;
  const side = ROOM.side;
  /* 本方输入只要求「帧号连续」：提前量（输入延迟）是各端自己的事，对局中可以随时调——
     调大：把中间空出来的帧用同一份输入补上；调小：已经发到的帧不重发，等帧号追上来再接着发。
     对面 / 服务器看到的永远是一条不断号的输入流，确定性不受影响。 */
  const c=NETG.clock;
  if(c)netClockLead(c,side);
  // Continue submitting during delayed or out-of-order delivery; never depend on the peer clock.
  const estimated=c && c.pulse ? Math.floor(c.pulseFrame+Math.min(500,performance.now()-c.pulse)*.06+(c.sendMargin||0)) : 0;
  let sent = Math.max(NETG.sentTo || 0, next - 1);
  if(c)sent=Math.max(sent,c.latest);
  while (NETG.buf[sent + 1] && NETG.buf[sent + 1][side]) sent++;     // 开局预填 / 重连灌回来的
  const probing=c && c.canary && !c.canary.frame;
  const lead=probing?c.canary.lead:c?c.lead:NETG.delay;
  const rawTarget=c?Math.max(c.latest,estimated)+lead:next+NETG.delay;
  const target=probing?Math.min(rawTarget,sent+1):rawTarget;
  if (sent < target) {
    if(c){
      if(probing)c.canary.frame=target;
      const now=performance.now();
      if(c.lastSend&&now-c.lastSend>c.sendGap){c.sendGap=now-c.lastSend;c.sendAt=sent+1;}
      c.lastSend=now;c.total+=target-sent;
      if(c.lead<=3)c.low+=target-sent;
      c.peak=Math.max(c.peak,c.lead);
    }
    const input = {};
    for (const action of ROOM_ACTIONS) {
      if (ROOM.keyboard[action] || NETG.touch[action] || NETG.tap[action]) input[action] = true;
    }
    if (NETG.ax < 0) input.left = true;
    if (NETG.ax > 0) input.right = true;
    if (NETG.axd > 0) input.down = true;
    input.manualAim = settings.aimMode === 'manual';
    if(c&&c.press&&c.press.action&&NETG.tap[c.press.action]){
      if(!c.timing)c.timing={frames:new Map(),n:0,total:0,max:0};
      c.timing.frames.set(sent+1,c.press);
      if(c.timing.frames.size>64)c.timing.frames.delete(c.timing.frames.keys().next().value);
    }
    if(c)c.press=null;
    NETG.tap = {};
    ROOM.remoteTaps = {};
    // 线上只传 11 位整数（比 JSON 对象小约 90%）；本端也用「编码再解码」后的那份，
    // 保证两端喂给 update 的输入对象逐字相同
    const bits = netEncodeInput(input);
    for (let f = sent + 1; f <= target; f++) {
      const slot = NETG.buf[f] || (NETG.buf[f] = {});
      slot[side] = netDecodeInput(bits);
      netSend({ t: 'frame', match: ROOM.match, frame: f, b: bits });
    }
    sent = target;
  }
  NETG.sentTo = sent;
}
// Separate timer from requestAnimationFrame. Same input cursor: no resampling or duplicate tap.
let netPumpTimer=0;
function netClockPump(){
  if(!NETG.on||!NETG.clock||NETG.catchup||ROOM.reconnect||paused||endFrozen||state!=='play'||BRAWL.phase==='matchEnd')return;
  netSubmitControls();
}
function netViewTarget(c){
  const r=NETG.rb;
  if(!c||!r||!r.limit||r.barrier||NETG.desync||NETG.catchup||ROOM.reconnect||ROOM.peerLost||BRAWL.phase!=='fight'||!c.received)return 0;
  return Math.min(r.limit-2,r.stats.peak>9?1:c.viewLead||1);
}
function netViewCatchup(){
  const c=NETG.clock,lead=netViewTarget(c);
  if(!lead||battleFrame<(c.viewNext||0)||performance.now()-c.received>42)return false;
  // 已确认的积压先走原有追帧；这里每 10 帧至多多走一步，不越过已发送的本机输入。
  if(battleFrame>=c.latest+lead-1||battleFrame+1>NETG.sentTo)return false;
  c.viewNext=battleFrame+10;return true;
}
function netCanStep() {
  if (NETG.rb && !NETG.catchup) rbReconcile();
  const c=NETG.clock,next=battleFrame+1;
  if(c && NETG.catchup)return next<=c.latest && !!NETG.buf[next];
  if(c && !netPumpTimer)netPumpTimer=setInterval(netClockPump,8);
  netSubmitControls();
  const frame = NETG.buf[next];
  if(c && next>c.latest+2){
    // 只在实战确认流短暂中断时借用已有回滚窗口，不增加预发量或预测本机未提交的操作。
    const age=c.received?performance.now()-c.received:0;
    if(!NETG.rb||!c.received||next>c.latest+Math.min(NETG.rb.limit,Math.max(2,netViewTarget(c)+1)+Math.floor(age*.06)))return false;
  }
  if (NETG.rb && !NETG.catchup) return rbPrepare(next,frame);
  const ready = !NETG.peerPaused && !!(frame && frame.A && frame.B);
  netSlackTrack(next, ready);
  return ready;
}
/* ---------- 自适应输入延迟（对局中） ----------
   每端记录「对面的输入比我需要它时早到多少」（slack，毫秒；晚到 = 负数 = 画面停住等了这么久），
   每秒把最近 3 秒里最差的那 2% 告诉对面；对面据此调自己的提前量：
   常常晚到 → 加大（一次最多 +2 帧）；一直很宽裕（连续两次 > 40ms）→ 减 1 帧，手感更跟手。 */
const NET_SLACK_WINDOW = 180, NET_ADAPT_HOLD_MS = 3500;
function netSlackTrack(f, ready) {
  if (NETG.catchup || NETG.peerPaused) { NETG.waitSince = 0; return; }
  const now = performance.now();
  if (!ready) { if (!NETG.waitSince) NETG.waitSince = now; return; }
  const arrived = NETG.arrive && NETG.arrive[f];
  const slack = NETG.waitSince ? -(now - NETG.waitSince) : (arrived ? now - arrived : 0);
  NETG.waitSince = 0;
  if (NETG.arrive) delete NETG.arrive[f];
  const ring = NETG.slack || (NETG.slack = []);
  ring.push(slack);
  if (ring.length > NET_SLACK_WINDOW) ring.shift();
  if (f % 60 === 0 && ring.length >= 120) {
    netSend({ t: 'slk', match: ROOM.match, v: Math.round(netQuantile(ring, 0.02)), n: ring.length });
  }
}
function netQuantile(values, q) {
  const s = [...values].sort((x, y) => x - y);
  return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0;
}
function netDelayFloor() {
  return ROOM.mode === 'lan' && typeof lanOpen === 'function' && lanOpen() ? NET_DELAY_MIN : NET_DELAY_MIN + 1;
}
/* 对面告诉我：我的输入在它那里最差早到 v 毫秒（负数 = 让它等了） */
function netAdaptDelay(v) {
  if (NETG.rb) return;
  const now = performance.now();
  if (!NETG.on || NETG.catchup || now < (NETG.adaptHold || 0)) return;
  const before = NETG.delay;
  if (v < -4) {
    NETG.delay = Math.min(NET_DELAY_MAX, NETG.delay + Math.min(2, Math.ceil(-v / (1000 / 60))));
    NETG.adaptGood = 0;
  } else if (v > 40) {
    if (++NETG.adaptGood >= 2) { NETG.delay = Math.max(netDelayFloor(), NETG.delay - 1); NETG.adaptGood = 0; }
  } else {
    NETG.adaptGood = 0;
  }
  if (NETG.delay !== before) {
    NETG.adaptHold = now + NET_ADAPT_HOLD_MS;      // 对面的统计窗口里还是旧数据，等它刷新完再看
    NETG.delayChanges = (NETG.delayChanges || 0) + 1;
    syncFriendLatency();
  }
}function netApplyFrame() {
  const predicted = NETG.rb && NETG.rb.active;
  const frame = predicted ? predicted.inputs : NETG.buf[battleFrame];
  NETG.inA = frame.A;
  NETG.inB = frame.B;
  if (!predicted) netLogInput(battleFrame, frame.A, frame.B);
  const timing=NETG.clock&&NETG.clock.timing;
  if(timing&&timing.frames.has(battleFrame)){
    const press=timing.frames.get(battleFrame);timing.frames.delete(battleFrame);
    const prev=ROOM.side==='A'?NETG.prevA:NETG.prevB;
    if(frame[ROOM.side][press.action]&&!prev[press.action]){
      const ms=performance.now()-press.at;
      timing.n++;timing.total+=ms;timing.max=Math.max(timing.max,ms);
    }
  }
  for (const action of ROOM_ACTIONS) {
    if (frame.A[action] && !NETG.prevA[action]) p1Act(action);
    if (frame.B[action] && !NETG.prevB[action]) p2KeyAction(action);
  }
  NETG.prevA = frame.A;
  NETG.prevB = frame.B;
  if (!predicted) delete NETG.buf[battleFrame];
}
function netWaitTick() { NETG.waitFrames++; }
// 同步校验：摘要算法与分歧报告见 net-sync.js
function netAfterFrame() {
  if (NETG.rb) {
    if (NETG.rb.active) return rbFinish();
    NETG.rb.confirmed = battleFrame;
  }
  if (battleFrame % SYNC_EVERY || !A || !B) return;
  const perf = NETG.perf;
  const t0 = perf ? performance.now() : 0;
  const sync = netSyncDigest();
  if (perf) netPerfSample(perf.hash, performance.now() - t0);
  netSyncCompare(battleFrame, sync, true);
  // 平时只发总摘要（经服务器时是 11 字节的二进制）；对不上时 net-sync.js 再交换分项摘要定位
  netSend({ t: 'hash', match: ROOM.match, frame: battleFrame, value: sync.value });
}
function netRecordPress(action){
  if(NETG.on&&NETG.clock&&!NETG.catchup&&!paused&&BRAWL.phase==='fight')NETG.clock.press={action,at:performance.now()};
}
function netTouchTap(action, held = true) {
  NETG.touch[action] = held;
  if (held){NETG.tap[action] = true;netRecordPress(action);}
}
function netPeerName() { return ROOM.side === 'A' ? '2P' : '1P'; }
function netEndMatch() {
  clearInterval(netPumpTimer);netPumpTimer=0;
  NETG.clock=null;
  NETG.rb = null;
  if (ROOM.savedClash !== null) settings.simpleClash = ROOM.savedClash;
  ROOM.savedClash = null;
  ROOM.match = '';
  ROOM.peerLost = null;
  netClearResumeSession();
  if (NETG.catchup) { NETG.catchup = null; sfxMuted = false; }
  NETG.on = NETG.started = NETG.peerPaused = false;
  NETG.mySide = 'A';
  NETG.matchSkins = null;
  syncFriendLatency();
  document.getElementById('friendMusic').hidden = true;
  document.getElementById('friendBattleStatus').hidden = true;
  syncSeriesUI();
  syncEmoteDock();
  syncRematchUI(true);
}
function netReturnRoom() {
  if (!ROOM.match || !ROOM.channel) return false;
  if (BRAWL.phase !== 'matchEnd') {
    closeFriendRoom('已退出对局。');
    return true;
  }
  netSend({ t: 'over', match: ROOM.match });   // 服务器丢掉这一局的日志：之后掉线不再保座
  netEndMatch();
  mode = 'story';
  state = 'start';
  document.getElementById('end').style.display = 'none';
  enterFriendDraft();
  return true;
}
function netBye() {
  if (ROOM.reconnect) { clearTimeout(ROOM.reconnect.timer); ROOM.reconnect = null; }
  setNetNotice('');
  if (!ROOM.channel) return;
  if (!ROOM.offlineLan) void lobbyRequest('leave', { code: ROOM.code, token: ROOM.token }).catch(() => {});
  netSend({ t: 'bye' });
  lanReset();
  const socket = ROOM.channel;
  ROOM.channel = null;
  ROOM.offlineLan = false;
  socket.close();
  netAuxClose();
  netUdpReset();
  NET_UDP.off = false; NET_UDP.fails = 0; NET_UDP.retryAt = 0;
  ROOM.token = '';
  ROOM.publicNick = '';
  ROOM.peer = '';
  ROOM.peerNick = '';
  ROOM.resumeFresh = false;
  ROOM.sharedKeyboard = false;
  ROOM.latency = { A: null, B: null };
  syncFriendLatency();
  ROOM.picks = {};
  ROOM.bans = {};
  ROOM.skins = {};
  ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.rematch = { A: false, B: false };
  ROOM.peerConfig = null;
  netEndMatch();
  hideFriendEmotes();
  if (ROOM.savedSetup) {
    Object.assign(BRAWL, ROOM.savedSetup.battle);
    Object.assign(BW_BANS, ROOM.savedSetup.bans);
    P2.on = ROOM.savedSetup.p2;
    charKey = ROOM.savedSetup.charKey;
    ROOM.savedSetup = null;
  }
  NET.on = false;
  NETG.room = NETG.myTeam = NETG.peerTeam = null;
  refreshQualityView();
  NETG.peerSkins = null;
  NETG.peerBan = '';
}
function leaveFriendDraft() {
  if (!NETG.room) return false;
  netBye();
  document.getElementById('brawlSetup').style.display = 'none';
  showTitle();
  openFriendRoom();
  return true;
}
function closeFriendRoom(message) {
  const inMatch = NETG.started || !!NETG.room;
  netBye();
  if (inMatch) {
    if (shareFromEnd) {
      shareFromEnd = false;
      shareToBrawl = false;
      closeShare();
    }
    brawlQuitToTitle();
  }
  if (roomScreen.hidden) openVerifiedLobby();
  renderFriendRoom(message);
  void refreshFriendLobby();
}
// ---------- 大厅控件 ----------
for (const tab of document.querySelectorAll('#friendRoom .fr-modes button')) {
  tab.onclick = () => setLobbyMode(tab.dataset.mode);
}
document.getElementById('friendSearch').addEventListener('input', event => {
  LOBBY.search = event.target.value;
  renderRoomList();
});
for (const chip of document.querySelectorAll('#friendRoom .fr-chip')) {
  chip.onclick = () => {
    LOBBY.filters[chip.dataset.filter] = !LOBBY.filters[chip.dataset.filter];
    syncLobbyControls();
    saveLobbyPrefs();
    renderRoomList();
  };
}
document.getElementById('friendSort').onchange = event => {
  LOBBY.sort = event.target.value;
  saveLobbyPrefs();
  renderRoomList();
};
document.getElementById('friendRefresh').onclick = () => void refreshFriendLobby(true);
document.getElementById('friendQuick').onclick = () => void quickJoin();
document.getElementById('friendCreateForm').onsubmit = event => {
  event.preventDefault();
  void enterFriendRoom({ host: true });
};
document.getElementById('friendJoinForm').onsubmit = event => {
  event.preventDefault();
  void enterFriendRoom({ host: false, code: roomCode.value });
};
roomCode.addEventListener('input', () => { roomCode.value = roomCode.value.replace(/\D/g, '').slice(0, 6); });
document.getElementById('friendPwForm').onsubmit = event => {
  event.preventDefault();
  const room = LOBBY.pwRoom;
  if (!room) return;
  if (!joinPassword.value) {
    document.getElementById('friendPwError').textContent = '请输入密码';
    return;
  }
  void enterFriendRoom({ host: false, code: room.code, password: joinPassword.value });
};
document.getElementById('friendPwCancel').onclick = closePasswordDialog;
document.getElementById('friendCodeCopy').onclick = async () => {
  let copied = false;
  try { await navigator.clipboard.writeText(ROOM.code); copied = true; } catch (e) { /* 没有剪贴板权限 */ }
  renderFriendRoom(copied ? '已复制房间号 ' + ROOM.code : '房间号：' + ROOM.code + '（请手动复制）');
};
function backFromFriendRoom() {
  if(activeQueue)cancelQueue();
  if (!pwDialog.hidden) { closePasswordDialog(); return; }
  if (!ROOM.channel) {
    roomScreen.hidden = true;
    showTitle();
    document.getElementById('friendRoomButton').focus({ preventScroll: true });
    return;
  }
  netBye();
  renderFriendRoom();
  void refreshFriendLobby(true);
}
document.getElementById('friendClose').onclick = backFromFriendRoom;
document.getElementById('friendPals').onclick = event => {
  const choice = event.target.closest('button[data-pal]');
  if (choice) brawlApplySkin(choice.dataset.pal);
};
window.addEventListener('keydown', event => {
  if (roomScreen.hidden || event.key !== 'Escape') return;
  event.preventDefault();
  event.stopImmediatePropagation();
  backFromFriendRoom();
}, true);
syncLobbyControls();
// 对局中关页面 / 刷新：让服务器保座，10 秒内可重连。
window.addEventListener('pagehide', () => {
  if(activeQueue)cancelQueue();
  if (ROOM.offlineLan || !netInMatch()) netBye();
});
setInterval(() => {
  if (!ROOM.channel) {
    void refreshFriendLobby();
    return;
  }
  if (!ROOM.peer && ROOM.side === 'B' && !ROOM.match && !ROOM.resumeFresh && Date.now() - ROOM.lastSeen > 8000) {
    closeFriendRoom('没有找到房间，请检查房间码。');
  }
  netWatchdog();
  netRefreshPeerLost();
  if (netInMatch()) netSaveResumeSession();
  // 卡帧自愈：这一秒里锁步一直在等、帧号没动 → 补发最近的本方输入
  if (NETG.on && ROOM.match && !NETG.catchup && !NETG.peerPaused && !ROOM.peerLost) {
    const stalled = battleFrame === ROOM.stallFrame && NETG.waitFrames > (ROOM.stallWait || 0);
    if (stalled) NETG.resends = (NETG.resends || 0) + (netResendRecent() ? 1 : 0);
    ROOM.stallFrame = battleFrame;
    ROOM.stallWait = NETG.waitFrames;
  }
  if (ROOM.mode === 'lan') lanLinkChanged();
}, 1000);
// 手机切回前台 / 网络恢复：立刻检查连接，不等看门狗
document.addEventListener('visibilitychange', () => { if (!document.hidden) netWatchdog(3000); });
window.addEventListener('online', () => netWatchdog(0));

/* ================= 断线重连（P2） ================= */
function netInMatch() {
  return !!(ROOM.resumeFresh || (ROOM.match && NETG.on));
}
function setNetNotice(text, hideAfter) {
  const notice = document.getElementById('friendBattleStatus');
  clearTimeout(ROOM.noticeTimer);
  if (!text) {
    if (ROOM.netNotice) notice.hidden = true;
    ROOM.netNotice = false;
    return;
  }
  if (NETG.desync && !ROOM.netNotice && !notice.hidden) return;   // 别盖掉「不同步」的诊断提示
  notice.textContent = text;
  notice.hidden = false;
  ROOM.netNotice = true;
  if (hideAfter) ROOM.noticeTimer = setTimeout(() => setNetNotice(''), hideAfter);
}
function netRefreshPeerLost() {
  if (!ROOM.peerLost) return;
  const left = Math.max(0, Math.ceil((ROOM.peerLost.until - Date.now()) / 1000));
  setNetNotice((NETG.clock?'对手断线，对战继续 · ':'对手网络断开，等待重连… ') + left + ' 秒');
}
/* 连接看起来还开着、其实已经死了（手机换网、切后台被系统冻结）：超过 limit 毫秒没收到任何消息就重建 */
function netWatchdog(limit = NET_WATCHDOG_MS) {
  if (ROOM.offlineLan || !netInMatch() || ROOM.reconnect || !ROOM.channel) return;
  if (ROOM.channel.readyState === WebSocket.OPEN && Date.now() - (ROOM.lastMsgAt || 0) <= limit) return;
  if (ROOM.channel.readyState === WebSocket.CONNECTING) return;
  netScheduleReconnect(true);
}
function netScheduleReconnect(now) {
  const r = ROOM.reconnect || (ROOM.reconnect = { tries: 0, deadline: Date.now() + NET_RESUME_GRACE_MS });
  if (Date.now() >= r.deadline) {
    closeFriendRoom('网络中断超过 10 秒，对局已结束。');
    return;
  }
  setNetNotice('网络断开，正在重新连接…');
  const wait = now ? 0 : Math.min(4000, 500 * 2 ** r.tries);
  r.tries++;
  clearTimeout(r.timer);
  r.timer = setTimeout(() => {
    if (ROOM.reconnect !== r) return;
    if (Date.now() >= r.deadline) return closeFriendRoom('网络中断超过 10 秒，对局已结束。');
    openRoomSocket(true);
  }, Math.min(wait, Math.max(0, r.deadline - Date.now())));
}

// ---------- 会话：刷新页面后凭它重连 ----------
function netSaveResumeSession() {
  if (!ROOM.code || !ROOM.token) return;
  try {
    sessionStorage.setItem(NET_RESUME_KEY, JSON.stringify({
      code: ROOM.code, token: ROOM.token, side: ROOM.side, id: ROOM.id, match: ROOM.match, at: Date.now(),
      mode: ROOM.mode, name: ROOM.name, nick: ROOM.peerNick
    }));
  } catch (e) { /* 隐私模式存不下：只是刷新后不能续上 */ }
}
function netClearResumeSession() {
  try { sessionStorage.removeItem(NET_RESUME_KEY); } catch (e) {}
}
function netReadResumeSession() {
  try {
    const s = JSON.parse(sessionStorage.getItem(NET_RESUME_KEY) || 'null');
    if (s && /^\d{6}$/.test(s.code) && typeof s.token === 'string' && (s.side === 'A' || s.side === 'B')
        && Date.now() - s.at < NET_RESUME_GRACE_MS) return s;
  } catch (e) {}
  netClearResumeSession();
  return null;
}
/* 页面加载完：上次是对局中刷新 / 误关 → 自动连回去 */
async function netTryResumeSession() {
  const s = netReadResumeSession();
  if (!s || ROOM.channel || !netAvailable()) return;
  if(NET_PROFILE.toy){
    if(!(await toyFanCheck())){netClearResumeSession();return;}
    if(ROOM.channel||!netReadResumeSession())return;
  }
  if (s.mode === 'lan' && !HAS_LOCAL_CODE_MODE) { netClearResumeSession(); return; }
  Object.assign(ROOM, { code: s.code, token: s.token, side: s.side, id: s.id, match: '', peer: '',
    mode: s.mode === 'lan' ? 'lan' : 'net', name: s.name || '', peerNick: s.nick || '',
    lastSeen: Date.now(), resumeFresh: true });
  document.getElementById('titleScreen').style.display = 'none';
  setNetNotice('正在恢复联机对局…');
  openRoomSocket(true);
}
if (document.readyState === 'complete') setTimeout(netTryResumeSession, 300);
else window.addEventListener('load', () => setTimeout(netTryResumeSession, 300));

// ---------- 收到服务器的 resume ----------
function netDecodeLog(b64) {
  const bin = atob(b64 || '');
  const out = new Array(bin.length >> 1);
  for (let i = 0; i < out.length; i++) out[i] = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8);   // 小端
  return out;
}
function netHandleResume(msg) {
  if (ROOM.channel) ROOM.channel.resumed = true;
  if (ROOM.reconnect) { clearTimeout(ROOM.reconnect.timer); ROOM.reconnect = null; }
  if (!msg.start) {
    ROOM.resumeFresh = false;
    closeFriendRoom('对局已经结束，无法恢复。');
    return;
  }
  ROOM.peer = msg.peer || ROOM.peer;
  if (msg.peerNick) ROOM.peerNick = String(msg.peerNick).slice(0, 12);
  if (msg.mode === 'lan' || msg.mode === 'net') ROOM.mode = msg.mode;
  ROOM.peerLost = msg.peerLost ? { until: Date.now() + msg.peerLost * 1000 } : null;
  const inPlace = !ROOM.resumeFresh && NETG.on && ROOM.match === msg.start.match;
  if (msg.p2p) {
    // 局域网对局：服务器没有输入日志，向对手要（见 friend-lan.js）
    lanResume(msg, inPlace);
    if (ROOM.peerLost) netRefreshPeerLost();
    return;
  }
  const logs = { A: netDecodeLog(msg.a), B: netDecodeLog(msg.b) };
  if (inPlace) netResumeInPlace(logs);
  else netResumeFromLog(msg.start, logs);
  if (ROOM.peerLost) netRefreshPeerLost();
}
/* ① 页面没刷新、对局还在内存里：补上掉线期间对面发来的输入，重发服务器没收到的本方输入，接着打 */
function netResumeInPlace(logs) {
  const mine = ROOM.side, theirs = mine === 'A' ? 'B' : 'A';
  if(NETG.clock){
    const c=NETG.clock;
    const end=Math.min(logs.A.length,logs.B.length)-1;
    for(let f=NETG.rb.confirmed+1;f<=end;f++)NETG.buf[f]={A:netDecodeInput(logs.A[f]),B:netDecodeInput(logs.B[f]),sealed:true};
    c.latest=Math.max(c.latest,end);
    for(const f of c.pending.keys())if(f<=c.latest)c.pending.delete(f);
    NETG.resumes++;NETG.lastResume={kind:'inPlace',frame:battleFrame,resent:0};
    setNetNotice('已重新连接',2000);return;
  }
  const peerLog = logs[theirs], myLog = logs[mine];
  for (let f = (NETG.rb ? NETG.rb.confirmed : battleFrame) + 1; f < peerLog.length; f++) {
    const slot = NETG.buf[f] || (NETG.buf[f] = {});
    if (!slot[theirs]) slot[theirs] = netDecodeInput(peerLog[f]);
  }
  // 本方：服务器已有到 myLog.length-1。之后的帧，跑过的在输入日志里，没跑的还在缓冲区里
  let resent = 0;
  for (let f = myLog.length; ; f++) {
    let bits;
    if (NETG.rb && NETG.buf[f] && NETG.buf[f][mine]) bits = netEncodeInput(NETG.buf[f][mine]);
    else if (f <= battleFrame) bits = NETG.log && NETG.log[f * 2 + (mine === 'A' ? 0 : 1)];
    else if (NETG.buf[f] && NETG.buf[f][mine]) bits = netEncodeInput(NETG.buf[f][mine]);
    if (bits === undefined) break;
    netSend({ t: 'frame', match: ROOM.match, frame: f, b: bits });
    resent++;
  }
  NETG.resumes = (NETG.resumes || 0) + 1;
  NETG.lastResume = { kind: 'inPlace', frame: battleFrame, resent };
  setNetNotice('已重新连接', 2000);
}
/* ② 刷新了页面：按开局配置重开这一局，把日志里双方的输入灌进缓冲区，然后快速空跑追到当前帧。
   战斗是确定性的（P0），同样的种子 + 同样的输入 ⇒ 追完的状态与对面逐字相同。 */
function netResumeFromLog(start, logs) {
  ROOM.resumeFresh = false;
  for (const id of ['titleScreen', 'start', 'end', 'brawlSetup']) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }
  roomScreen.hidden = true;
  NET.on = false;
  NETG.room = null;
  ROOM.picks = {}; ROOM.bans = {}; ROOM.skins = {};
  netBeginMatch(start);
  const delay = NETG.delay;
  const last = { A: logs.A.length - 1, B: logs.B.length - 1 };
  for (const side of ['A', 'B']) {
    for (let f = delay + 1; f <= last[side]; f++) {
      const slot = NETG.buf[f] || (NETG.buf[f] = {});
      slot[side] = netDecodeInput(logs[side][f]);
    }
  }
  const target = Math.min(last.A, last.B);
  if(NETG.clock)NETG.clock.latest=target;
  NETG.catchup = { target, from: 0, t0: performance.now() };
  sfxMuted = true;
  NETG.resumes = (NETG.resumes || 0) + 1;
  NETG.lastResume = { kind: 'replay', target };
  setNetNotice('正在恢复对局… 0%');
}
/* 主循环在追帧期间每一拍调这里（代替正常的 60Hz 推进）：每拍最多占 12ms，不让页面卡死 */
function netCatchupTick() {
  const c = NETG.catchup;
  const t0 = performance.now();
  let stuck = false;
  while (battleFrame < c.target && performance.now() - t0 < 12) {
    if (!netCanStep()) { stuck = true; break; }
    update();
    trainClearSkillCooldowns();
    if (endFrozen || !NETG.on) break;
  }
  const done = battleFrame >= c.target || stuck || endFrozen || !NETG.on;
  if (!done) {
    setNetNotice('正在恢复对局… ' + Math.floor(battleFrame / Math.max(1, c.target) * 100) + '%');
    return;
  }
  NETG.catchup = null;
  if (NETG.rb) NETG.rb.confirmed = battleFrame;
  sfxMuted = false;
  NETG.lastResume.ms = Math.round(performance.now() - c.t0);
  NETG.lastResume.reached = battleFrame;
  NETG.hash = {};
  try { fitCanvas(); render(); } catch (e) {}
  setNetNotice(ROOM.peerLost ? '' : '已恢复对局', 2000);
  if (ROOM.peerLost) netRefreshPeerLost();
}

function friendKeyboard(event, held) {
  if (!NETG.on || event.repeat) return;
  const key = typeof eventKeyId === 'function' ? eventKeyId(event) : event.key.toLowerCase();
  // A/B 是联机席位，不是键位套装。同机开两个窗口也各用各自的 1P 键位。
  const action = actionForKey(key) || (key === 's' ? 'down' : '');
  if (!ROOM_ACTIONS.includes(action)) return;
  ROOM.keyboard[action] = held;
  if (held){NETG.tap[action] = true;netRecordPress(action);}
  event.preventDefault();
}
window.addEventListener('keydown', event => friendKeyboard(event, true), true);
window.addEventListener('keyup', event => friendKeyboard(event, false), true);
window.addEventListener('blur', () => {
  ROOM.keyboard = {};
});

/* ================= 再战 / BO3·BO5 系列赛 =================
   规则 ROOM.rules.bo = 1（单局）| 3（三局两胜）| 5（五局三胜）。
   每局结束时两端依据确定的 matchWinner（'A'|'B'）同步累加 ROOM.series，不依赖网络传输胜负；
   战绩卡上显示「再战一局 / 下一局」按钮，双方都点击后一起回到选人界面继续打（系列分满则新一轮清零）。 */
function netSeriesTarget() { return Math.ceil((ROOM.rules.bo || 1) / 2); }
function netOnMatchFinished(winnerSide) {
  if (!ROOM.channel || !ROOM.match) return;
  if(NETG.clock)netSend({t:'clockDone',match:ROOM.match});
  if (winnerSide !== 'A' && winnerSide !== 'B') return;
  ROOM.rematch = { A: false, B: false };
  const bo = ROOM.rules.bo || 1;
  if (bo > 1) {
    if (ROOM.series.over) ROOM.series = { A: 0, B: 0, over: false, winner: '' };
    ROOM.series[winnerSide]++;
    const need = netSeriesTarget();
    if (ROOM.series[winnerSide] >= need) {
      ROOM.series.over = true;
      ROOM.series.winner = winnerSide;
    }
  }
  syncSeriesUI();
}
function netSeriesText() {
  const bo = ROOM.rules.bo || 1;
  if (bo <= 1) return '';
  const me = ROOM.side === 'A' ? ROOM.series.A : ROOM.series.B;
  const peer = ROOM.side === 'A' ? ROOM.series.B : ROOM.series.A;
  const tag = 'BO' + bo;
  if (ROOM.series.over) {
    const won = ROOM.series.winner === ROOM.side;
    return tag + ' 完赛 · 你 ' + me + ' : ' + peer + ' 对手 · ' + (won ? '系列赛胜出！' : '系列赛落败');
  }
  return tag + ' · 你 ' + me + ' : ' + peer + ' 对手';
}
function syncSeriesUI() {
  const bo = ROOM.rules.bo || 1;
  const pill = document.getElementById('friendDraftSeries');
  const showDraft = !!(NETG.room && ROOM.channel && bo > 1);
  if (pill) {
    pill.hidden = !showDraft;
    if (showDraft) {
      const me = ROOM.side === 'A' ? ROOM.series.A : ROOM.series.B;
      const peer = ROOM.side === 'A' ? ROOM.series.B : ROOM.series.A;
      pill.innerHTML = `<span class="sp-tag">BO${bo}</span><span class="sp-me">${me}</span><span class="sp-sep">:</span><span class="sp-pe">${peer}</span>`;
    }
  }
}
function syncRematchUI(forceHide) {
  const btn = document.getElementById('shareRematch');
  const tip = document.getElementById('shareRematchTip');
  if (!btn || !tip) return;
  const active = !forceHide && !!(NETG.on && shareFromEnd && ROOM.channel && ROOM.match && BRAWL.phase === 'matchEnd');
  btn.style.display = active ? '' : 'none';
  if (!active) { tip.hidden = true; tip.textContent = ''; btn.classList.remove('waiting'); return; }
  const mine = !!ROOM.rematch[ROOM.side];
  const peerSide = ROOM.side === 'A' ? 'B' : 'A';
  const peer = !!ROOM.rematch[peerSide];
  const bo = ROOM.rules.bo || 1;
  const nextGame = bo > 1 && !ROOM.series.over;
  const baseLabel = nextGame ? '下 一 局' : (bo > 1 ? '新 一 轮 BO' + bo : '再 战 一 局');
  btn.textContent = mine ? '等待对手确认…' : (peer ? '接受' + baseLabel.replace(/\s+/g, '') : baseLabel);
  btn.classList.toggle('waiting', mine);
  const parts = [];
  if (bo > 1) parts.push(netSeriesText());
  if (mine && !peer) parts.push('已发出再战请求，等待对手确认…');
  else if (!mine && peer) parts.push('对手想再来一局！点击「' + btn.textContent + '」立即回到选人');
  tip.textContent = parts.join('　·　');
  tip.hidden = !tip.textContent;
}
function requestRematch() {
  if (!NETG.on || !ROOM.channel || !ROOM.match || BRAWL.phase !== 'matchEnd') return;
  const next = !ROOM.rematch[ROOM.side];
  ROOM.rematch[ROOM.side] = next;
  netSend({ t: 'rematch', match: ROOM.match, want: next ? 1 : 0 });
  syncRematchUI();
  checkRematchStart();
}
function onPeerRematch(want) {
  if (!ROOM.channel || !ROOM.match) return;
  const peerSide = ROOM.side === 'A' ? 'B' : 'A';
  ROOM.rematch[peerSide] = !!want;
  syncRematchUI();
  if (want && !ROOM.rematch[ROOM.side] && typeof titleToast === 'function') {
    titleToast((friendDisplayNick(ROOM.peerNick) || '对手') + ' 请求再战一局');
  }
  checkRematchStart();
}
function checkRematchStart() {
  if (!ROOM.rematch.A || !ROOM.rematch.B) return;
  if (ROOM.series.over) ROOM.series = { A: 0, B: 0, over: false, winner: '' };
  ROOM.rematch = { A: false, B: false };
  // 关闭战绩卡并走 netReturnRoom 回到同房间的选人界面（保留房间与比分）
  endFrozen = false;
  closeLight();
  const panel = document.getElementById('sharePanel');
  if (panel) panel.style.display = 'none';
  shareFromEnd = false;
  shareToBrawl = false;
  shareReady = false;
  netReturnRoom();
}
const shareRematchButton = document.getElementById('shareRematch');
if (shareRematchButton) shareRematchButton.addEventListener('click', requestRematch);

/* ================= 全模式表情系统（目录 + 拥有集合 + 8 槽位携带栏，零 UGC） =================
   图片路径：fx/emote/e1.png ~ fx/emote/e8.png（未来商店新增表情时只需往 EMOTE_CATALOG 末尾追加条目，
   老条目 id 永久不变，无需修改联机协议——服务端白名单已放宽至 0..255）。
   核心分层：
   - EMOTE_CATALOG（全局目录）：每个表情有永久唯一整数 id、文件名、名称、来源/价格（未来商店扩展）；
   - EMOTE_OWNED（已拥有集合）：免费表情默认全部拥有，后续商店解锁写入此处；
   - EMOTE_LOADOUT（携带栏，固定 8 槽）：存 8 个全局表情 id（支持留空 null），决定战斗面板 4×2 与快捷键 1–8 的顺序；
   - 联机消息传的是**全局表情 id**，不是槽位号：双方各自随意排布携带顺序甚至未购买某个表情，也能正确显示对方发的表情。 */
const EMOTE_SLOTS = 8;
const EMOTE_LOADOUT_STORE = 'shinjukuEmoteLoadout.v1';
const EMOTE_OWNED_STORE = 'shinjukuEmoteOwned.v1';
const EMOTE_CLEARS_STORE = 'shinjukuEmoteClears.v1';
const EMOTE_CLOUD_OWNED_KEY = 'emote_owned_v1';
const EMOTE_CLOUD_CLEARS_KEY = 'emote_clears_v1';
const EMOTE_CLOUD_BACKUP_KEY = 'xxjz_emote_progress_v2';
const EMOTE_DIFF_ORDER = { megumi: 1, miwa: 2, uraume: 3, yorozu: 4, abyss: 5 };
/* EMOTE_CATALOG 条目字段说明：
   - id: 永久唯一整数（0..255），老条目永不改动；联机消息传的是这个全局 id；
   - file: 图片路径（fx/emote/eN.png）；
   - name: 展示名称；
   - free: true 为默认免费解锁；
   - unlock: （可选）成就/条件解锁规则，例如：
       { type: 'storyClear', char: 'gojo', diff: 'yorozu', text: '使用五条悟通关「万」难度解锁' }
     其中 char 可为单个角色 key（如 'gojo'）、角色数组（如 ['gojo','yuji']）或 'any'（任意角色）；
     diff 可为 'megumi' | 'miwa' | 'uraume' | 'yorozu'（默认 'yorozu'，更高难度向下兼容）。
   以后新增需要「通关万难度解锁」的表情时，直接往 EMOTE_CATALOG 末尾追加即可，自动生效并同步 B站云存档。 */
/* @@EMOTE_CATALOG_START@@ */
const EMOTE_CATALOG = [
  { id: 8, file: 'fx/emote/e9.png', name: '虎杖加油', glyph: '😀', bg: '#203252', fg: '#7ecbff', free: true },
  { id: 10, file: 'fx/emote/e11.png', name: '钉崎生气', glyph: '😀', bg: '#203252', fg: '#7ecbff', free: true },
  { id: 11, file: 'fx/emote/e12.png', name: '真希微笑', glyph: '😀', bg: '#203252', fg: '#7ecbff', free: true },
  { id: 12, file: 'fx/emote/e13.png', name: '狗卷比耶', glyph: '😀', bg: '#203252', fg: '#7ecbff', free: true },
  { id: 16, file: 'fx/emote/e17.png', name: '摸头', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'follow', text: '关注 UP 主解锁' } },
  { id: 19, file: 'fx/emote/e20.png', name: '会赢的', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'medal', text: '拥有 UP 主粉丝徽章后解锁' } },
  { id: 13, file: 'fx/emote/e14.png', name: '熊猫咆哮', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'charge', text: 'UP 主包月充电（18 元档及以上）解锁' } },
  { id: 9, file: 'fx/emote/e10.png', name: '惠惠闹别扭', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'any', diff: 'megumi', text: '使用任意角色通关「伏黑惠」难度解锁' } },
  { id: 14, file: 'fx/emote/e15.png', name: '靠谱的大人', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'any', diff: 'miwa', text: '使用任意角色通关「三轮霞」难度解锁' } },
  { id: 5, file: 'fx/emote/e6.png', name: '咒力的核心', glyph: '💢', bg: '#4a1b24', fg: '#ff6a80', unlock: { type: 'storyClear', char: 'any', diff: 'uraume', text: '使用任意角色通关「里梅」难度解锁' } },
  { id: 0, file: 'fx/emote/e1.png', name: '你才是挑战者', glyph: '👍', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'gojo', diff: 'yorozu', text: '使用五条悟通关「万」难度解锁' } },
  { id: 15, file: 'fx/emote/e16.png', name: '真好啊', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'geto', diff: 'yorozu', text: '使用夏油杰通关「万」难度解锁' } },
  { id: 17, file: 'fx/emote/e18.png', name: '绝望', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'yuji', diff: 'yorozu', text: '使用虎杖悠仁通关「万」难度解锁' } },
  { id: 4, file: 'fx/emote/e5.png', name: '头抬太高了', glyph: '😱', bg: '#1c3544', fg: '#80e8ff', unlock: { type: 'storyClear', char: 'ryomen', diff: 'yorozu', text: '使用两面宿傩通关「万」难度解锁' } },
  { id: 2, file: 'fx/emote/e3.png', name: '油嘎达', glyph: '⚡', bg: '#3e3214', fg: '#ffd76a', unlock: { type: 'storyClear', char: 'yuta', diff: 'yorozu', text: '使用乙骨忧太通关「万」难度解锁' } },
  { id: 6, file: 'fx/emote/e7.png', name: '真的假的', glyph: '😭', bg: '#1e2c44', fg: '#9bc4ff', unlock: { type: 'storyClear', char: 'toji', diff: 'yorozu', text: '使用伏黑甚尔通关「万」难度解锁' } },
  { id: 1, file: 'fx/emote/e2.png', name: '你没有人心吗', glyph: '🔥', bg: '#4a2028', fg: '#ff8a6a', unlock: { type: 'storyClear', char: 'naoya', diff: 'yorozu', text: '使用禅院直哉通关「万」难度解锁' } },
  { id: 3, file: 'fx/emote/e4.png', name: '挚友', glyph: '😎', bg: '#2b1e48', fg: '#c9a6ff', unlock: { type: 'storyClear', char: 'todo', diff: 'yorozu', text: '使用东堂葵通关「万」难度解锁' } },
  { id: 7, file: 'fx/emote/e8.png', name: '睁开双眼', glyph: '🤝', bg: '#1e3c34', fg: '#8affc0', unlock: { type: 'storyClear', char: 'higuruma', diff: 'yorozu', text: '使用日车宽见通关「万」难度解锁' } },
  { id: 18, file: 'fx/emote/e19.png', name: '这是什么？', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'jogo', diff: 'yorozu', text: '使用漏瑚通关「万」难度解锁' } },
  { id: 21, file: 'fx/emote/e22.png', name: '真人狂笑', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'mahito', diff: 'yorozu', text: '使用真人通关「万」难度解锁' } },
  { id: 31, file: 'fx/emote/e32.png', name: '咒术博士', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'kashimo', diff: 'yorozu', text: '使用鹿紫云一通关「万」难度解锁' } },
  { id: 23, file: 'fx/emote/e24.png', name: '我的刀……', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'miwa', diff: 'yorozu', text: '使用三轮霞通关「万」难度解锁' } },
  { id: 24, file: 'fx/emote/e25.png', name: '快夸我', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'yuki', diff: 'yorozu', text: '使用九十九由基通关「万」难度解锁' } },
  { id: 26, file: 'fx/emote/e27.png', name: '里梅嫌弃', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'uraume', diff: 'yorozu', text: '使用里梅通关「万」难度解锁' } },
  { id: 28, file: 'fx/emote/e29.png', name: '我可是大哥', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'choso', diff: 'yorozu', text: '使用胀相通关「万」难度解锁' } },
  { id: 29, file: 'fx/emote/e30.png', name: '坐杀博徒', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'storyClear', char: 'hakari', diff: 'yorozu', text: '使用秤金次通关「万」难度解锁' } },
  { id: 37, file: 'fx/emote/e38.png', name: '独家秘方', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 22, file: 'fx/emote/e23.png', name: '你真是无趣', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 27, file: 'fx/emote/e28.png', name: '我来处刑', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 34, file: 'fx/emote/e35.png', name: '没钱', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 35, file: 'fx/emote/e36.png', name: '一码归一码', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 20, file: 'fx/emote/e21.png', name: '无语', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 25, file: 'fx/emote/e26.png', name: '自爆', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 30, file: 'fx/emote/e31.png', name: '全部来吧', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 32, file: 'fx/emote/e33.png', name: '到点下班', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 33, file: 'fx/emote/e34.png', name: '什么玩意', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 36, file: 'fx/emote/e37.png', name: '哦是吗', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '活动限定解锁' } },
  { id: 38, file: 'fx/emote/e39.png', name: '猫猫惊喜', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'miwaYukata', text: '解锁三轮霞「夏祭猫影」时同步解锁' } },
  { id: 39, file: 'fx/emote/e40.png', name: '猫猫失败', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'miwaYukata', text: '解锁三轮霞「夏祭猫影」时同步解锁' } },
  { id: 40, file: 'fx/emote/e41.png', name: '猫猫得吃', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'miwaYukata', text: '解锁三轮霞「夏祭猫影」时同步解锁' } },
  { id: 41, file: 'fx/emote/e42.png', name: '全都是杂口', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'naokoSkin', text: '解锁禅院直子「全都是杂口」时同步解锁' } },
  { id: 42, file: 'fx/emote/e43.png', name: '哼', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'naokoSkin', text: '解锁禅院直子「全都是杂口」时同步解锁' } },
  { id: 43, file: 'fx/emote/e44.png', name: '笑死了', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'naokoSkin', text: '解锁禅院直子「全都是杂口」时同步解锁' } },
  { id: 44, file: 'fx/emote/e45.png', name: '不甘心', glyph: '😀', bg: '#203252', fg: '#7ecbff', unlock: { type: 'naokoSkin', text: '解锁禅院直子「全都是杂口」时同步解锁' } },
  { id: 45, file: 'fx/emote/e46.png', name: '困了喵', glyph: '🥱', bg: '#302548', fg: '#d6c5ff', unlock: { type: 'gojoCatSkin', text: '解锁五条悟皮肤「苍眸喵姬」时同步解锁' } },
  { id: 46, file: 'fx/emote/e47.png', name: '先睡了', glyph: '💤', bg: '#302548', fg: '#d6c5ff', unlock: { type: 'gojoCatSkin', text: '解锁五条悟皮肤「苍眸喵姬」时同步解锁' } },
  { id: 47, file: 'fx/emote/e48.png', name: '得意喵', glyph: '😼', bg: '#302548', fg: '#d6c5ff', unlock: { type: 'gojoCatSkin', text: '解锁五条悟皮肤「苍眸喵姬」时同步解锁' } },
  { id: 48, file: 'fx/emote/e49.png', name: '最强登场', glyph: '😎', bg: '#302548', fg: '#d6c5ff', unlock: { type: 'gojoCatSkin', text: '解锁五条悟皮肤「苍眸喵姬」时同步解锁' } },
  { id: 49, file: 'fx/emote/e50.png', name: '黑手', glyph: '🧤', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '表情商店兑换' } },
  { id: 50, file: 'fx/emote/e51.png', name: '仅此一次哦', glyph: '🟣', bg: '#302548', fg: '#d6c5ff', unlock: { type: 'event', text: '表情商店兑换' } },
  { id: 51, file: 'fx/emote/e52.png', name: '我吃饱了', glyph: '😄', bg: '#203252', fg: '#7ecbff', unlock: { type: 'event', text: '表情商店兑换' } },
];
/* @@EMOTE_CATALOG_END@@ */
const EMOTE_BY_ID = new Map(EMOTE_CATALOG.map(item => [item.id, item]));
const FRIEND_EMOTES = EMOTE_CATALOG; // 兼容旧引用

// 表情限速：支持爽快连发（最小间隔 0.26 秒），每 5 秒滑动窗口最多连发 4 个，超限后短暂冷却
const EMOTE_MIN_GAP_MS = 260;
const EMOTE_BURST_MAX = 4;
const EMOTE_BURST_WIN_MS = 5000;
const EMOTE_DURATION_MS = 2800;
const EMOTE_BUMP_EXIT_MS = 340;
const EMOTE_MUTED_STORE = 'shinjukuEmoteMuted.v1';
const emoteHistory = { A: [], B: [] };
let emoteCoolTimer = 0;
let emoteMuted = false;
try { emoteMuted = localStorage.getItem(EMOTE_MUTED_STORE) === '1'; } catch (e) {}
const emoteTimers = { A: 0, B: 0 };
// 战斗中小人头顶气泡状态（纯表现层，不碰战斗状态和随机数）
const EMOTE_ACTIVE = { A: null, B: null };
const EMOTE_EXITING = { A: [], B: [] };
let emoteBumpSeq = 0;
const emoteImgs = new Map();       // id -> HTMLImageElement
const emoteFallbacks = new Map();  // id -> dataURL
let EMOTE_OWNED = new Set();       // 已拥有的全局表情 id
const EMOTE_BENEFITS = new Set();  // 粉丝徽章／包月权益由 SDK 核对，不写作永久解锁
let EMOTE_LOADOUT = [];            // 长度 EMOTE_SLOTS，元素为全局表情 id 或 null
let EMOTE_CLEARS = {};             // 剧情通关最高难度记录：{ [charKey]: 'megumi'|'miwa'|'uraume'|'yorozu' }
let emoteToastTimer = 0;

function emoteVisible(item) {
  return !!item;
}
function emoteById(id) {
  return EMOTE_BY_ID.get(id) || null;
}
function emoteBenefitType(id) {
  const item = emoteById(id);
  const type = item && item.unlock && item.unlock.type;
  return type === 'medal' || type === 'charge' ? type : '';
}
function emoteSkinLinked(id) {
  const item = emoteById(id);
  const type = item && item.unlock && item.unlock.type;
  return type === 'miwaYukata' || type === 'naokoSkin' || type === 'gojoCatSkin' ? type : '';
}
function defaultEmoteLoadout() {
  const arr = [];
  const freeItems = EMOTE_CATALOG.filter(item => item.free || isEmoteOwned(item.id));
  for (let i = 0; i < EMOTE_SLOTS; i++) {
    arr.push(freeItems[i] ? freeItems[i].id : null);
  }
  return arr;
}
function emoteDiffRank(diffKey) {
  return typeof diffKey === 'string' && Object.prototype.hasOwnProperty.call(EMOTE_DIFF_ORDER, diffKey) ? EMOTE_DIFF_ORDER[diffKey] : 0;
}
function emoteCharDisplayName(charKey) {
  if (!charKey || charKey === 'any') return '任意角色';
  if (typeof CHARS !== 'undefined' && CHARS[charKey] && CHARS[charKey].name) return CHARS[charKey].name;
  return String(charKey);
}
function emoteDiffDisplayName(diffKey) {
  if (typeof DIFFICULTIES !== 'undefined' && DIFFICULTIES[diffKey] && DIFFICULTIES[diffKey].name) {
    return DIFFICULTIES[diffKey].name;
  }
  const map = { megumi: '伏黑惠', miwa: '三轮霞', uraume: '里梅', yorozu: '万' };
  return map[diffKey] || String(diffKey || '万');
}
function emoteUnlockText(item) {
  if (!item || !item.unlock) return '未解锁，可在表情商店获取';
  if (item.unlock.type === 'gojoCatSkin') return '包月充电满 18 元，随「苍眸喵姬」解锁';
  const day = window.CheckinRewards && window.CheckinRewards.emoteDay(item.id);
  if (day && item.unlock.type === 'event') return '在「活动」累计签到 ' + day + ' 天解锁';
  if (window.ActivityProgress && ActivityProgress.catalog().some(x=>x.id===item.id)) return '在「活动 · 表情商店」用 10 枚咒力结晶兑换';
  if (item.unlock.text) return item.unlock.text;
  if (item.unlock.type === 'storyClear') {
    const ch = Array.isArray(item.unlock.char)
      ? item.unlock.char.map(emoteCharDisplayName).join(' / ')
      : emoteCharDisplayName(item.unlock.char);
    const dn = emoteDiffDisplayName(item.unlock.diff || 'yorozu');
    return `使用${ch}通关「${dn}」难度解锁`;
  }
  return '达成指定条件后解锁';
}
function emoteRuleMatchedByClears(rule, clears) {
  if (!rule || rule.type !== 'storyClear' || !clears) return false;
  const needRank = emoteDiffRank(rule.diff || 'yorozu');
  if (!needRank) return false;
  const target = rule.char;
  if (!target || target === 'any') {
    return Object.values(clears).some(d => emoteDiffRank(d) >= needRank);
  }
  if (Array.isArray(target)) {
    return target.some(ck => emoteDiffRank(clears[ck]) >= needRank);
  }
  return emoteDiffRank(clears[target]) >= needRank;
}
function loadEmoteClears() {
  try {
    const saved = JSON.parse(localStorage.getItem(EMOTE_CLEARS_STORE) || 'null');
    mergeEmoteClears(saved);
  } catch (e) {}
}
function saveEmoteClears() {
  try { localStorage.setItem(EMOTE_CLEARS_STORE, JSON.stringify(EMOTE_CLEARS)); } catch (e) {}
}
function mergeEmoteClears(extra) {
  if (!extra || typeof extra !== 'object' || Array.isArray(extra)) return false;
  let changed = false;
  for (const [ck, dk] of Object.entries(extra)) {
    if (!/^[a-z][a-z0-9_-]{0,39}$/.test(ck) || ck === 'constructor' || ck === 'prototype') continue;
    if (emoteDiffRank(dk) > emoteDiffRank(EMOTE_CLEARS[ck])) {
      EMOTE_CLEARS[ck] = dk;
      changed = true;
    }
  }
  return changed;
}
// 根据通关记录回溯补发：即使玩家先打通万难度、以后才上线该角色的新表情，也能自动解锁
function reconcileEmoteUnlocksFromClears() {
  const newly = [];
  for (const item of EMOTE_CATALOG) {
    if (EMOTE_OWNED.has(item.id)) continue;
    if (item.free || emoteRuleMatchedByClears(item.unlock, EMOTE_CLEARS)) {
      EMOTE_OWNED.add(item.id);
      newly.push(item);
    }
  }
  return newly;
}
function loadEmoteOwned() {
  loadEmoteClears();
  try {
    const saved = JSON.parse(localStorage.getItem(EMOTE_OWNED_STORE) || 'null');
    if (Array.isArray(saved)) {
      for (const id of saved) {
        if (Number.isInteger(id) && EMOTE_BY_ID.has(id) && !emoteBenefitType(id) && !emoteSkinLinked(id)) EMOTE_OWNED.add(id);
      }
    }
  } catch (e) {}
  if (reconcileEmoteUnlocksFromClears().length) saveEmoteOwned();
}
function saveEmoteOwned() {
  try { localStorage.setItem(EMOTE_OWNED_STORE, JSON.stringify(Array.from(EMOTE_OWNED))); } catch (e) {}
}
function emoteEncodeOwnedCloud() {
  const arr = Array.from(EMOTE_OWNED).filter(id => EMOTE_BY_ID.has(id) && !EMOTE_BY_ID.get(id).free && !emoteBenefitType(id) && !emoteSkinLinked(id)).sort((a, b) => a - b);
  return JSON.stringify(arr);
}
function emoteEncodeClearsCloud() {
  const clean = {};
  for (const ck of Object.keys(EMOTE_CLEARS).sort()) {
    if (emoteDiffRank(EMOTE_CLEARS[ck]) > 0) clean[ck] = EMOTE_CLEARS[ck];
  }
  return JSON.stringify(clean);
}
function saveEmoteCloud() {
  if(window.ToyProfileSync)window.ToyProfileSync.notify();
}
function parseEmoteCloud(raw) {
  try { return typeof raw === 'string' ? JSON.parse(raw) : null; } catch (e) { return null; }
}
window.ToyEmoteArchive={keys:[EMOTE_CLOUD_OWNED_KEY,EMOTE_CLOUD_CLEARS_KEY,EMOTE_CLOUD_BACKUP_KEY],
  snapshot(){return {owned:JSON.parse(emoteEncodeOwnedCloud()).filter(id=>!(window.activityShopIds||[]).includes(id)),clears:JSON.parse(emoteEncodeClearsCloud())};},
  merge(res,payload){
    const rawOwned = parseEmoteCloud(res[EMOTE_CLOUD_OWNED_KEY]);
    const rawClears = parseEmoteCloud(res[EMOTE_CLOUD_CLEARS_KEY]);
    const backup = parseEmoteCloud(res[EMOTE_CLOUD_BACKUP_KEY]) || {};
    let localChanged = false;
    // 暂不在当前目录的 ID 也保留在云端，避免旧版本回写时清掉新版奖励。
    const ids = new Set();
    for (const source of [rawOwned, backup.owned]) {
      if (!Array.isArray(source)) continue;
      for (const id of source) {
        if (!Number.isInteger(id) || id < 0 || id > 255 || emoteBenefitType(id) || emoteSkinLinked(id)) continue;
        if (!EMOTE_BY_ID.has(id) || !EMOTE_BY_ID.get(id).free) ids.add(id);
        if (EMOTE_BY_ID.has(id) && !EMOTE_OWNED.has(id)) { EMOTE_OWNED.add(id); localChanged = true; }
      }
    }
    if (mergeEmoteClears(rawClears)) localChanged = true;
    if (mergeEmoteClears(backup.clears)) localChanged = true;
    if(window.Dec24&&window.Dec24.winningIds){
      for(const id of window.Dec24.winningIds())if(mergeEmoteClears({[id]:'abyss'}))localChanged=true;
    }
    if (reconcileEmoteUnlocksFromClears().length) localChanged = true;

    if (localChanged) {
      saveEmoteOwned();
      saveEmoteClears();
      rebuildEmoteMenu();
      renderEmoteConfig();
    }

    for (const id of JSON.parse(emoteEncodeOwnedCloud())) ids.add(id);
    const owned = Array.from(ids).sort((a,b) => a-b), clears = JSON.parse(emoteEncodeClearsCloud());
    if (owned.length || Object.keys(clears).length) {
      const values = { [EMOTE_CLOUD_OWNED_KEY]:JSON.stringify(owned), [EMOTE_CLOUD_CLEARS_KEY]:JSON.stringify(clears),
        [EMOTE_CLOUD_BACKUP_KEY]:JSON.stringify({owned, clears}) };
      for (const key of Object.keys(values)) if (res[key] !== values[key]) payload[key] = values[key];
    }
}};
function showEmoteUnlockToast(items) {
  if (!items || !items.length) return;
  let el = document.getElementById('emoteUnlockToast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'emoteUnlockToast';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  const names = items.map(it => it.name).join('、');
  el.textContent = '';
  const img = makeEmoteImg(items[0].id);
  const txt = document.createElement('div');
  txt.className = 'eut-txt';
  const b = document.createElement('strong');
  b.textContent = items.length > 1 ? `解锁 ${items.length} 个新表情` : '解锁新表情';
  const s = document.createElement('span');
  s.textContent = `${names} · 可在「表情管理」中装备`;
  txt.append(b, s);
  const go = document.createElement('button');
  go.type = 'button';
  go.textContent = '去装备';
  go.onclick = () => {
    el.classList.remove('on');
    openEmoteConfig('loadout');
  };
  el.append(img, txt, go);
  el.classList.add('on');
  clearTimeout(emoteToastTimer);
  emoteToastTimer = setTimeout(() => { el.classList.remove('on'); }, 5600);
}
// 外部通用解锁接口（商店购买 / 活动 / 成就均可复用）
function unlockEmote(id, opts) {
  if (!Number.isInteger(id) || !EMOTE_BY_ID.has(id) || emoteBenefitType(id) || emoteSkinLinked(id)) return false;
  if (EMOTE_OWNED.has(id)) return false;
  EMOTE_OWNED.add(id);
  saveEmoteOwned();
  if (!opts || opts.cloud !== false) saveEmoteCloud();
  rebuildEmoteMenu();
  renderEmoteConfig();
  if (!opts || opts.toast !== false) showEmoteUnlockToast([EMOTE_BY_ID.get(id)]);
  return true;
}
// 剧情胜利结算入口：记录该角色通关的最高难度，并检查是否有对应表情满足解锁条件
function onEmoteStoryWin(info) {
  if (!info || !info.charKey) return [];
  const ck = String(info.charKey);
  const dk = String(info.diffKey || '');
  const clearUpdated = mergeEmoteClears({ [ck]: dk });
  if (clearUpdated) saveEmoteClears();
  const newly = reconcileEmoteUnlocksFromClears();
  if (newly.length) {
    saveEmoteOwned();
    rebuildEmoteMenu();
    renderEmoteConfig();
    showEmoteUnlockToast(newly);
  }
  if (clearUpdated || newly.length) saveEmoteCloud();
  return newly;
}
function isEmoteOwned(id) {
  if (window.activityShopIds && window.activityShopIds.includes(id)) return !!(window.ActivityProgress && window.ActivityProgress.owns(id));
  const linked = emoteSkinLinked(id);
  if (id===13 && window.ToyUnlock && typeof window.ToyUnlock.hasMonthlyCharge==='function') return window.ToyUnlock.isAuthorPreview() || window.ToyUnlock.hasMonthlyCharge();
  if (linked === 'gojoCatSkin') {
    const skin = typeof CHARACTER_SKINS !== 'undefined' && (CHARACTER_SKINS.gojo || []).find(s => s.id === 'gojoCat');
    return !!skin && !skin.comingSoon && characterSkinUnlocked(skin);
  }
  if (linked === 'naokoSkin') {
    const skin = typeof CHARACTER_SKINS !== 'undefined' && (CHARACTER_SKINS.naoya || []).find(s => s.id === 'naoko');
    return !!skin && (skin.comingSoon ? (typeof toyAuthorPreview === 'function' && toyAuthorPreview()) : characterSkinUnlocked(skin));
  }
  if (EMOTE_BY_ID.has(id) && (typeof toyFullAccess === 'function' ? toyFullAccess() : typeof toyAuthorPreview === 'function' && toyAuthorPreview())) return true;
  if (linked === 'miwaYukata') return !!(window.ToyUnlock && window.ToyUnlock.isUnlocked('miwaCatYukata'));
  const benefit = emoteBenefitType(id);
  if (benefit === 'charge' && window.ToyUnlock && typeof window.ToyUnlock.hasMonthlyCharge === 'function') return window.ToyUnlock.hasMonthlyCharge();
  return benefit ? EMOTE_BENEFITS.has(id) : EMOTE_OWNED.has(id);
}
function loadEmoteLoadout() {
  loadEmoteOwned();
  let arr = defaultEmoteLoadout();
  try {
    const saved = JSON.parse(localStorage.getItem(EMOTE_LOADOUT_STORE) || 'null');
    if (Array.isArray(saved) && saved.length) {
      const next = [];
      const used = new Set();
      for (let i = 0; i < EMOTE_SLOTS; i++) {
        const id = saved[i];
        // 保留槽位选择，实际显示和发送仍需当前账号具备权益。
        if (Number.isInteger(id) && EMOTE_BY_ID.has(id) && !used.has(id)) {
          next.push(id);
          used.add(id);
        } else {
          next.push(null);
        }
      }
      arr = next;
    }
  } catch (e) {}
  EMOTE_LOADOUT = arr;
}
function saveEmoteLoadout() {
  try { localStorage.setItem(EMOTE_LOADOUT_STORE, JSON.stringify(EMOTE_LOADOUT)); if (window.ToyProfileSync) window.ToyProfileSync.notify('slots'); } catch (e) {}
}
function resetEmoteLoadout() {
  EMOTE_LOADOUT = defaultEmoteLoadout();
  saveEmoteLoadout();
  rebuildEmoteMenu();
  renderEmoteConfig();
}
// 槽位操作（全部去重：若把已装备的表情放入另一个槽位，与原槽位互换）
function setEmoteSlot(slot, emoteId) {
  if (slot < 0 || slot >= EMOTE_SLOTS) return false;
  if (emoteId === null || emoteId === undefined) {
    EMOTE_LOADOUT[slot] = null;
  } else {
    if (!EMOTE_BY_ID.has(emoteId) || !isEmoteOwned(emoteId)) return false;
    const prevIdx = EMOTE_LOADOUT.indexOf(emoteId);
    if (prevIdx !== -1 && prevIdx !== slot) {
      EMOTE_LOADOUT[prevIdx] = EMOTE_LOADOUT[slot];
    }
    EMOTE_LOADOUT[slot] = emoteId;
  }
  saveEmoteLoadout();
  rebuildEmoteMenu();
  renderEmoteConfig();
  return true;
}
function swapEmoteSlots(a, b) {
  if (a < 0 || a >= EMOTE_SLOTS || b < 0 || b >= EMOTE_SLOTS || a === b) return false;
  const tmp = EMOTE_LOADOUT[a];
  EMOTE_LOADOUT[a] = EMOTE_LOADOUT[b];
  EMOTE_LOADOUT[b] = tmp;
  saveEmoteLoadout();
  rebuildEmoteMenu();
  renderEmoteConfig();
  return true;
}
function emoteSlotOf(emoteId) {
  return isEmoteOwned(emoteId) ? EMOTE_LOADOUT.indexOf(emoteId) : -1;
}
function emoteIdAtSlot(slot) {
  if (slot < 0 || slot >= EMOTE_SLOTS) return null;
  const id = EMOTE_LOADOUT[slot];
  return Number.isInteger(id) && isEmoteOwned(id) ? id : null;
}

function emoteBattleActive() {
  return typeof state !== 'undefined' && state === 'play' && !paused && !replayOn;
}
function emoteDraftActive() {
  return !!(ROOM.channel && ROOM.peer && NETG.room && !NETG.on);
}
function emoteOnlineActive() {
  return !!(ROOM.channel && ROOM.peer && (NETG.on || NETG.room));
}
function emoteFallbackUrl(item) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128">`
    + `<rect width="128" height="128" rx="14" fill="${item.bg}"/>`
    + `<rect x="4" y="4" width="120" height="120" rx="11" fill="none" stroke="${item.fg}" stroke-width="4" stroke-opacity=".75"/>`
    + `<text x="64" y="70" text-anchor="middle" dominant-baseline="central" font-size="56">${item.glyph}</text>`
    + `<text x="64" y="112" text-anchor="middle" font-size="14" font-family="Consolas,sans-serif" fill="${item.fg}" fill-opacity=".85">E${item.id + 1}</text>`
    + `</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
function ensureEmoteAsset(id) {
  const item = emoteById(id);
  if (!item) return null;
  if (emoteImgs.has(id)) return emoteImgs.get(id);
  const fb = emoteFallbackUrl(item);
  emoteFallbacks.set(id, fb);
  const img = new Image();
  img.dataset.fallback = '0';
  img.onerror = () => {
    if (img.dataset.fallback === '1') return;
    img.dataset.fallback = '1';
    img.src = fb;
    document.querySelectorAll(`img[data-emote-id="${id}"]`).forEach(el => {
      if (el.src !== fb) el.src = fb;
    });
  };
  img.src = item.file;
  emoteImgs.set(id, img);
  return img;
}
function ensureEmoteAssets() {
  // web lean boot: only preload the 8 equipped emote slots; the rest load on demand in the emote panel.
  for (const eid of EMOTE_LOADOUT) if (eid !== null && eid !== undefined) ensureEmoteAsset(eid);
}
function emoteSrcOf(id) {
  const item = emoteById(id);
  if (!item) return '';
  const img = ensureEmoteAsset(id);
  return (img && img.dataset.fallback === '1') ? emoteFallbacks.get(id) : item.file;
}
function makeEmoteImg(id) {
  const item = emoteById(id);
  const img = document.createElement('img');
  img.alt = item ? item.name : '';
  img.dataset.emoteId = String(id);
  img.src = emoteSrcOf(id);
  img.onerror = () => {
    const fb = emoteFallbacks.get(id);
    if (fb && img.src !== fb) img.src = fb;
  };
  return img;
}
function emoteWheelLayout(x, y, w, h) {
  const size = Math.max(64, Math.min(204, w - 12, h - 12));
  const half = size / 2, inset = half + 6;
  return { x: Math.min(w - inset, Math.max(inset, x)), y: Math.min(h - inset, Math.max(inset, y)), size };
}
function emoteWheelSlot(dx, dy, dead) {
  if (Math.hypot(dx, dy) < dead) return -1;
  return (Math.round((Math.atan2(dy, dx) + Math.PI / 2) * 4 / Math.PI) + EMOTE_SLOTS) % EMOTE_SLOTS;
}
function layoutEmoteMenu() {
  const dock = document.getElementById('friendEmoteDock');
  const btn = document.getElementById('friendEmoteBtn');
  const menu = document.getElementById('friendEmoteMenu');
  if (!dock || !btn || !menu || menu.hidden || dock.hidden) return;
  const d = dock.getBoundingClientRect(), b = btn.getBoundingClientRect();
  const p = emoteWheelLayout(b.left + b.width / 2, b.top + b.height / 2,
    document.documentElement.clientWidth, document.documentElement.clientHeight);
  menu.style.left = (p.x - d.left - p.size / 2) + 'px';
  menu.style.top = (p.y - d.top - p.size / 2) + 'px';
  menu.style.width = menu.style.height = p.size + 'px';
}
let emoteWheelTouch = null;
function clearEmoteWheelTouch() {
  emoteWheelTouch = null;
  const menu = document.getElementById('friendEmoteMenu');
  const lit = menu && menu.querySelector('.em-aim');
  if (lit) lit.classList.remove('em-aim');
}
function emoteCooldownRemain(side, now) {
  const hist = emoteHistory[side] || (emoteHistory[side] = []);
  while (hist.length && now - hist[0] >= EMOTE_BURST_WIN_MS) hist.shift();
  const gapWait = hist.length ? (EMOTE_MIN_GAP_MS - (now - hist[hist.length - 1])) : 0;
  const burstWait = hist.length >= EMOTE_BURST_MAX ? (EMOTE_BURST_WIN_MS - (now - hist[0])) : 0;
  return Math.max(0, gapWait, burstWait);
}
function syncEmoteMuteUI() {
  const btn = document.getElementById('friendEmoteBtn');
  const menu = document.getElementById('friendEmoteMenu');
  const muteBtn = document.getElementById('friendEmoteMuteBtn');
  if (btn) {
    btn.classList.toggle('muted', emoteMuted);
    btn.setAttribute('aria-label', emoteMuted ? '表情（已屏蔽）' : '表情');
  }
  if (menu) menu.classList.toggle('em-muted', emoteMuted);
  if (muteBtn) {
    muteBtn.classList.toggle('on', emoteMuted);
    muteBtn.setAttribute('aria-pressed', String(emoteMuted));
    muteBtn.textContent = emoteMuted ? '恢复表情' : '屏蔽表情';
  }
  syncEmoteKeyBadges();
}
function setEmoteMuted(muted) {
  emoteMuted = !!muted;
  try { localStorage.setItem(EMOTE_MUTED_STORE, emoteMuted ? '1' : '0'); } catch (e) {}
  if (emoteMuted) hideFriendEmotes();
  syncEmoteMuteUI();
}
function toggleEmoteMuted() {
  setEmoteMuted(!emoteMuted);
}
function syncEmoteKeyBadges() {
  const btn = document.getElementById('friendEmoteBtn');
  const menuKey = typeof keyLabel === 'function' ? keyLabel('emoteMenu') : '';
  if (btn) {
    const muteTag = emoteMuted ? ' · 已屏蔽' : '';
    btn.title = menuKey
      ? `表情面板${muteTag}（快捷键 ${menuKey}，可在设置里改键）`
      : `表情面板${muteTag}（可在键位设置里绑定快捷键）`;
  }
  const menu = document.getElementById('friendEmoteMenu');
  if (menu) {
    for (let slot = 0; slot < EMOTE_SLOTS; slot++) {
      const b = menu.querySelector(`button[data-slot="${slot}"]`);
      if (!b) continue;
      const eid = emoteIdAtSlot(slot);
      const item = eid !== null ? emoteById(eid) : null;
      const lbl = typeof keyLabel === 'function' ? keyLabel('emote' + (slot + 1)) : '';
      b.title = emoteMuted
        ? '已屏蔽表情（点击下方按钮恢复）'
        : (item ? (lbl ? `${item.name}（槽位 ${slot + 1} · 快捷键 ${lbl}）` : `${item.name}（槽位 ${slot + 1}）`) : `空槽位 ${slot + 1}（可在表情配置中装备）`);
      const kbd = b.querySelector('kbd');
      if (kbd) {
        kbd.textContent = lbl;
        kbd.hidden = !lbl;
      }
    }
  }
  if (emoteConfigOpen()) renderEmoteConfig();
}
function closeFriendEmoteMenu() {
  const menu = document.getElementById('friendEmoteMenu');
  const btn = document.getElementById('friendEmoteBtn');
  if (!menu || menu.hidden) return false;
  clearEmoteWheelTouch();
  menu.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
  return true;
}
function toggleFriendEmoteMenu(force) {
  if (typeof touchEditOpen !== 'undefined' && touchEditOpen) return false;
  const menu = document.getElementById('friendEmoteMenu');
  const btn = document.getElementById('friendEmoteBtn');
  if (!menu || !btn) return false;
  const nextOpen = force === undefined ? menu.hidden : !!force;
  if (!nextOpen) return closeFriendEmoteMenu();
  menu.hidden = !nextOpen;
  btn.setAttribute('aria-expanded', String(nextOpen));
  if (nextOpen) layoutEmoteMenu();
  return true;
}
function pickFriendEmoteSlot(slot) {
  if (typeof touchEditOpen !== 'undefined' && touchEditOpen) return;
  if (emoteMuted) return;
  sendEmoteSlot(slot);
  closeFriendEmoteMenu();
}
let emoteMenuBound = false;
function rebuildEmoteMenu() {
  ensureEmoteAssets();
  const menu = document.getElementById('friendEmoteMenu');
  if (!menu) return;
  menu.textContent = '';
  for (let slot = 0; slot < EMOTE_SLOTS; slot++) {
    const eid = emoteIdAtSlot(slot);
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.slot = String(slot);
    const theta = (slot - 2) * Math.PI / 4;
    b.style.left = (50 + 36 * Math.cos(theta)) + '%';
    b.style.top = (50 + 36 * Math.sin(theta)) + '%';
    const kbd = document.createElement('kbd');
    if (eid !== null) {
      b.dataset.eid = String(eid);
      b.append(kbd, makeEmoteImg(eid));
      b.onclick = e => {
        e.stopPropagation();
        pickFriendEmoteSlot(slot);
      };
    } else {
      b.className = 'em-empty';
      b.disabled = true;
      const span = document.createElement('span');
      span.textContent = '空';
      b.append(kbd, span);
    }
    menu.append(b);
  }
  const foot = document.createElement('div');
  foot.className = 'em-menu-foot';
  const muteBtn = document.createElement('button');
  muteBtn.type = 'button';
  muteBtn.id = 'friendEmoteMuteBtn';
  muteBtn.className = 'em-mute-btn';
  muteBtn.onclick = e => {
    e.stopPropagation();
    if (typeof touchEditOpen !== 'undefined' && touchEditOpen) return;
    toggleEmoteMuted();
  };
  foot.append(muteBtn);
  menu.append(foot);
  syncEmoteMuteUI();
}
function initEmoteMenu() {
  if (!EMOTE_LOADOUT.length) loadEmoteLoadout();
  const dock = document.getElementById('friendEmoteDock');
  const menu = document.getElementById('friendEmoteMenu');
  const btn = document.getElementById('friendEmoteBtn');
  if (!dock || !menu || !btn) return;
  if (!menu.childElementCount) rebuildEmoteMenu();
  if (emoteMenuBound) return;
  emoteMenuBound = true;
  btn.onclick = e => {
    e.stopPropagation();
    if (typeof touchEditOpen !== 'undefined' && touchEditOpen) return;
    if (e.detail > 0 && window.PointerEvent) return; // 鼠标已由按下/松手处理；键盘 click 仍可展开
    toggleFriendEmoteMenu();
  };
  // 副触点在部分 WebView 不会生成 click。和技能键一样在触下时响应，
  // 只处理这次新按下的表情触点，不改变仍按住的摇杆、方向键或技能键。
  dock.addEventListener('touchstart', e => {
    if (dock.hidden || (typeof touchEditOpen !== 'undefined' && touchEditOpen)) return;
    const target = e.target && e.target.closest && e.target.closest('button');
    if (!target || !dock.contains(target) || target.disabled) return;
    e.preventDefault(); // 阻止主触点再合成一次 click，避免重复开关或发送
    if (emoteWheelTouch) return;
    if (target === btn || (!menu.hidden && target.hasAttribute('data-slot'))) {
      const t = e.changedTouches[0];
      if (!t) return;
      const wasOpen = !menu.hidden;
      toggleFriendEmoteMenu(true);
      emoteWheelTouch = { id: t.identifier, x: t.clientX, y: t.clientY, wasOpen, dragged: false,
        slot: target === btn ? -1 : Number(target.dataset.slot) };
    } else if (!menu.hidden && target.id === 'friendEmoteMuteBtn') toggleEmoteMuted();
  }, { passive: false });
  function aimWheel(e) {
    const p = emoteWheelTouch;
    if (!p || menu.hidden || !!p.mouse !== !!e.mouse) return null;
    for (const t of Array.from(e.changedTouches)) {
      if (t.identifier !== p.id) continue;
      const travel = Math.hypot(t.clientX - p.x, t.clientY - p.y);
      if (travel >= 15) p.dragged = true;
      const r = menu.getBoundingClientRect();
      const slot = travel < 15 ? (p.dragged ? -1 : p.slot) : emoteWheelSlot(t.clientX - r.left - r.width / 2,
        t.clientY - r.top - r.height / 2, r.width * .19);
      const b = slot < 0 ? null : menu.querySelector('button[data-slot="' + slot + '"]');
      const lit = menu.querySelector('.em-aim');
      if (lit) lit.classList.remove('em-aim');
      if (b && !b.disabled && !emoteMuted) b.classList.add('em-aim');
      return { slot, p };
    }
    return null;
  }
  dock.addEventListener('touchmove', aimWheel, { passive: true });
  function finishWheel(e) {
    const aim = aimWheel(e);
    if (!aim) return;
    clearEmoteWheelTouch();
    if (aim.slot >= 0 && emoteIdAtSlot(aim.slot) !== null && !emoteMuted) pickFriendEmoteSlot(aim.slot);
    else if (aim.p.slot < 0 && aim.p.wasOpen && !aim.p.dragged) closeFriendEmoteMenu();
  }
  dock.addEventListener('touchend', finishWheel, { passive: true });
  dock.addEventListener('touchcancel', e => {
    if (emoteWheelTouch && !emoteWheelTouch.mouse && Array.from(e.changedTouches).some(t => t.identifier === emoteWheelTouch.id)) closeFriendEmoteMenu();
  }, { passive: true });
  btn.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || dock.hidden || emoteWheelTouch ||
        (typeof touchEditOpen !== 'undefined' && touchEditOpen)) return;
    e.preventDefault();
    e.stopPropagation();
    const wasOpen = !menu.hidden;
    toggleFriendEmoteMenu(true);
    emoteWheelTouch = { id: e.pointerId, x: e.clientX, y: e.clientY, wasOpen, dragged: false, slot: -1, mouse: true };
    btn.setPointerCapture(e.pointerId);
  });
  const mouseSample = e => ({ mouse: true, changedTouches: [{ identifier: e.pointerId, clientX: e.clientX, clientY: e.clientY }] });
  btn.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') aimWheel(mouseSample(e)); });
  btn.addEventListener('pointerup', e => { if (e.pointerType === 'mouse' && e.button === 0) finishWheel(mouseSample(e)); });
  for (const type of ['pointercancel', 'lostpointercapture']) btn.addEventListener(type, e => {
    if (emoteWheelTouch && emoteWheelTouch.mouse && emoteWheelTouch.id === e.pointerId) closeFriendEmoteMenu();
  });
  window.addEventListener('blur', closeFriendEmoteMenu);
  window.addEventListener('resize', layoutEmoteMenu);
  document.addEventListener('click', e => {
    if (!menu.hidden && !e.target.closest('#friendEmoteDock')) closeFriendEmoteMenu();
  });
}
function syncEmoteDock() {
  initEmoteMenu();
  const dock = document.getElementById('friendEmoteDock');
  const menu = document.getElementById('friendEmoteMenu');
  if (!dock) return;
  const editing = typeof touchEditOpen !== 'undefined' && touchEditOpen;
  const inDraft = !editing && emoteDraftActive();
  const visible = editing || inDraft || emoteBattleActive();
  dock.hidden = !visible;
  dock.classList.toggle('in-draft', inDraft);
  if ((!visible || editing) && menu) {
    closeFriendEmoteMenu();
  }
  if (typeof layoutEmoteBtn === 'function') layoutEmoteBtn();
  if (inDraft) layoutEmoteMenu();
  // 进入战斗或离开选人时收起选人界面角落气泡
  if (!inDraft) {
    for (const s of ['A', 'B']) {
      const el = document.getElementById('friendEmotePop' + s);
      if (el) el.hidden = true;
    }
  }
}
function hideFriendEmotes() {
  EMOTE_ACTIVE.A = null;
  EMOTE_ACTIVE.B = null;
  EMOTE_EXITING.A.length = 0;
  EMOTE_EXITING.B.length = 0;
  for (const s of ['A', 'B']) {
    clearTimeout(emoteTimers[s]);
    const el = document.getElementById('friendEmotePop' + s);
    if (el) el.hidden = true;
  }
  document.querySelectorAll('.fr-emote-pop.exiting').forEach(el => el.remove());
}
// 按携带栏槽位 0..7 发送（映射到全局表情 id；空槽位直接忽略）
function sendEmoteSlot(slot, sideOverride) {
  const eid = emoteIdAtSlot(slot);
  if (eid === null) return false;
  return sendFriendEmote(eid, sideOverride);
}
// 按全局表情 id 发送（联机消息传的也是全局 id，不依赖对方槽位顺序）
function sendFriendEmote(id, sideOverride) {
  if (emoteMuted) return false;
  const online = emoteOnlineActive();
  const battle = emoteBattleActive();
  if (!online && !battle) return false;
  if (!Number.isInteger(id) || !EMOTE_BY_ID.has(id) || !isEmoteOwned(id)) return false;
  const side = sideOverride === 'B' ? 'B' : (online ? (ROOM.side || 'A') : 'A');
  const now = Date.now();
  const waitMs = emoteCooldownRemain(side, now);
  if (waitMs > 0) return false;
  emoteHistory[side].push(now);
  const mySide = online ? (ROOM.side || 'A') : 'A';
  if (side === mySide) {
    ROOM.lastEmoteAt = now;
    const btn = document.getElementById('friendEmoteBtn');
    if (btn) {
      clearTimeout(emoteCoolTimer);
      if (emoteHistory[side].length >= EMOTE_BURST_MAX) {
        const nextWait = emoteCooldownRemain(side, now);
        btn.classList.add('cool');
        emoteCoolTimer = setTimeout(() => btn.classList.remove('cool'), Math.max(200, nextWait));
      } else {
        btn.classList.remove('cool');
      }
    }
  }
  if (online && side === ROOM.side) netSend({ t: 'emote', id });
  // 只记真正发出的表情，存全局 ID 而不是快捷槽位；回放不依赖当前配装或权益。
  if (battle && !online && typeof recEvent === 'function') recEvent('emote', side, id);
  showFriendEmote(side, id);
  return true;
}
function emoteEvalActive(em, now) {
  const elapsed = now - em.at;
  const remain = em.until - now;
  const inDur = em.pushed ? 155 : 180;
  let scale = 1, alpha = 1, lift = 0;
  if (elapsed < inDur) {
    const t = Math.max(0, elapsed / inDur);
    if (em.pushed) {
      // 连发顶替：从下方更有力地弹顶上来，衔接被顶飞的旧气泡
      if (t < 0.68) {
        const u = t / 0.68;
        scale = 0.52 + 0.62 * Math.sin(u * Math.PI * 0.5);
      } else {
        const u = (t - 0.68) / 0.32;
        scale = 1.14 - 0.14 * u;
      }
      lift = -14 * Math.pow(1 - t, 2);
      alpha = Math.min(1, t * 2.8);
    } else {
      scale = 0.45 + 0.65 * Math.sin(t * Math.PI * 0.68);
      if (t > 0.72) scale = 1.08 - 0.08 * ((t - 0.72) / 0.28);
      alpha = Math.min(1, t * 2.2);
    }
  } else if (remain < 320) {
    const t = Math.max(0, remain / 320);
    alpha = t;
    lift = (1 - t) * 12;
  }
  return { scale, alpha, lift };
}
function spawnDraftEmoteBumpOut(el) {
  if (!el || el.hidden || !el.parentElement) return;
  const ghost = el.cloneNode(true);
  ghost.removeAttribute('id');
  ghost.classList.add('exiting');
  ghost.style.animation = '';
  el.parentElement.insertBefore(ghost, el);
  setTimeout(() => ghost.remove(), 340);
}
function showFriendEmote(side, id, replayAt) {
  if (emoteMuted) return;
  const item = emoteById(id);
  if (!item) return;
  ensureEmoteAsset(id);
  const fromReplay = Number.isFinite(replayAt);
  const now = fromReplay ? replayAt : performance.now();
  const prev = EMOTE_ACTIVE[side];
  const pushed = !!(prev && now < prev.until);
  const list = EMOTE_EXITING[side];
  // 快进时不绘制，但已结束的退场动画仍需清掉，不能被后续连发重新顶起。
  for (let i = list.length - 1; i >= 0; i--) {
    if (now >= list[i].exitAt + list[i].exitDur) list.splice(i, 1);
  }
  if (pushed) {
    // 仍在退场中的更老气泡再被往上顶一把、剩余动画再加速，形成连发一串上飘感
    for (const ex of list) {
      const p = Math.min(1, Math.max(0, (now - ex.exitAt) / ex.exitDur));
      const eOut = 1 - Math.pow(1 - p, 4);
      ex.startLift = ex.startLift + eOut * (108 + ex.bump * 28);
      ex.startScale = ex.startScale * (1 - 0.28 * eOut);
      ex.startAlpha = ex.startAlpha * Math.pow(1 - p, 1.35);
      ex.startDx = ex.startDx + eOut * ex.driftX;
      ex.startRot = ex.startRot + eOut * ex.rot;
      ex.exitAt = now;
      ex.exitDur = Math.max(140, Math.round(ex.exitDur * (1 - p) * 0.72));
      ex.bump = Math.min(3, ex.bump + 1);
    }
    const cur = emoteEvalActive(prev, now);
    const dir = (emoteBumpSeq++ % 2 === 0) ? 1 : -1;
    list.push({
      id: prev.id,
      exitAt: now,
      exitDur: EMOTE_BUMP_EXIT_MS,
      startScale: Math.max(0.75, cur.scale),
      startAlpha: Math.max(0.65, cur.alpha),
      startLift: cur.lift,
      startDx: 0,
      startRot: 0,
      driftX: dir * 28,
      rot: dir * 0.14,
      bump: 0,
    });
    if (list.length > 4) list.splice(0, list.length - 4);
  }
  EMOTE_ACTIVE[side] = { id, at: now, until: now + EMOTE_DURATION_MS, pushed };
  // 战斗中由 Canvas 在小人头顶画对话气泡，不弹角落 DOM；只在联机选人界面弹角落 DOM
  if (fromReplay || !emoteDraftActive()) return;
  const el = document.getElementById(side === 'A' ? 'friendEmotePopA' : 'friendEmotePopB');
  if (!el) return;
  if (!el.hidden) spawnDraftEmoteBumpOut(el);
  const who = side === ROOM.side ? (friendDisplayNick(friendNick()) || '你') : (friendDisplayNick(ROOM.peerNick) || (side === 'A' ? '1P' : '2P'));
  el.textContent = '';
  const sm = document.createElement('small');
  sm.textContent = who;
  el.append(sm, makeEmoteImg(id));
  el.hidden = false;
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
  clearTimeout(emoteTimers[side]);
  emoteTimers[side] = setTimeout(() => { el.hidden = true; }, EMOTE_DURATION_MS);
}
function drawEmoteBubble(cx, tipY, id, accent, scale, alpha, rot, tailRatio) {
  if (alpha <= 0.01) return;
  const pad = 8, imgSz = 84, boxSz = imgSz + pad * 2, tailH = 12 * tailRatio;
  const bx = cx - boxSz / 2;
  const by = tipY - tailH - boxSz;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, tipY);
  if (rot) ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.translate(-cx, -tipY);
  // 气泡外框 + 底部小尖角（被顶飞时尖角迅速收短，显得脱离头顶飘走）
  ctx.shadowColor = 'rgba(0,0,0,.55)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = 'rgba(18, 14, 34, .92)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  const r = 12;
  ctx.beginPath();
  ctx.moveTo(bx + r, by);
  ctx.lineTo(bx + boxSz - r, by);
  ctx.quadraticCurveTo(bx + boxSz, by, bx + boxSz, by + r);
  ctx.lineTo(bx + boxSz, by + boxSz - r);
  ctx.quadraticCurveTo(bx + boxSz, by + boxSz, bx + boxSz - r, by + boxSz);
  if (tailH > 1.2) {
    const tw = 10 * tailRatio;
    ctx.lineTo(cx + tw, by + boxSz);
    ctx.lineTo(cx, tipY);
    ctx.lineTo(cx - tw, by + boxSz);
  }
  ctx.lineTo(bx + r, by + boxSz);
  ctx.quadraticCurveTo(bx, by + boxSz, bx, by + boxSz - r);
  ctx.lineTo(bx, by + r);
  ctx.quadraticCurveTo(bx, by, bx + r, by);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();
  // 方形静态表情图（按圆角裁剪）
  const img = emoteImgs.get(id);
  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    bwRR(bx + pad, by + pad, imgSz, imgSz, 7);
    ctx.clip();
    ctx.drawImage(img, bx + pad, by + pad, imgSz, imgSz);
    ctx.restore();
  }
  ctx.restore();
}
/* 战斗画面内：从小人头顶冒出的方形对话气泡（挂在世界层渲染末尾，全模式可用、纯视觉） */
function drawFriendEmotes() {
  const figA = brawl() ? A : gojo;
  const figB = brawl() ? B : null;
  if (!figA && !figB) return;
  const now = typeof replayOn !== 'undefined' && replayOn ? battleFrame * 1000 / 60 : performance.now();
  const camLeft = (typeof hyDuelOn !== 'undefined' && hyDuelOn && typeof HY_DUEL !== 'undefined')
    ? (HY_DUEL.camX - W / 2) : 0;
  const pad = 8, imgSz = 84, boxSz = imgSz + pad * 2, tailH = 12;
  const minX = camLeft + boxSz / 2 + 10;
  const maxX = camLeft + W - boxSz / 2 - 10;
  const pairs = [['A', figA, '#7ecbff'], ['B', figB, '#ff7b7b']];
  for (const [side, f, accent] of pairs) {
    if (!f) continue;
    const baseCx = Math.max(minX, Math.min(maxX, f.x));
    const baseTipY = Math.max(boxSz + tailH + 56, f.y - 98);

    // 1. 先绘制被顶飞退场中的旧气泡（在后层向上加速冲出淡出）
    const exiting = EMOTE_EXITING[side];
    for (let i = exiting.length - 1; i >= 0; i--) {
      if (now >= exiting[i].exitAt + exiting[i].exitDur) exiting.splice(i, 1);
    }
    for (const ex of exiting) {
      const p = Math.min(1, Math.max(0, (now - ex.exitAt) / ex.exitDur));
      const eOut = 1 - Math.pow(1 - p, 4);
      const lift = ex.startLift + eOut * (108 + ex.bump * 28);
      const scale = ex.startScale * (1 - 0.28 * eOut);
      const alpha = ex.startAlpha * Math.pow(1 - p, 1.35);
      const dx = ex.startDx + eOut * ex.driftX;
      const rot = ex.startRot + eOut * ex.rot;
      const tailRatio = Math.max(0, 1 - p * 3.0);
      drawEmoteBubble(baseCx + dx, baseTipY - lift, ex.id, accent, scale, alpha, rot, tailRatio);
    }

    // 2. 再绘制当前活跃表情（在前层弹顶到位）
    const em = EMOTE_ACTIVE[side];
    if (!em) continue;
    if (now >= em.until) { EMOTE_ACTIVE[side] = null; continue; }
    const { scale, alpha, lift } = emoteEvalActive(em, now);
    drawEmoteBubble(baseCx, baseTipY - lift, em.id, accent, scale, alpha, 0, 1);
  }
}

/* ---------- 独立「表情配置 / 商店」弹窗（8 槽位携带 + 自由排序 + 图库装备） ---------- */
let emoteCfgSelSlot = 0;
let emoteCfgTab = 'loadout';
let emoteCfgDragSlot = -1;

function emoteConfigOpen() {
  const el = document.getElementById('emoteConfigModal');
  return !!(el && !el.hidden);
}
let emoteFollowChecking = false;
async function verifyEmoteFollow() {
  if (emoteFollowChecking || !window.ToyUnlock) return;
  const locked = EMOTE_CATALOG.filter(item => item.unlock && item.unlock.type === 'follow' && !isEmoteOwned(item.id));
  if (!locked.length) return;
  emoteFollowChecking = true;
  try {
    const result = await window.ToyUnlock.checkFollow(true);
    if (result.ok && !result.author) for (const item of locked) unlockEmote(item.id);
  } catch (e) {} finally { emoteFollowChecking = false; }
}
const emoteBenefitChecks = new Map();
const emoteBenefitLast = new Map();
function setEmoteBenefitStatus(text) {
  const el = document.getElementById('ecBenefitStatus');
  if (el) { el.textContent = text; el.hidden = !text; }
}
function verifyEmoteBenefit(id, manual = false) {
  const type = emoteBenefitType(id);
  if (!type) return Promise.resolve(false);
  if (emoteBenefitChecks.has(id)) {
    const check = emoteBenefitChecks.get(id);
    if (manual) check.manual = true;
    return check;
  }
  if (!manual && emoteBenefitLast.has(id) && Date.now() - emoteBenefitLast.get(id) < 3000) return Promise.resolve(false);
  const api = window.ToyUnlock;
  if (!api || typeof api.checkEmoteBenefit !== 'function') {
    if (manual) setEmoteBenefitStatus('请在 B 站 App 内验证表情权益');
    return Promise.resolve(false);
  }
  emoteBenefitLast.set(id, Date.now());
  const task = Promise.resolve().then(async () => {
    try {
      const result = await api.checkEmoteBenefit(type);
      const owned = isEmoteOwned(id);
      if (result.known || result.status === 'unauthorized') {
        if (result.ok) EMOTE_BENEFITS.add(id);
        else EMOTE_BENEFITS.delete(id);
        if (owned !== isEmoteOwned(id)) {
          rebuildEmoteMenu();
          renderEmoteConfig();
          if (result.ok) showEmoteUnlockToast([emoteById(id)]);
        }
      }
      if (task.manual) {
        const status = result.status;
        setEmoteBenefitStatus(result.ok ? emoteById(id).name + '已解锁'
          : status === 'unauthorized' ? '请先登录 B 站账号（未登录）'
          : status === 'denied' ? 'B 站未授权查询权益，请允许授权后重试（未授权）'
          : type === 'charge' && status === 'charge_api_missing' ? '未加载到 B 站充电查询接口。请退出游戏后重新进入再验证（charge_api_missing）'
          : type === 'charge' && status === 'unsupported' ? '当前 B 站客户端不支持充电查询。请更新 B 站 App 后再验证（unsupported）'
          : type === 'charge' && status === 'toy_context_unavailable' ? '充电接口未取得 Toy 游戏上下文。请从 B 站 App 的正式游戏入口重新进入（toy_context_unavailable）'
          : status === 'unsupported' || status === 'toy_context_unavailable' ? '请从 B 站 App 打开正式发布的游戏验证权益（环境不支持）'
          : result.known && type === 'charge' ? 'B 站未查到符合条件的包月充电。请确认是给本 UP 主的有效包月，并用充电账号打开游戏（未查到包月）'
          : result.known ? emoteUnlockText(emoteById(id))
          : '暂时无法核对表情权益，请稍后重试（查询失败）');
      }
      return !!result.ok;
    } catch (e) {
      if (task.manual) setEmoteBenefitStatus('暂时无法核对表情权益，请稍后重试');
      return false;
    } finally { emoteBenefitChecks.delete(id); }
  });
  task.manual = manual;
  emoteBenefitChecks.set(id, task);
  return task;
}
function refreshEmoteBenefits() {
  if (typeof toyFullAccess === 'function' ? toyFullAccess() : typeof toyAuthorPreview === 'function' && toyAuthorPreview()) return;
  for (const item of EMOTE_CATALOG) {
    if (emoteBenefitType(item.id) && (emoteConfigOpen() || EMOTE_LOADOUT.includes(item.id))) void verifyEmoteBenefit(item.id);
  }
}
function openEmoteFollowProfile() {
  const hint = () => setEmoteBenefitStatus('暂时无法跳转，请在 B 站搜索 UID 282585016。');
  if (!window.ToyUnlock) { hint(); return; }
  void window.ToyUnlock.openAuthorProfile().then(ok => { if (!ok) hint(); }, hint);
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  if (emoteConfigOpen()) void verifyEmoteFollow();
  refreshEmoteBenefits();
});
window.addEventListener('focus', () => {
  if (emoteConfigOpen()) void verifyEmoteFollow();
  refreshEmoteBenefits();
});
document.addEventListener('DOMContentLoaded', refreshEmoteBenefits);
window.addEventListener('xxjz-toy-ready', refreshEmoteBenefits);
window.addEventListener('xxjz-author-preview-change', () => {
  rebuildEmoteMenu();
  renderEmoteConfig();
});
function refreshSkinEmotes() {
  rebuildEmoteMenu();
  renderEmoteConfig();
}
window.addEventListener('xxjz-miwa-yukata-unlock-change', refreshSkinEmotes);
window.addEventListener('xxjz-shop-emotes', refreshSkinEmotes);
window.addEventListener('xxjz-naoko-unlock-change', refreshSkinEmotes);
window.addEventListener('xxjz-toy-profile-applied', e => {
  if (!e.detail.includes('slots')) return;
  loadEmoteLoadout();
  rebuildEmoteMenu();
  renderEmoteConfig();
});
function fitEmoteConfigViewport() {
  const modal = document.getElementById('emoteConfigModal');
  if (!modal || modal.hidden) return;
  const root = document.documentElement;
  let width = root.clientWidth || window.innerWidth;
  let height = root.clientHeight || window.innerHeight;
  let left = 0, top = 0;
  const toyScreen = window.ToyScreen && window.ToyScreen.get();
  // Toy 沉浸横屏时复用画布修正后的尺寸，避免 WebView 还报着转屏前的竖屏尺寸。
  if (toyScreen && toyScreen.immersive && toyScreen.orientation === 'landscape') {
    const host = toyScreen.viewport;
    const box = host && Number.isFinite(host.width) && Number.isFinite(host.height) &&
      host.width > host.height && host.height > 0 ? host : window.__gameViewportFit;
    if (box && box.width > box.height && box.height > 0) {
      width = box.width;
      height = box.height;
    }
  }
  const vv = window.visualViewport;
  if (vv && vv.width > 0 && vv.height > 0 && (vv.width >= vv.height) === (width >= height)) {
    width = Math.min(width, vv.width);
    height = Math.min(height, vv.height);
    left = vv.offsetLeft || 0;
    top = vv.offsetTop || 0;
  }
  modal.style.left = left + 'px';
  modal.style.top = top + 'px';
  modal.style.width = width + 'px';
  modal.style.height = height + 'px';
  modal.classList.toggle('ec-compact', height < 420 || width < 600);
}
if (window.visualViewport && window.visualViewport.addEventListener) {
  window.visualViewport.addEventListener('scroll', fitEmoteConfigViewport);
}
function openEmoteConfig(tab) {
  if (!EMOTE_LOADOUT.length) loadEmoteLoadout();
  ensureEmoteAssets();
  const modal = document.getElementById('emoteConfigModal');
  if (!modal) return;
  if (tab === 'loadout' || tab === 'shop') emoteCfgTab = tab;
  // 移到页面浮层，避免 #wrap 的合成变换把 fixed 弹窗定位到游戏画布上。
  if (modal.parentNode !== document.body) document.body.appendChild(modal);
  modal.hidden = false;
  fitEmoteConfigViewport();
  setEmoteBenefitStatus('');
  renderEmoteConfig();
  void verifyEmoteFollow();
  refreshEmoteBenefits();
}
function closeEmoteConfig() {
  const modal = document.getElementById('emoteConfigModal');
  if (!modal || modal.hidden) return false;
  modal.hidden = true;
  emoteCfgDragSlot = -1;
  return true;
}
function setEmoteConfigTab(tab) {
  if (tab === 'shop' && window.ActivityHub && ActivityHub.openShop) {
    const modal = document.getElementById('emoteConfigModal');
    const library = document.getElementById('ecLibrary');
    const scroll = library.scrollTop;
    closeEmoteConfig();
    ActivityHub.openShop(() => {
      modal.hidden = false;
      fitEmoteConfigViewport();
      setEmoteConfigTab('loadout');
      library.scrollTop = scroll;
      document.getElementById('ecTabShop').focus();
    });
    return;
  }
  emoteCfgTab = tab === 'shop' ? 'shop' : 'loadout';
  renderEmoteConfig();
}
function moveSelectedEmoteSlot(delta) {
  const next = emoteCfgSelSlot + delta;
  if (next < 0 || next >= EMOTE_SLOTS) return;
  swapEmoteSlots(emoteCfgSelSlot, next);
  emoteCfgSelSlot = next;
  renderEmoteConfig();
}
function clearSelectedEmoteSlot() {
  setEmoteSlot(emoteCfgSelSlot, null);
}
function renderEmoteConfig() {
  const modal = document.getElementById('emoteConfigModal');
  if (!modal || modal.hidden) return;
  const tabLoadout = document.getElementById('ecTabLoadout');
  const tabShop = document.getElementById('ecTabShop');
  const paneLoadout = document.getElementById('ecPaneLoadout');
  const paneShop = document.getElementById('ecPaneShop');
  if (tabLoadout) tabLoadout.setAttribute('aria-selected', String(emoteCfgTab === 'loadout'));
  if (tabShop) tabShop.setAttribute('aria-selected', String(emoteCfgTab === 'shop'));
  if (paneLoadout) paneLoadout.hidden = emoteCfgTab !== 'loadout';
  if (paneShop) paneShop.hidden = emoteCfgTab !== 'shop';

  const slotsBox = document.getElementById('ecSlots');
  const libBox = document.getElementById('ecLibrary');
  const hint = document.getElementById('ecSelHint');
  const countEl = document.getElementById('ecCount');
  const btnPrev = document.getElementById('ecMoveLeft');
  const btnNext = document.getElementById('ecMoveRight');
  const btnClear = document.getElementById('ecClearSlot');

  const equippedCount = EMOTE_LOADOUT.filter(isEmoteOwned).length;
  const visibleCatalog = EMOTE_CATALOG.filter(emoteVisible);
  if (countEl) countEl.textContent = `已携带 ${equippedCount}/${EMOTE_SLOTS} · 已拥有 ${visibleCatalog.filter(item => isEmoteOwned(item.id)).length}/${visibleCatalog.length}`;
  if (btnPrev) btnPrev.disabled = emoteCfgSelSlot <= 0;
  if (btnNext) btnNext.disabled = emoteCfgSelSlot >= EMOTE_SLOTS - 1;
  if (btnClear) btnClear.disabled = EMOTE_LOADOUT[emoteCfgSelSlot] === null;

  if (hint) {
    const curId = emoteIdAtSlot(emoteCfgSelSlot);
    const curItem = curId !== null ? emoteById(curId) : null;
    const k1 = typeof keyLabel === 'function' ? keyLabel('emote' + (emoteCfgSelSlot + 1)) : '';
    hint.textContent = `当前选中：槽位 ${emoteCfgSelSlot + 1}${k1 ? '（键 ' + k1 + '）' : ''} · ${curItem ? curItem.name : '空槽位'} — 点击下方表情替换，或拖到其他槽位互换`;
  }

  if (slotsBox) {
    slotsBox.textContent = '';
    for (let slot = 0; slot < EMOTE_SLOTS; slot++) {
      const eid = emoteIdAtSlot(slot);
      const item = eid !== null ? emoteById(eid) : null;
      const cell = document.createElement('button');
      cell.type = 'button';
      cell.className = 'ec-slot' + (slot === emoteCfgSelSlot ? ' sel' : '') + (item ? '' : ' empty');
      cell.dataset.slot = String(slot);
      cell.draggable = true;

      const idxBadge = document.createElement('span');
      idxBadge.className = 'ec-num';
      idxBadge.textContent = String(slot + 1);
      cell.append(idxBadge);

      const k1 = typeof keyLabel === 'function' ? keyLabel('emote' + (slot + 1)) : '';
      if (k1) {
        const kbd = document.createElement('kbd');
        kbd.textContent = k1;
        cell.append(kbd);
      }

      if (item) {
        cell.append(makeEmoteImg(eid));
        const nm = document.createElement('em');
        nm.textContent = item.name;
        cell.append(nm);
      } else {
        const emp = document.createElement('em');
        emp.className = 'ec-empty-lbl';
        emp.textContent = '空槽位';
        cell.append(emp);
      }

      cell.onclick = () => {
        emoteCfgSelSlot = slot;
        renderEmoteConfig();
      };
      cell.ondragstart = e => {
        emoteCfgDragSlot = slot;
        emoteCfgSelSlot = slot;
        cell.classList.add('dragging');
        if (e.dataTransfer) {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', String(slot));
        }
      };
      cell.ondragend = () => {
        emoteCfgDragSlot = -1;
        cell.classList.remove('dragging');
        slotsBox.querySelectorAll('.drop-over').forEach(n => n.classList.remove('drop-over'));
      };
      cell.ondragover = e => {
        e.preventDefault();
        if (emoteCfgDragSlot !== -1 && emoteCfgDragSlot !== slot) cell.classList.add('drop-over');
      };
      cell.ondragleave = () => cell.classList.remove('drop-over');
      cell.ondrop = e => {
        e.preventDefault();
        cell.classList.remove('drop-over');
        const from = emoteCfgDragSlot;
        emoteCfgDragSlot = -1;
        if (from !== -1 && from !== slot) {
          swapEmoteSlots(from, slot);
          emoteCfgSelSlot = slot;
          renderEmoteConfig();
        }
      };
      slotsBox.append(cell);
    }
  }

  if (libBox) {
    libBox.textContent = '';
    visibleCatalog.forEach(item => {
      const owned = isEmoteOwned(item.id);
      const eqSlot = emoteSlotOf(item.id);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'ec-item' + (eqSlot !== -1 ? ' equipped' : '') + (owned ? '' : ' locked');
      card.dataset.eid = String(item.id);
      const followLocked = !owned && item.unlock && item.unlock.type === 'follow';
      const benefitLocked = !owned && emoteBenefitType(item.id);
      card.disabled = !owned && !followLocked && !benefitLocked;
      const unlockMsg = emoteUnlockText(item);
      card.title = owned
        ? (eqSlot !== -1 ? `${item.name}（已装备在槽位 ${eqSlot + 1}，点击与槽位 ${emoteCfgSelSlot + 1} 互换）` : `${item.name}（点击装备到槽位 ${emoteCfgSelSlot + 1}）`)
        : `${item.name}（${unlockMsg}）`;
      if (eqSlot !== -1) {
        const tag = document.createElement('span');
        tag.className = 'ec-eq-tag';
        tag.textContent = '槽 ' + (eqSlot + 1);
        card.append(tag);
      } else if (!owned) {
        const lock = document.createElement('span');
        lock.className = 'ec-lock-tag';
        const ut = item.unlock && item.unlock.type;
        lock.textContent = emoteSkinLinked(item.id) ? '联动' : ut === 'follow' ? '关注' : ut === 'medal' ? '徽章' : ut === 'charge' ? '充电' : ut === 'storyClear' ? '成就' : (ut === 'shop' ? '商店' : (ut === 'event' ? '限定' : '未解锁'));
        card.append(lock);
      }
      card.append(makeEmoteImg(item.id));
      const nm = document.createElement('em');
      nm.textContent = item.name;
      card.append(nm);
      if (!owned && !followLocked) {
        const req = document.createElement('small');
        req.className = 'ec-req';
        req.textContent = unlockMsg;
        card.append(req);
      }
      card.onclick = () => {
        if (followLocked) {
          openEmoteFollowProfile();
          return;
        }
        if (benefitLocked) {
          void verifyEmoteBenefit(item.id, true);
          return;
        }
        if (!owned) return;
        setEmoteSlot(emoteCfgSelSlot, item.id);
      };
      libBox.append(card);
    });
  }
}

function emoteNeedsConfirm() {
  return typeof settings === 'undefined' || settings.emoteConfirm !== false;
}
/* 表情快捷键总入口（由 game.js 的 keydown 统一调用，读 KEY2ACT / KEY2ACT2 自定义表）：
   - 1P 可随时按自定义的「表情面板」键开关面板；
   - 开启「表情快捷键二级确认」（默认）时，必须先展开表情面板再按表情 1–8 快捷键发送（防误触）；
     关闭后无需展开面板，直接按表情快捷键即可立即发送；
   - 面板展开且非本地双人时，按主键盘数字 1–8（若没被 1P 战斗键占用）也可直接点选对应携带槽位；
   - 本地双人乱斗时 2P 按「2P 键位」里的「表情 1–8」遵循同一二级确认开关。 */
function handleEmoteKeydown(event, k) {
  if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return false;
  if (typeof keysPanelOpen === 'function' && keysPanelOpen()) return false;
  if (emoteConfigOpen()) return false;
  if (typeof touchEditOpen !== 'undefined' && touchEditOpen) return false;
  const tag = event.target && event.target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return false;
  const inBattle = emoteBattleActive();
  const inDraft = emoteDraftActive();
  if (!inBattle && !inDraft) return false;

  const menu = document.getElementById('friendEmoteMenu');
  const menuOpen = !!(menu && !menu.hidden);
  const canFireKey = !emoteNeedsConfirm() || menuOpen;

  const localP2 = inBattle && !NETG.on && typeof P2 !== 'undefined' && P2.on && brawl();
  const a1 = typeof KEY2ACT !== 'undefined' ? KEY2ACT[k] : null;
  const a2 = localP2 && typeof KEY2ACT2 !== 'undefined' ? KEY2ACT2[k] : null;

  // 仅本地双人：若 2P 的战斗键和 1P 表情键撞车（如 1–5），优先保障 2P 战斗技能。
  if (a2 && typeof isEmoteAction === 'function' && !isEmoteAction(a2)) return false;

  // 1P 表情面板开关（任何时候都可直接开关，包括已屏蔽时用于展开取消屏蔽）
  if (a1 === 'emoteMenu') {
    event.preventDefault();
    toggleFriendEmoteMenu();
    return true;
  }

  // 已屏蔽表情：禁止快捷键直接发送表情
  if (emoteMuted) return false;

  // 2P 表情快捷键（本地双人）
  if (localP2 && a2 && /^emote([1-8])$/.test(a2)) {
    if (!canFireKey) return false;
    event.preventDefault();
    sendEmoteSlot(Number(a2.slice(5)) - 1, 'B');
    if (menuOpen) closeFriendEmoteMenu();
    return true;
  }

  // 1P 表情快捷键
  if (a1 && /^emote([1-8])$/.test(a1)) {
    if (!canFireKey) return false;
    event.preventDefault();
    sendEmoteSlot(Number(a1.slice(5)) - 1);
    closeFriendEmoteMenu();
    return true;
  }

  // 面板展开且非本地双人：按主键盘 1–8（且没被 1P 绑定为战斗键）快速选择
  if (menuOpen && !localP2 && !a1) {
    const m = /^Digit([1-8])$/.exec(event.code || '');
    if (m) {
      event.preventDefault();
      sendEmoteSlot(Number(m[1]) - 1);
      closeFriendEmoteMenu();
      return true;
    }
  }
  return false;
}
loadEmoteLoadout();
syncEmoteMuteUI();

