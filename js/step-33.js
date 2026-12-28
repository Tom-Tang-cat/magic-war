
/* ============================================================================
 *  新宿决战 · B站 Toy 平台适配层（screen / rank / unlock 三合一）
 * ----------------------------------------------------------------------------
 *  原先拆成 toy-screen.js / toy-rank.js / toy-unlock.js 三个文件，
 *  现在合并成一个，index.html 只需引这一支。
 *
 *  三块各自是独立 IIFE，只通过 window 暴露：
 *    window.ToyScreen   —— 容器横屏
 *    window.ToyRank / openRank / closeRank
 *    window.ToyUnlock / openCharUnlock / openSukunaUnlock
 *  彼此不共享变量，也没有顶层声明，所以拼在一个文件里不会互相污染。
 *
 *  加载时机：必须在 game.js 之后（unlock 要用 game.js 的角色表与重绘接口）。
 * ============================================================================ */


/* ============================== toy-screen.js ============================== */
/* ==========================================================================
 * toy-screen.js —— 容器横屏（Toy JS SDK 的 setContainerMode）
 *
 * 干什么：**进页面就把「B站 App 的 WebView 容器」切成横屏 + 沉浸**，整局保持，
 *          只在离开页面时还原成跟随系统。
 *
 * 为什么只有这条路管用：
 *   手机开着「方向锁定」时，网页层拿不到横屏视口，而网页能做的三件事全都不够用 ——
 *     · screen.orientation.lock('landscape')：iOS 上根本没这个 API，App 的 WebView 里也常被拦；
 *     · requestFullscreen：WebView 里经常直接失败，而锁定方向本来就要求先全屏；
 *     · CSS 把 #wrap 转 90°：只是把画面拧过来，玩家**还是得物理把手机横过来**。
 *   容器层的方向由宿主决定（iOS 覆写 supportedInterfaceOrientations / 安卓
 *   setRequestedOrientation），系统的方向锁定管不到，这是唯一能「替玩家转」的通道。
 *
 * 约定（照 SDK 文档来，别自己发明）：
 *   · 仅 B站 App 内可用，端外调用直接抛错 → 先 isSupport('setContainerMode')，false 就静默放弃，
 *     让 game.js 那边现有的「竖屏提示 + CSS 兜底」继续兜着。
 *   · setContainerMode 的 Promise 只是「调用返回」，不是成功回执。要确认成功必须
 *     先 onContainerChange 挂监听、再调、再比对收到的 state.orientation；收不到变化
 *     就无法确认（旧客户端可能不支持或干脆不通知）。
 *   · 文档明确「手机不支持横屏且非沉浸组合」→ 传 landscape 时必须一起给 immersive: true。
 *   · 退出必须还原成 auto，否则玩家关掉 Toy 之后整个 App 还横着。
 * ==========================================================================*/
(function () {
  'use strict';

  var SDK_URL = 'https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';

  var state = 'idle';       // idle | ready | unsupported
  var readyPromise = null;
  var listening = false;
  var want = false;         // 我们主动切过横屏吗（没切过就不去「还原」，免得开机就发一次无谓调用）
  var cur = { orientation: '', viewport: null, safeArea: null, immersive: false };
  var onChange = null;      // game.js 挂进来的重排回调

  function hasSdk() {
    return !!(window.toy && (typeof window.toy.setContainerMode === 'function' ||
      typeof window.toy.onContainerChange === 'function' || typeof window.toy.getContainerState === 'function'));
  }

  /* 等 SDK 就位并确认能力。toy-rank.js / toy-unlock.js 也会挂同一个脚本，
     浏览器按 URL 去重，重复挂不会有副作用；这里只是不依赖它们的加载时序。 */
  function ensure() {
    if (readyPromise) return readyPromise;
    readyPromise = new Promise(function (resolve) {
      var done = false;
      function finish(st) { if (done) return; done = true; state = st; resolve(st); }

      function ask() {
        listen(); // 读安全区不要求宿主允许强制转屏。
        if (typeof window.toy.setContainerMode !== 'function') { finish('unsupported'); return; }
        Promise.resolve()
          .then(function () { return !window.toy.isSupport || window.toy.isSupport('setContainerMode'); })
          .then(function (ok) { finish(ok ? 'ready' : 'unsupported'); })
          .catch(function () { finish('unsupported'); });
      }

      if (hasSdk()) { ask(); return; }

      // 本地双击打开的预览页（file://）、预览沙箱（about:srcdoc）永远不会有 Toy 容器，
      // 别去拉那份脚本 —— 拉下来也没用，只会在控制台留一条没必要的网络错误。
      if (location.protocol === 'file:' || location.protocol === 'about:') { finish('unsupported'); return; }

      try {
        var existing = document.querySelector('script[src="' + SDK_URL + '"]');
        var el = existing || document.createElement('script');
        el.addEventListener('load', function () { hasSdk() ? ask() : finish('unsupported'); });
        el.addEventListener('error', function () { finish('unsupported'); });
        if (!existing) { el.crossOrigin = 'anonymous'; el.src = 'data:text/javascript,void 0'; el.async = true; document.head.appendChild(el); }
      } catch (e) { finish('unsupported'); return; }

      // 脚本下得下来、但宿主没注入 Toy 实例时 onload 也会响，再加一道兜底
      setTimeout(function () { finish('unsupported'); }, 5000);
    });
    return readyPromise;
  }

  var revision = 0;
  function apply(s) {
    if (!s) return;
    revision++;
    if (s.orientation) cur.orientation = s.orientation;
    if (s.viewport) cur.viewport = s.viewport;
    if (s.safeArea) cur.safeArea = s.safeArea;
    if (typeof s.immersive === 'boolean') cur.immersive = s.immersive;
    if (!onChange && window.__fitCanvasBox) window.__fitCanvasBox();
    // 方向 / 尺寸变了：交给 game.js 重排画布与触控按键（它自己知道怎么重算）
    if (onChange) { try { onChange(cur); } catch (e) {} }
  }

  function readContainer() {
    var sdk = window.toy, ticket = ++revision;
    if (!sdk || typeof sdk.getContainerState !== 'function') return;
    Promise.resolve().then(function () { return sdk.getContainerState(); })
      .then(function (s) { if (ticket === revision) apply(s); }).catch(function () {});
  }
  function listen() {
    readContainer();
    if (listening) return;
    if (!hasSdk() || typeof window.toy.onContainerChange !== 'function') return;
    try {
      // 首次回调会带一份完整状态，正好用来取 safeArea / viewport。
      // 取消函数不保存：监听要活到页面关闭，没有需要停的时候。
      window.toy.onContainerChange(apply);
      listening = true;
    } catch (e) {}
  }

  function call(req) {
    try {
      var p = window.toy.setContainerMode(req);
      if (p && p.catch) p.catch(function () {});
      return true;
    } catch (e) { return false; }
  }

  /* 切横屏。幂等：进页面就会调一次，后面谁再调都直接返回，
     免得 setNameMode 被重复发（横屏不需要用户手势，SDK 文档里只有
     navigate / requestCamera / requestMicrophone 要求 userActivation）。 */
  function enter() {
    if (want) return;
    want = true;
    ensure().then(function (st) {
      if (st !== 'ready') { want = false; return; }   // 拿不到能力就放手，交给端外那套兜底
      call({ orientation: 'landscape', immersive: true });   // 手机不支持「横屏且非沉浸」
      if (!listening) setTimeout(readContainer, 350);
    });
  }

  /* 还原成跟随系统。只在真的切过的时候才发。 */
  function exit() {
    if (!want) return;
    want = false;
    if (state !== 'ready') return;
    call({ orientation: 'auto' });
  }

  /* 进游戏就横屏 —— 不等玩家开战。主界面 / 选人 / 结算都是按 960×540 设计的，
     竖着看本来就挤；更关键的是，卡在竖屏的那些人根本走不到「开战」那一步。
     SDK 可能还没到，ensure() 会等它；DOM 就绪后再发，免得和首屏布局抢时序。 */
  function autoStart() { enter(); }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoStart, { once: true });
  } else {
    autoStart();
  }
  // 离开页面时尽力还原：容器是宿主的，不还回去的话玩家退出 Toy 之后 App 可能还横着。
  // pagehide 只在导航 / 关闭时触发（切到后台不触发），正是我们要的时机。
  window.addEventListener('pagehide', function () { exit(); }, true);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { enter(); readContainer(); } });
  window.addEventListener('resize', function () { if (!listening) readContainer(); });

  window.ToyScreen = {
    enter: enter,
    exit: exit,
    /* 当前容器状态（orientation / viewport / safeArea / immersive），拿不到时字段为空 */
    get: function () { return cur; },
    /* 能力确认结果：'idle' | 'ready' | 'unsupported' */
    status: function () { return state; },
    /* 方向 / 尺寸变化回调（game.js 用它重排画布） */
    onChange: function (fn) { onChange = fn; },
    /* 只在能力确认可用时才返回 true；同步判断，不等 Promise */
    active: function () { return state === 'ready'; }
  };
})();


/* ============================== toy-rank.js ============================== */
/* ============================================================================
 *  新宿决战 · B站 Toy 排行榜模块
 * ----------------------------------------------------------------------------
 *  平台接口（已按官方 SDK 文档核对）：
 *    toy.submitScore({ board, score })  board 固定 1~5，score 为绝对分（整数，
 *                                       -16777216 ~ 16777215），服务端只保留历史最高
 *    toy.getRankList({ board, period, limit })
 *                                       period: all|month|week|day，limit ≤100，无分页
 *                                       返回 [{ rank, score, nickname, avatar }]
 *    toy.getMyRank({ board, period })   { ranked, rank, score }
 *    toy.getUserProfile()               { avatar, nickname, toyOpenId? }
 *
 *  设计要点
 *  1. 平台每人每榜只保留「一个整数」，且榜单没有扩展字段、没有分页。
 *     所以「同分比时间」和「按角色拆榜」都靠把信息编码进这个整数：
 *
 *        存储值 = (评分 × 600 + (599 − min(用时秒, 599))) × 27 + 角色序号
 *
 *     评分 0~1000 占高位 → 天然按分排序；
 *     同一分数下用时短的 (599−t) 更大 → 排在前面（正是想要的排序）；
 *     最末位放角色序号，前端拿到榜单后按角色拆开。
 *     旧区间至 16,216,199 不变；1001~1250 用独立扩展区间，按榜内角色编码。
 *
 *  ★ 槽宽 27 是「预留值」，跟当前有几个角色无关 —— 这是故意的：
 *    角色序号的槽宽一旦跟着 CHAR_KEYS.length 走，每加一个角色，除法基数就变一次，
 *    榜上所有老记录都会解错（角色串位 + 评分虚低）。固定成 27 之后，
 *    只要新角色追加在末尾、序号不超过 26，老记录永远不受影响。
 *    27 是上限：平台上限 16777215 ÷ 600599 ≈ 27.9，再大就溢出了。
 *
 *  2. 五个榜位 = 五个阵营（正好用满平台给的名额）：
 *        1 五条悟 / 2 高专 / 3 咒术师 / 4 诅咒师 / 5 咒灵
 *     阵营口径跟选人抽屉的 CHAR_FACTIONS（game.js）一致，只把五条悟从「高专」里
 *     单独拎出来 —— 他的玩家占绝大多数，跟别人挤一条榜时「前 100」几乎被他吃光，
 *     别的角色一条都进不来（玩家看到的就是「排行榜上全是五条悟」）。
 *     拆成五条后每条榜各留自己的前 100，每个阵营都看得见。
 *
 *  3. 只展示「阵营榜」，不展示总榜。
 *     三个周期（日 / 周 / 月）由平台按自然时间窗口自动滚动，前端不做时间判断。
 *     每个周期把每条榜各读前 100（并行）合成一张表 → 切阵营、切角色都不再发请求。
 *     榜内名次是前端按解码后的成绩重排的（平台只按裸整数排，没有角色维度）。
 *
 *  4. 口径限制（平台所致，代码无法绕过）：
 *     · 读取榜单最多 100 条且无分页 → 每条榜只覆盖自己的前 100 名
 *     · 每人每榜只留一条成绩 → 同一阵营内换角色会互相覆盖，跨阵营可以各占一位
 *       （最多同时出现在五个榜上），这正是按阵营拆榜想要的效果
 *
 *  5. 老数据：拆榜之前所有角色都交在 1 号榜。前端读到「本榜不该有的人」的记录会
 *     直接丢掉（按 boardOf 校验归属），这些记录会随日/周/月周期自然滚掉。
 *
 *  6. 不在 Toy 容器里（本地双击 html）时自动降级为演示数据，不报错、不白屏。
 * ==========================================================================*/
(function () {
  'use strict';

  // ---------- 常量 ----------
  const SDK_URL = 'https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';
  /* 榜位 = 阵营，平台给 5 个正好一个阵营一条。
     口径跟选人抽屉的 CHAR_FACTIONS（game.js）一致，只把五条悟从「高专」里单拎出来：
     他的玩家占了绝大多数，跟别人挤一条榜时「前 100」几乎被吃光。
     ★ 改这张表就等于改榜单分组：新增角色必须登记到某条榜上，
       否则会走 boardOf 的兜底（进 2 号榜），qa/rank_board_test.js 会拦住这种情况。 */
  const BOARDS = [
    { id: 1, name: '五条悟', keys: ['gojo'] },
    { id: 2, name: '高专',   keys: ['yuji', 'megumi', 'yuta', 'miwa', 'todo', 'hakari'] },
    { id: 3, name: '咒术师', keys: ['higuruma', 'kashimo', 'naoya', 'yuki', 'choso'] },
    { id: 4, name: '诅咒师', keys: ['ryomen', 'toji', 'geto', 'uraume'] },
    { id: 5, name: '咒灵',   keys: ['jogo', 'mahito'] }
  ];
  const BOARD_NAME = {};
  const BOARD_OF = {};
  for (const b of BOARDS) {
    BOARD_NAME[b.id] = b.name;
    for (const k of b.keys) BOARD_OF[k] = b.id;
  }
  const DEFAULT_BOARD = 1;
  // 魔虚罗只是伏黑惠的隐藏变体，跟着伏黑惠走同一条榜
  function boardOf(charKey) {
    return BOARD_OF[charKey === 'megumi_maho' ? 'megumi' : charKey] || 2;
  }
  function boardName(id) { return BOARD_NAME[id] || ''; }
  function boardKeys(id) {
    for (const b of BOARDS) if (b.id === id) return b.keys;
    return [];
  }
  const ENC_CHAR = 27;      // 角色槽宽：固定 27（不是 CHAR_KEYS.length！改了老记录全错）
  const ENC_TIME = 600;     // 时间维度：0~599 秒
  const TIME_CAP = 599;
  // 旧榜完全不动。新分段每榜固定7槽（只可向末尾追加），最大值16,776,199。
  const HIGH_BASE = 1001 * ENC_TIME * ENC_CHAR;
  const HIGH_KEYS = [[],['gojo'],['yuji','megumi','yuta','miwa','todo','hakari','megumi_maho'],
    ['higuruma','kashimo','naoya','yuki','choso'],['ryomen','toji','geto','uraume'],['jogo','mahito']];
  // 0~249秒精确，250~599秒每5秒一档；界面标出约数。
  function rankTime(d){return (d.score>1000 && d.secs>=250?'约':'')+fmtSecs(d.secs);}
  const CACHE_MS = 120000;
  const REFRESH_MS = 30000;

  /* 「本地测试」的判定口径 —— 只决定要不要摆那个预览按钮：
       · file:// 直接双击打开的 index.html
       · localhost / 127.0.0.1 / ::1 及局域网私有地址起的本地服务
     发布到 B站 Toy 之后一定是 https 的远端域名，这里返回 false，按钮节点根本不会被创建。
     判定抛错（极端老内核）按「不是本地」处理 —— 宁可不给按钮，也不要在线上冒出来。
     抽成纯函数是为了能直接验：qa/rank_preview_test.js 拿它跑一组协议 x 主机名。 */
  function isLocalEnv(protocol, hostname) {
    try {
      const p = String(protocol || '');
      if (p === 'file:') return true;
      if (p !== 'http:' && p !== 'https:') return true;   // 自定义协议（App 内置页）也算本地
      const h = String(hostname || '');
      if (!h) return true;
      return h === 'localhost' || h === '127.0.0.1' || h === '::1' || h === '[::1]'
        || /^10\./.test(h) || /^192\.168\./.test(h)
        || /^172\.(1[6-9]|2\d|3[01])\./.test(h)
        || /\.local$/.test(h);
    } catch (e) { return false; }
  }
  const IS_LOCAL = isLocalEnv(location.protocol, location.hostname);


  // 顺序即编码值，发布后不要改动顺序，否则老纪录的角色会对不上
  // （新角色只能追加在末尾：不占用老数据已有的序号位置，且序号不得超过 26）
  // megumi_maho 只是「伏黑惠召唤过魔虚罗」的隐藏变体槽位（不单独出现在角色筛选条上）
  const CHAR_KEYS = ['gojo', 'yuji', 'higuruma', 'kashimo', 'toji', 'hakari', 'yuta', 'ryomen', 'jogo', 'mahito', 'megumi', 'megumi_maho', 'geto', 'naoya', 'miwa', 'todo', 'uraume', 'yuki', 'choso'];
  const CHAR_NAMES = {
    gojo: '五条悟', yuji: '虎杖悠仁', higuruma: '日车宽见', kashimo: '鹿紫云一',
    toji: '伏黑甚尔', hakari: '秤 金次', yuta: '乙骨忧太', ryomen: '两面宿傩', jogo: '漏 瑚',
    mahito: '真 人', megumi: '伏黑惠', megumi_maho: '伏黑惠', geto: '夏油杰', naoya: '禅院直哉', miwa: '三轮霞', todo: '东堂葵', uraume: '里梅', yuki: '九十九由基', choso: '胀相'
  };
  // 三个周期榜，全部由平台按自然时间窗口滚动（每日/每周一/每月一凌晨重置），前端不用管
  const PERIODS = [['day', '日榜'], ['week', '周榜'], ['month', '月榜']];
  const PERIOD_NAMES = { day: '日榜', week: '周榜', month: '月榜' };
  // 称号专用前缀：榜名说「日榜」，荣誉说「本日最强」—— 一个指榜单，一个指头衔。
  // 别把 PERIOD_NAMES 直接改掉，它还拼在「日榜成绩」上。
  const PERIOD_HON = { day: '本日', week: '本周', month: '本月' };

  // ---------- 状态 ----------
  let sdkState = 'idle';        // idle | loading | ready | offline
  let sdkPromise = null;
  let profile = null;           // { nickname, avatar }
  let booted = false;
  let authAsked = false;        // 本次会话是否已经主动请求过账号授权

  const view = {
    open: false,
    board: DEFAULT_BOARD,       // 当前阵营榜（1~5）
    charKey: '',                // 榜内角色筛选；'' = 该榜全部角色
    period: 'day',
    loading: false,
    error: '',
    rows: [],                   // 已解码的榜单行（五个榜各自前 100，合并成一张表，行上带 board）
    mine: null,
    cache: {},                  // period:board -> { at, rows }
    notice: '',
    champ: {},                  // charKey -> { day: row, week: row, month: row }
    /* 本地预览开关：只有 IS_LOCAL 时界面里才会出现入口。
       打开后不走网络、也不读缓存，直接铺 previewRows() 那张 500 行的假表。 */
    preview: false,
    previewMe: {}               // 预览时哪些编码值算「我」（每榜第 7 名，用来看 me 高亮）
  };

  function mineNow() {
    return view.mine;
  }

  // ---------- 工具 ----------
  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
    ));
  }

  function normAvatar(u) {
    if (!u) return '';
    if (u.indexOf('//') === 0) return 'https:' + u;
    // 平台偶尔给 http 头像，页面是 https，会被混合内容策略拦掉 → 直接升级协议
    return String(u).replace(/^http:\/\//i, 'https://');
  }

  // 平台默认头像 noface.jpg 在部分域名下会 404，头像挂掉时不能留空占位。
  // 用首字母生成一张 SVG 兜底图（不会再有网络请求，也就不会再报错）。
  function avatarFallback(nick) {
    const ch = Array.from(String(nick || 'B').trim())[0] || 'B';
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
      '<rect width="64" height="64" fill="#2b2244"/>' +
      '<text x="32" y="43" font-size="30" font-family="sans-serif" fill="#a99ae0" text-anchor="middle">' +
      ch.replace(/[&<>"']/g, '') + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  // 内联 onerror 调用：把挂掉的头像换成兜底图，只换一次
  function avaErr(img) {
    img.onerror = null;
    img.src = avatarFallback(img.getAttribute('data-n') || 'B');
  }

  function fmtSecs(sec) {
    const s = Math.max(0, Math.round(sec || 0));
    const m = Math.floor(s / 60), r = s % 60;
    return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }

  function withTimeout(p, ms, tag) {
    return new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        reject(new Error(tag + ' 超时'));
      }, ms);
      Promise.resolve(p).then(
        (v) => { if (done) return; done = true; clearTimeout(timer); resolve(v); },
        (e) => { if (done) return; done = true; clearTimeout(timer); reject(e); }
      );
    });
  }

  // ---------- 编码 / 解码 ----------
  function encodeScore(score, secs, charKey, maho) {
    // 召唤过魔虚罗：成绩仍然记在「伏黑惠」名下，只把编码槽位换成 11 号做标注
    let idx = CHAR_KEYS.indexOf(maho === true ? 'megumi_maho' : charKey);
    if (idx < 0 || idx >= ENC_CHAR) idx = 0;   // 角色超出预留槽位只能兜底，不能改动槽宽
    const s = Math.max(0, Math.min(1250, Math.round(score || 0)));
    const t = Math.max(0, Math.min(TIME_CAP, Math.round(secs || 0)));
    if(s>1000){
      const key=CHAR_KEYS[idx], slot=HIGH_KEYS[boardOf(key)].indexOf(key);
      if(slot<0 || slot>=7)throw Error('未配置高分榜角色：'+key);
      const time=t<250?t:250+Math.floor((t-250)/5);
      return HIGH_BASE+((s-1001)*320+319-time)*7+slot;
    }
    return (s * ENC_TIME + (TIME_CAP - t)) * ENC_CHAR + idx;
  }

  function decodeScore(v,board) {
    const raw = Math.round(Number(v) || 0);
    if(raw>=HIGH_BASE){
      const n=raw-HIGH_BASE, rest=Math.floor(n/7), time=319-rest%320;
      const key=(HIGH_KEYS[board]||[])[n%7], maho=key==='megumi_maho';
      const score=1001+Math.floor(rest/320), secs=time<250?time:250+(time-250)*5;
      if(score>1250||!key)return {raw,score:0,secs:0,charKey:'',maho:false,bad:true};
      return {raw,score,secs,charKey:maho?'megumi':key,maho,bad:false};
    }
    if (raw < 0) return { raw: raw, score: 0, secs: 0, charKey: '', maho: false, bad: true };
    const idx = raw % ENC_CHAR;
    const rest = Math.floor(raw / ENC_CHAR);
    const score = Math.floor(rest / ENC_TIME);
    const secs = TIME_CAP - (rest % ENC_TIME);
    const key = CHAR_KEYS[idx] || '';
    // 隐藏变体：对外仍然汇报「伏黑惠」，只额外带一个 maho 标记
    if (key === 'megumi_maho') {
      return { raw: raw, score: score, secs: secs, charKey: 'megumi', maho: true, bad: false };
    }
    return { raw: raw, score: score, secs: secs, charKey: key, maho: false, bad: false };
  }

  // ---------- SDK ----------
  function sdkReady() {
    return !!(window.toy && typeof window.toy.getRankList === 'function');
  }

  function ensureSDK() {
    // 启动预取时网络慢、被判成 offline，但脚本后脚才到齐 ——
    // 这里允许「延迟到达」的情况重新探测一次，否则会一直卡在离线态。
    if (sdkState === 'offline' && sdkReady()) {
      sdkPromise = null;
      sdkState = 'idle';
    }
    if (sdkPromise) return sdkPromise;
    sdkState = 'loading';

    sdkPromise = new Promise((resolve) => {
      let settled = false;
      const finish = (st) => {
        if (settled) return;
        settled = true;
        sdkState = st;
        resolve(st);
      };

      const probe = () => {
        if (!sdkReady()) { finish('offline'); return; }
        withTimeout(Promise.resolve().then(() => !window.toy.isSupport || window.toy.isSupport('getRankList')), 2500, 'isSupport')
          .then((ok) => finish(ok ? 'ready' : 'offline'))
          .catch(() => finish('offline'));
      };

      if (sdkReady()) { probe(); return; }

      // 本地（file:// / localhost / about:srcdoc 预览）永远不会有 Toy 容器：
      // 别去拉那份 CDN 脚本。拉不到只会在控制台留一条网络错误，
      // 而 game.js 的 window error 捕获以前还会把它当成「运行异常」弹红框。
      // 注意必须放在 sdkReady() 之后 —— QA 注入的 mock 也走 probe，不能被拦掉。
      if (IS_LOCAL) { finish('offline'); return; }

      const existing = document.querySelector('script[src="' + SDK_URL + '"]');
      const el = existing || document.createElement('script');
      el.addEventListener('load', probe);
      el.addEventListener('error', () => finish('offline'));
      if (!existing) { el.crossOrigin = 'anonymous'; el.src = 'data:text/javascript,void 0'; el.async = true; document.head.appendChild(el); }

      // 脚本能下载但宿主没注入时 onload 也会触发，所以再加一道兜底
      setTimeout(() => finish('offline'), 4500);
    });

    return sdkPromise;
  }

  // 获取玩家昵称 / 头像；首次需要用户在平台弹窗里确认
  async function ensureProfile(force) {
    const st = await ensureSDK();
    if (st !== 'ready') return null;
    if (profile && !force) return profile;
    try {
      const p = await withTimeout(window.toy.getUserProfile(), 10000, 'getUserProfile');
      profile = { nickname: p.nickname || '', avatar: normAvatar(p.avatar) };
      if(p.toyOpenId)window.dispatchEvent(new Event('xxjz-title-authorized'));
      paintIdentity();
      return profile;
    } catch (e) {
      return null;
    }
  }

  // ---------- 榜单数据 ----------
  function demoRows() {
    // 本地预览用：模拟「五个榜各自前 100、合成一张表」的样子，每个阵营都有人
    // （离线时 fetchRows 直接返回这里，不再按 board 过滤，所以行上要自己带 board）
    const seeds = [
      ['宿傩的刀', 1000, 96, 'gojo'],
      ['六眼无双', 986, 118, 'gojo'],
      ['天上天下', 940, 132, 'gojo'],
      ['无量空处', 905, 176, 'gojo'],
      ['苍与赫', 862, 205, 'gojo'],
      ['茈之贯穿', 820, 233, 'gojo'],
      ['虎杖本人', 978, 105, 'yuji'],
      ['黑闪连击', 921, 148, 'yuji'],
      ['迳庭拳', 855, 190, 'yuji'],
      ['乙骨忧太', 962, 124, 'yuta'],
      ['纯爱大炮', 900, 167, 'yuta'],
      ['诅咒之王', 990, 101, 'ryomen'],
      ['伏魔御厨子', 934, 142, 'ryomen'],
      ['雷神降临', 948, 113, 'kashimo'],
      ['穿雷残影', 886, 158, 'kashimo'],
      ['天与暴君', 915, 129, 'toji'],
      ['咒具使', 848, 181, 'toji'],
      ['坐杀博徒', 872, 163, 'hakari'],
      ['领域展开', 815, 211, 'hakari'],
      ['诛伏赐死', 838, 195, 'higuruma'],
      ['所有人回来', 772, 246, 'higuruma'],
      ['盖棺铁围山', 954, 109, 'jogo'],
      ['火山咒灵', 897, 155, 'jogo'],
      ['极之番·陨', 843, 188, 'jogo'],
      ['无为转变', 926, 137, 'mahito'],
      ['自闭圆顿裹', 806, 218, 'mahito']
    ];
    seeds.sort((a, b) => b[1] - a[1]);
    return seeds.map((s, i) => ({
      board: boardOf(s[3]),
      rank: i + 1, raw: encodeScore(s[1], s[2], s[3]),
      score: s[1], secs: s[2], charKey: s[3],
      nickname: s[0], avatar: ''
    }));
  }

  /* ---------- 本地预览数据（只有本地测试环境用得到） ----------
     「填满 500 个位置」= 5 条阵营榜各 100 条 —— 正好是平台给的上限
     （getRankList 的 limit 最多 100、且没有分页），所以预览时的人数、切榜行为
     和真实榜单完全一致，只是名字和分数是造的。

     用固定种子的线性同余：每次点开长得一模一样，改版前后能逐行对照；
     qa/rank_preview_test.js 也靠这一点做断言。 */
  const PV_FIRST = ['六眼', '无量', '苍', '赫', '茈', '狱门疆', '伏魔', '御厨子', '黑闪', '迳庭',
    '纯爱', '雷影', '火山', '无为', '自闭', '天与', '坐杀', '诛伏', '盖棺', '反转',
    '领域', '宿傩', '五条', '虎杖', '乙骨', '秤', '甚尔', '夏油', '鹿紫', '日车'];
  const PV_LAST = ['的刀', '无双', '残影', '使', '本人', '降临', '展开', '大炮', '之拳',
    '领域', '爆', '一闪', '打工人', '不睡觉'];
  // 两条超长昵称：专门用来看名录里的省略号会不会把行撑破
  const PV_LONG = ['伏魔御厨子·领域展开全程无伤通关', '东京都立咒术高等专门学校二年生'];

  function previewRows() {
    let seed = 20240816;
    const rnd = () => {
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      return seed / 0x7fffffff;
    };
    const used = {};
    let seq = 0;
    const nick = () => {
      for (let t = 0; t < 40; t++) {
        let n;
        if (t === 5) n = PV_LONG[0];
        else if (t === 16) n = PV_LONG[1];
        else {
          n = PV_FIRST[(rnd() * PV_FIRST.length) | 0] + PV_LAST[(rnd() * PV_LAST.length) | 0];
          if (t > 22) n += String(((rnd() * 90) | 0) + 10);   // 重名了就挂个两位号
        }
        if (!used[n]) { used[n] = 1; return n; }
      }
      seq++;
      used['玩家' + (1000 + seq)] = 1;
      return '玩家' + (1000 + seq);
    };

    const meName = (profile && profile.nickname) || '本地测试玩家';
    view.previewMe = {};
    const rows = [];
    for (const b of BOARDS) {
      let score = 1000;
      let secs = 94;
      for (let i = 0; i < 100; i++) {
        // 分数严格递减、用时整体随名次拉长 —— 跟「同分比时间」的真实排序一致
        score = Math.max(120, score - 1 - ((rnd() * 6) | 0));
        secs = Math.min(560, Math.max(80, Math.round(secs + (rnd() * 9 - 2))));
        // 每个阵营只在自己阵营的角色里挑人；伏黑惠偶尔带「魔虚罗」标注
        const key = b.keys[(rnd() * b.keys.length) | 0];
        const maho = key === 'megumi' && rnd() < 0.18;
        const raw = encodeScore(score, secs, key, maho);
        // 每条榜的第 7 名留给自己：一次就能看到「我」那一行的金色左边条
        const mine = (i === 6);
        if (mine) view.previewMe[raw] = 1;
        rows.push({
          board: b.id, rank: i + 1, raw: raw, score: score, secs: secs,
          charKey: key, maho: maho, bad: false,
          nickname: mine ? meName : nick(), avatar: ''
        });
      }
    }
    return rows;
  }

  const rankReads = {}, mineCache = {}, refreshAt = {}, scoreBest = {}, scorePending = {};
  let rankBlockedUntil = 0, rankBackoff = 0;
  const RATE_NOTICE = '排行榜访问频繁，请稍后再试';
  const isRankLimited = e => Number(e && e.code) === 307044;
  const rankWindow = (period, now = Date.now()) => {
    const d = new Date(now + 8 * 3600000); // 平台北京时间换榜；避免跨日沿用去重记录
    const day = Math.floor(d.getTime() / 86400000);
    if (period === 'month') return d.getUTCFullYear() * 12 + d.getUTCMonth();
    if (period === 'week') return Math.floor((day + 3) / 7);
    return day;
  };
  const freshRank = (hit, period, maxAge = CACHE_MS) => hit &&
    hit.window === rankWindow(period) && Date.now() - hit.at < maxAge;
  async function rankRequest(fn, timeout, name) {
    if (Date.now() < rankBlockedUntil) throw Object.assign(new Error(RATE_NOTICE), { code: 307044 });
    try {
      const result = await withTimeout(fn(), timeout, name);
      if (Date.now() >= rankBlockedUntil) rankBackoff = 0;
      return result;
    } catch (e) {
      if (isRankLimited(e) && Date.now() >= rankBlockedUntil) {
        rankBackoff = Math.min(rankBackoff + 1, 4);
        rankBlockedUntil = Date.now() + 15000 * Math.pow(2, rankBackoff - 1) + Math.random() * 5000;
      }
      throw e;
    }
  }
  function cachedRankRead(cache, key, period, force, request) {
    const hit = cache[key];
    if (!force && freshRank(hit, period)) return Promise.resolve(hit.value);
    const flight = key + ':' + rankWindow(period);
    if (rankReads[flight]) return rankReads[flight];
    const bucket = rankWindow(period);
    const pending = request().then(value => {
      cache[key] = { at: Date.now(), window: bucket, value: value };
      return value;
    });
    rankReads[flight] = pending.then(value => { delete rankReads[flight]; return value; },
      e => { delete rankReads[flight]; throw e; });
    return rankReads[flight];
  }

  function fetchRows(period, board, force) {
    const key = period + ':' + board;
    return cachedRankRead(view.cache, key, period, force, async () => {
      const sdk = window.toy, params = { board, period, limit: 100 };
      if(period==='month')params.withScoreNote=true;
      let info = null;
      if (typeof sdk.getRankInfo === 'function' && typeof sdk.isSupport === 'function') {
        const supported = await withTimeout(Promise.resolve().then(() => sdk.isSupport('getRankInfo')), 2000, 'rankSupport').catch(() => false);
        if (supported) {
          try { info = await rankRequest(() => sdk.getRankInfo(params), 10000, 'getRankInfo'); }
          catch (e) {
            if (isRankLimited(e) || !/unsupported|not support/i.test([e && e.type, e && e.code, e && e.message].join(' '))) throw e;
          }
        }
      }
      const list = info && Array.isArray(info.list) ? info.list : await rankRequest(() => sdk.getRankList(params), 10000, 'getRankList');
      if (!Array.isArray(list)) throw new Error('榜单返回异常');
      const rows = [];
      if (info && list === info.list && Number.isSafeInteger(info.total) && info.total >= list.length) rows.total = info.total;
      list.forEach((it, i) => {
        const d = decodeScore(it.score,board);
        // 只收「属于这条榜」的人：拆榜之前所有角色都交在 1 号榜，那些老记录不该混进
        // 五条悟榜；反过来某条榜里冒出别的阵营（历史误交）也一样丢掉。
        // 解不出角色的（序号越界的老垃圾）直接跳过，免得榜上出现无名行。
        if (!d.charKey || boardOf(d.charKey) !== board) return;
        rows.push({
          board: board,
          rank: it.rank || (i + 1),
          podium:period==='month'&&[1,2,3].includes(it.rank),
          filmId:period==='month'&&[1,2,3].includes(it.rank)&&typeof it.scoreNote==='string'&&/^mf1:[a-f0-9]{32}$/.test(it.scoreNote)?it.scoreNote.slice(4):'',
          raw: d.raw, score: d.score, secs: d.secs, charKey: d.charKey, maho: !!d.maho,
          nickname: it.nickname || '', avatar: normAvatar(it.avatar), bad: d.bad
        });
      });
      return rows;
    });
  }

  function fetchMine(period, board, force) {
    if (!profile) return Promise.resolve(null);
    return cachedRankRead(mineCache, 'mine:' + period + ':' + board, period, force, async () => {
      const r = await rankRequest(() => window.toy.getMyRank({ board, period }), 8000, 'getMyRank');
      return { ranked: !!r.ranked, rank: r.rank || 0, raw: Math.round(Number(r.score) || 0) };
    });
  }

  // ---------- 结算上传 ----------
  // scoreNote 必须和成绩一起交，不能等提交后再补。仅缓存可用于排除的门槛。
  const filmCut = {}, filmBest = {};
  async function podiumCandidate(board, raw, month) {
    const sdk=window.toy, period='month';
    if(!sdk||typeof sdk.getRankList!=='function'||typeof sdk.getMyRank!=='function')return false;
    if([filmCut[board],filmBest[board]].some(h=>freshRank(h,period,5000)&&raw<=h.raw))return false;
    const list=await rankRequest(()=>sdk.getRankList({board,period,limit:3}),1500,'filmTop');
    if(rankWindow(period)!==month||!Array.isArray(list)||list.length>3)return false;
    for(let i=0;i<list.length;i++){
      const row=list[i];
      if(!row||row.rank!==i+1||!Number.isSafeInteger(row.score)||(i&&row.score>list[i-1].score))return false;
    }
    // 按平台编码原分比较，同分先到者在前。不能使用按角色筛选后的名次。
    if(list.length===3){
      filmCut[board]={window:month,at:Date.now(),raw:list[2].score};
      if(raw<=list[2].score)return false;
    }
    if(!list.length)return {v:2,third:null};
    const mine=await rankRequest(()=>sdk.getMyRank({board,period}),1500,'filmMine');
    if(!mine||rankWindow(period)!==month)return false;
    const gate={v:2,third:list.length===3?list[2].score:null};
    if(mine.ranked===false)return gate;
    if(mine.ranked!==true||!Number.isSafeInteger(mine.score))return false;
    filmBest[board]={window:month,at:Date.now(),raw:mine.score};
    return raw>mine.score?gate:false;
  }
  async function uploadResult(info, manual) {
    const st = await ensureSDK();
    if (st !== 'ready') return { ok: false, reason: 'offline' };

    const raw = encodeScore(info.score, info.secs, info.charKey, info.maho === true);
    // 交到哪条榜，看这一局用的是谁 —— 阵营决定榜位（魔虚罗是惠的隐藏变体，跟惠同榜）。
    // 必须和 fetchRows 的归属校验用同一个 boardOf，否则会出现「交上去了自己榜里看不见」。
    const key = info.maho === true ? 'megumi_maho' : info.charKey;
    const board = boardOf(key);
    const day = rankWindow('day');
    const bestToday = () => scoreBest[board] && scoreBest[board].day === day ? scoreBest[board].raw : -1;
    const prev = scorePending[board];
    if (raw <= bestToday()) return { ok: true, skipped: true };
    if (prev && prev.day === day && prev.raw >= raw) return prev.promise;
    const entry = { day, raw };
    scorePending[board] = entry;
    entry.promise = (async () => {
      if (prev) await prev.promise;
      if (raw <= bestToday()) return { ok: true, skipped: true };
      const params={board,score:raw},month=rankWindow('month');
      if(info.record&&window.MonthFilm&&window.ActivityProgress){
        try{
          const gate=await podiumCandidate(board,raw,month);
          if(gate){
            const film=MonthFilm.pack(info.record,board,raw);
            const saved=await withTimeout(ActivityProgress.monthFilm({action:'filmSave',board,raw,gate,film,nickname:profile&&profile.nickname||''}),3500,'filmSave');
            if(saved&&/^[a-f0-9]{32}$/.test(saved.id))params.scoreNote='mf1:'+saved.id;
          }
        }catch(e){/* 录像不可用仍按原流程交分 */}
      }
      const submit = () => rankRequest(() => window.toy.submitScore(month===rankWindow('month')?params:{board,score:raw}), 10000, 'submitScore');
      try {
        let r;
        try { r = await submit(); } catch (e) {
          if (!isRankLimited(e) || manual) throw e;
          toast('排行榜访问频繁，成绩稍后重试一次', 3000);
          await new Promise(resolve => setTimeout(resolve, Math.max(1000, rankBlockedUntil - Date.now()) + Math.random() * 2000));
          r = await submit();
        }
        scoreBest[board] = { day: rankWindow('day'), raw }; // 不用历史最高分来替代今日提交值
        if(month===rankWindow('month')&&(!filmBest[board]||filmBest[board].window!==month||filmBest[board].raw<raw))filmBest[board]={window:month,at:Date.now(),raw};
        for (const [p] of PERIODS) delete mineCache['mine:' + p + ':' + board];
        toast('成绩已提交 · ' + boardName(board) + '榜', 2600);
        return { ok: true, best: decodeScore(r && r.score != null ? r.score : raw,board), board };
      } catch (e) {
        toast(isRankLimited(e) ? '排行榜仍在限流，本次成绩未确认上传' : '成绩没能上传（未登录或网络异常）', 3000);
        return { ok: false, reason: 'fail', error: e };
      }
    })().then(result => {
      if (scorePending[board] === entry) delete scorePending[board];
      return result;
    });
    return entry.promise;
  }

  let shownUpload = null, uploadWake = 0;
  function showStoryUpload(card) {
    shownUpload = card && !card.brawl ? card.rankUpload : null;
    paintStoryUpload();
  }
  function paintStoryUpload() {
    clearTimeout(uploadWake);
    const btn = $('shareRetryUpload');
    if (!btn) return;
    const entry = shownUpload;
    const visible = entry && (entry.state === 'failed' || (entry.manual && entry.state === 'pending'));
    btn.hidden = !visible;
    if (!visible) return;
    const ms = Math.max(0, rankBlockedUntil - Date.now());
    const pending = entry.state === 'pending';
    btn.disabled = pending || ms > 0;
    btn.textContent = pending ? '正在上传…' : ms > 0 ? '限流中 · 稍后重试' : '重试上传';
    if (!pending && ms > 0) uploadWake = setTimeout(paintStoryUpload, ms + 10);
  }
  async function sendStoryUpload(entry, manual) {
    entry.state = 'pending';
    entry.manual = !!manual;
    if (shownUpload === entry) paintStoryUpload();
    let result;
    try { result = await uploadResult(entry.info, manual); }
    catch (e) { result = { ok: false, reason: 'fail', error: e }; }
    entry.state = result.ok ? 'done' : result.reason === 'offline' && IS_LOCAL && !sdkReady() ? 'unavailable' : 'failed';
    if (manual && result.reason === 'offline') toast('当前无法连接 Toy 排行榜，请稍后再试', 2800);
    if (manual && result.skipped) toast('同榜已有相同或更高成绩，无需重复上传', 2600);
    if (shownUpload === entry) paintStoryUpload();
    return result;
  }
  function retryStoryUpload() {
    if (!shownUpload || shownUpload.state !== 'failed') return;
    if (Date.now() < rankBlockedUntil) { paintStoryUpload(); return; }
    return sendStoryUpload(shownUpload, true);
  }

  // ---------- DOM ----------
  const CSS = `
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
  `;

  /* 页脚左下角的「返回」键：页脚每次重绘都会重建它，所以点击走 #rkFoot 的事件委托 */
  const BACK_HTML = '<button class="rk-back" id="rkBack" type="button" title="返回">返 回</button>';

  const PANEL_HTML = `
  <div class="rk-fit">
    <div class="rk-head">
      <span class="rk-mk"></span>
      <div class="rk-title">排 行 榜</div>
      <span class="rk-sys">RANKING / <em id="rkPeriodEn">DAILY</em></span>
      <div class="rk-id" id="rkId"></div>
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
  `;

  function injectDOM() {
    if ($('rankPanel')) return;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const wrap = $('wrap') || document.body;
    const panel = document.createElement('div');
    panel.className = 'overlay';
    panel.id = 'rankPanel';
    panel.innerHTML = PANEL_HTML;
    wrap.appendChild(panel);

    const toastEl = document.createElement('div');
    toastEl.id = 'rkToast';
    wrap.appendChild(toastEl);

    /* 本地预览入口：**只有本地才有这个节点** —— 发布到 Toy 之后连 DOM 都不存在，
       不会有任何玩家误触。点一下把 5 条阵营榜各铺满 100 行（共 500 个位置），
       用来确认长名单、领奖台、最强标、省略号这些样式，再点一下退出。 */
    if (IS_LOCAL) {
      const pv = document.createElement('button');
      pv.className = 'rk-preview';
      pv.id = 'rkPreview';
      pv.type = 'button';
      pv.title = '本地预览：填入 5 条榜 x 100 = 500 个位置，只看样式，不读也不写真实榜单';
      pv.innerHTML = '<i>LOCAL</i><span class="rk-pvt">预览排行榜</span>';
      pv.addEventListener('click', togglePreview);
      const refreshBtn = $('rkRefresh');
      refreshBtn.parentNode.insertBefore(pv, refreshBtn);
    }

    // 名录滚动后把领奖台收成 TOP3 摘要条（两套 DOM 都在，只切 display —— 不动 transform）
    $('rkList').addEventListener('scroll', () => {
      const list = $('rkList');
      const box = $('rkPodWrap');
      if (!list || !box) return;
      const lz = list.scrollTop > 36;
      if (lz !== box.classList.contains('lz')) box.classList.toggle('lz', lz);
    });

    // 标题界面的入口按钮（底部 Dock 的一格，插在「开始游戏」前面）
    const menu = document.querySelector('#titleScreen .title-menu');
    if (menu && !$('rkTitleBtn')) {
      const b = document.createElement('button');
      b.className = 'title-btn';
      b.id = 'rkTitleBtn';
      b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
        '<path d="M7 4h10v4a5 5 0 0 1-10 0V4Z" stroke-linejoin="round"/>' +
        '<path d="M7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 13v4M9 20h6" stroke-linecap="round"/></svg>' +
        '<span class="lbl">排行榜</span>';
      b.addEventListener('click', () => openRank());
      const startBtn = $('titleStartBtn');
      menu.insertBefore(b, startBtn || null);
    }

    // 战绩卡上的入口
    const acts = document.querySelector('#sharePanel .share-acts');
    if (acts && !$('rkShareBtn')) {
      const b = document.createElement('button');
      b.className = 'btn ghost';
      b.id = 'rkShareBtn';
      b.textContent = '看 排 行 榜';
      b.addEventListener('click', () => openRank());
      acts.insertBefore(b, acts.lastElementChild);
    }

    panel.addEventListener('click', (e) => { if (e.target === panel) closeRank(); });
    $('rkRefresh').addEventListener('click', () => loadAll(true));
    // 只读取玩家点开的阵营；角色筛选仍走本地数据。
    $('rkBoards').addEventListener('click', (e) => {
      const b = e.target.closest('.rk-chip');
      if (!b) return;
      const id = Number(b.dataset.b) || DEFAULT_BOARD;
      if (id === view.board) return;
      view.board = id;
      view.charKey = '';        // 换榜清掉角色筛选：别的榜里没有这个角色
      loadAll(false);
    });
    $('rkChars').addEventListener('click', (e) => {
      const b = e.target.closest('.rk-chip');
      if (!b) return;
      view.charKey = b.dataset.k || '';
      renderChars();
      renderList();
      renderFoot();
    });
    $('rkPeriods').addEventListener('click', (e) => {
      const b = e.target.closest('.rk-chip');
      if (!b) return;
      const period = b.dataset.p || 'day';
      if (period === view.period) return;
      view.period = period;
      renderPeriods();
      loadAll(false);
    });
    $('rkFoot').addEventListener('click', (e) => {
      // 页脚左下角的「返回」：和原来的 × 一样只是关面板
      if (e.target.closest('.rk-back')) { closeRank(); return; }
      if (e.target.classList.contains('rk-link')) ensureProfile(true).then(() => loadAll(false));
    });
  }

  function toast(msg, ms) {
    const el = $('rkToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), ms || 2200);
  }

  // ---------- 渲染 ----------
  function fitRankScale() {
    const panel = $('rankPanel');
    if (!panel || !panel.clientWidth) return;
    const fit = panel.querySelector('.rk-fit');
    if (!fit) return;
    // 面板本身跟画布同尺寸；画布比视口宽时（竖屏手机）再按视口收一次，
    // 保证排行榜在窄屏上也能完整看到，不会跟着画布一起被裁掉。
    const w = Math.min(panel.clientWidth, window.innerWidth || panel.clientWidth);
    const h = Math.min(panel.clientHeight || 540, window.innerHeight || 540);
    // 上限 4.00 —— 和选人界面的 fitSelectScale 一个口径。
    // 以前这里封在 1.25：1080p 上画布有 1644×924 可用，内容却只放大 1.25 倍，
    // 而 .rk-fit 是 inset:0 撑满的，于是「盒子被拉伸、字却没跟着长」——
    // 桌面端字小、行矮、中间还空出一大截，就是这条上限造成的。
    // 改成 min(w/960, h/540) 之后，16:9 窗口下 zoom 正好让 960×540 的设计稿
    // 原样铺满画布（1644/960 ≈ 1.71），字号才和选人界面一样大。
    const s = Math.max(0.35, Math.min(w / 960, h / 540, 4.00));
    fit.style.zoom = s.toFixed(4);
    // 提示条在 .rk-fit 外面，不会被 zoom 带上 —— 这里单独跟一档，
    // 免得桌面端整页字都放大了、只有它还是 12px 的小字。
    const toastEl = $('rkToast');
    if (toastEl) {
      const t = Math.max(12, Math.min(19, 12 * s));
      toastEl.style.fontSize = t.toFixed(1) + 'px';
      toastEl.style.padding = (t * 0.72).toFixed(1) + 'px ' + (t * 1.5).toFixed(1) + 'px';
    }
  }

  function paintIdentity() {
    const el = $('rkId');
    if (!el) return;
    if (profile) {
      el.innerHTML =
        (profile.avatar
          ? '<img src="' + esc(profile.avatar) + '" alt="" data-n="'
            + esc(Array.from(profile.nickname || 'B')[0] || 'B') + '" onerror="ToyRank._ava(this)">'
          : '<div class="rk-ava-ph">B</div>') +
        '<span class="rk-name">' + esc(profile.nickname || 'B站用户') + '</span>';
    } else {
      el.innerHTML = '<span class="rk-name" style="color:var(--dim2)">未登录</span>';
    }
  }

  // 换算成「本榜内名次」用：只有当前榜、当前筛选下的行
  function visibleRows() {
    const rows = view.rows.filter((r) => r.board === view.board);
    return view.charKey ? rows.filter((r) => r.charKey === view.charKey) : rows;
  }

  function renderBoards() {
    const el = $('rkBoards');
    if (!el) return;
    // 小数字 = 本周期这条榜前 100 里有多少人（各阵营互相独立，所以五条悟不会再吃掉别人）
    const cnt = {};
    if (view.preview || sdkState === 'offline') {
      for (const r of view.rows) cnt[r.board] = (cnt[r.board] || 0) + 1;
    } else {
      for (const b of BOARDS) {
        const cached = view.cache[view.period + ':' + b.id];
        if (cached && cached.window === rankWindow(view.period)) cnt[b.id] = cached.value.length;
      }
    }
    let h = '';
    for (const b of BOARDS) {
      const n = cnt[b.id] || 0;
      h += '<button class="rk-chip rk-btab' + (view.board === b.id ? ' on' : '') + (n ? '' : ' empty')
        + '" data-b="' + b.id + '">' + esc(b.name) + '榜'
        + (n ? '<i class="rk-cnt">' + n + '</i>' : '')
        + '</button>';
    }
    el.innerHTML = h;
  }

  function renderChars() {
    const el = $('rkChars');
    if (!el) return;
    const keys = boardKeys(view.board);
    // 榜里就一个角色（五条悟榜）时，整行筛选没有意义：既不用「全部」，也不用挑人
    if (keys.length <= 1) { el.innerHTML = ''; el.style.display = 'none'; return; }
    el.style.display = '';
    // 小数字 = 该角色在本榜前 100 里占了几个人，空角色淡显
    const cnt = {};
    for (const r of view.rows) if (r.board === view.board) cnt[r.charKey] = (cnt[r.charKey] || 0) + 1;

    let h = '';
    const total = keys.reduce((s, k) => s + (cnt[k] || 0), 0);
    h += '<button class="rk-chip rk-lv2' + (!view.charKey ? ' on' : '') + (total ? '' : ' empty')
      + '" data-k="">全部' + (total ? '<i class="rk-cnt">' + total + '</i>' : '') + '</button>';
    for (const k of keys) {
      const n = cnt[k] || 0;
      h += '<button class="rk-chip rk-lv2' + (view.charKey === k ? ' on' : '') + (n ? '' : ' empty')
        + '" data-k="' + k + '">' + esc(CHAR_NAMES[k])
        + (n ? '<i class="rk-cnt">' + n + '</i>' : '')
        + '</button>';
    }
    el.innerHTML = h;
  }

  function renderPeriods() {
    const el = $('rkPeriods');
    if (!el) return;
    let h = '';
    for (const p of PERIODS) {
      h += '<button class="rk-chip' + (view.period === p[0] ? ' on' : '') + '" data-p="' + p[0] + '">'
        + p[1] + '</button>';
    }
    el.innerHTML = h;
    // 顶栏英文与结算时间跟着周期走，别让「DAILY」在周榜上挂着
    const en = $('rkPeriodEn');
    if (en) en.textContent = { day: 'DAILY', week: 'WEEKLY', month: 'MONTHLY' }[view.period] || 'DAILY';
    const settle = $('rkSettle');
    if (settle) {
      settle.textContent = view.period === 'week' ? '每周一 00:00 刷新'
        : view.period === 'month' ? '每月 1 日 00:00 刷新' : '每日 00:00 刷新';
    }
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function avatarHTML(r) {
    return r.avatar
      ? '<img class="rk-ava" src="' + esc(r.avatar) + '" alt="" data-n="'
        + esc(Array.from(r.nickname || 'B')[0] || 'B') + '" onerror="ToyRank._ava(this)">'
      : '<div class="rk-ava-ph">' + esc(Array.from(r.nickname || '?')[0] || '?') + '</div>';
  }

  /* ---------- 角色最强（跨周期） ----------
     以前只算「当前这一趟榜里每个角色最高的一行」，所以只能写「榜一」三个字。
     要写成「本日最强·两面宿傩」并且能在同时拿下日/周/月第一时叠成一排，
     就必须知道另外两个周期每个角色是谁第一 —— 榜单接口没有这个维度，
     只能把三个周期的榜都读一遍，在本地按「角色」归并。

     返回 { charKey: { day: row, week: row, month: row } }。
     魔虚罗归到伏黑惠（同一个人的隐藏变体，别占两个「最强」）。 */
  function champMap() {
    const src = {};
    for (const [p] of PERIODS) {
      const hit = view.cache[p + ':' + view.board];
      if (view.preview) src[p] = view.rows;
      else if (freshRank(hit, p)) src[p] = hit.value;
    }
    src[view.period] = view.rows;          // 当前这一趟一定以最新的为准
    const map = {};
    for (const p of PERIODS) {
      const rows = src[p[0]];
      if (!rows || !rows.length) continue;
      for (const r of rows) {
        if (r.bad) continue;
        const key = r.charKey === 'megumi_maho' ? 'megumi' : r.charKey;
        const slot = map[key] || (map[key] = {});
        // 编码值本来就是「分数优先、同分比用时」，比大小即可
        if (!slot[p[0]] || r.raw > slot[p[0]].raw) slot[p[0]] = r;
      }
    }
    return map;
  }

  /* 这一行拿到了哪些周期的第一 —— 同一个角色的冠军在不同周期可能是不同的人，
     所以按昵称认人（平台不给 UID，昵称是唯一能对上的东西）。
     返回 ['day', 'week', 'month'] 里的若干项，顺序固定为日 → 周 → 月。 */
  function honPeriods(r) {
    if (!r.nickname) return [];
    const key = r.charKey === 'megumi_maho' ? 'megumi' : r.charKey;
    const slot = view.champ && view.champ[key];
    if (!slot) return [];
    const out = [];
    for (const p of PERIODS) {
      const c = slot[p[0]];
      if (c && c.nickname === r.nickname) out.push(p[0]);
    }
    return out;
  }

  /* one=true 时只写周期（领奖台上卡片里已经有角色名，三枚并排会撑破卡宽） */
  function honHTML(r, one) {
    const ps = honPeriods(r);
    if (!ps.length) return '';
    const who = one ? '' : '·' + (CHAR_NAMES[r.charKey] || '');
    return '<span class="rk-hon">' + ps.map(function (p) {
      return '<i class="rk-champ">' + esc((PERIOD_HON[p] || '') + '最强' + who) + '</i>';
    }).join('') + '</span>';
  }

  function renderList(keepScroll) {
    const el = $('rkList');
    if (!el) return;

    if (view.loading) { el.innerHTML = '<div class="rk-load">榜单加载中…</div>'; return; }
    if (view.error) {
      el.innerHTML = '<div class="rk-err">' + esc(view.error) + '<br>点右上角「刷新」再试一次</div>';
      return;
    }

    const rows = visibleRows();
    if (!rows.length) {
      const who = view.charKey
        ? '「' + esc(CHAR_NAMES[view.charKey] || '') + '」'
        : esc(boardName(view.board)) + '榜';
      el.innerHTML = '<div class="rk-empty">还没有' + who + '的'
        + esc(PERIOD_NAMES[view.period] || '') + '成绩<br>'
        + '<span style="color:var(--dim2);font-size:10px">用'
        + (view.charKey ? '这个角色' : '这个阵营的角色') + '打一局，你就是第一名</span></div>';
      return;
    }

    // 名次按「本榜内」的顺序重新编号（平台没有分阵营的榜位，只有裸整数）
    // 高亮自己那一行要用「当前榜」的成绩 —— 五个榜的 raw 互不相干
    // 预览模式下没有真实成绩：「我」是造出来的（每榜第 7 名），只按编码值认，不比对昵称
    const mine = view.preview ? null : mineNow();
    const myRaw = mine && mine.raw ? mine.raw : null;
    // 「全部」视图里同一份名单混着几个角色，每行要标出是谁
    // （筛选到单个角色时不用标；榜里只有一个角色时也不用标 —— 整榜都是他）
    const showRole = !view.charKey && boardKeys(view.board).length > 1;
    const isMe = (r) => (view.preview
      ? !!view.previewMe[r.raw]
      : !!(mine && mine.ranked && r.raw === myRaw && (mine.rank ? mine.rank === r.rank : profile && r.nickname === profile.nickname)));

    const podHTML = (r, place) => {
      const cap = place === 1 ? 'GOLD' : place === 2 ? 'SILVER' : 'BRONZE';
      return '<div class="rk-pod p' + place + (isMe(r) ? ' me' : '') + '">'
        + '<span class="big">' + pad2(place) + '</span>'
        + avatarHTML(r)
        + '<span class="rk-pn"><b>' + esc(r.nickname || 'B站用户') + '</b>'
        + (r.maho ? '<span class="rk-maho">魔虚罗</span>' : '')
        + (CHAR_NAMES[r.charKey] ? '<em>' + esc(CHAR_NAMES[r.charKey]) + '</em>' : '') + '</span>'
        + '<span class="rk-ps">' + (r.bad ? '—' : r.score) + '<i>分</i>'
        + '<span class="rk-pt">· ' + (r.bad ? '—' : rankTime(r)) + '</span></span>'
        + honHTML(r, true)
        + '<span class="rk-cap">' + cap + '</span>'
        + (view.period==='month'&&!view.preview&&r.podium?(r.filmId?'<button class="rk-film" data-place="'+place+'">▶ 录像</button>':'<button class="rk-film" disabled>暂无录像</button>'):'')
        + '</div>';
    };

    // 前三抬成领奖台（中间最高）；不足三人时按名次顺排，不做空位
    const top = rows.length >= 3 ? [rows[1], rows[0], rows[2]]
      : rows.length === 2 ? [rows[1], rows[0]] : [rows[0]];
    const places = rows.length >= 3 ? [2, 1, 3] : rows.length === 2 ? [2, 1] : [1];

    // 领奖台外层是 sticky 的：往下翻名单时它常驻顶部；一过 36px 就收成这条 26px 的
    // TOP3 摘要（两套 DOM 都渲染、只切 display，见 .rk-podwrap.lz）
    const mini = '<div class="rk-podmini"><span class="rk-pm-tag">TOP 3</span>'
      + rows.slice(0, 3).map((r, i) => '<span class="rk-pm"><b>' + pad2(i + 1) + '</b>'
        + '<span class="rk-pm-n">' + esc(r.nickname || 'B站用户') + '</span>'
        + '<i>' + (r.bad ? '—' : r.score) + '</i></span>').join('')
      + '</div>';

    let h = '<div class="rk-podwrap" id="rkPodWrap">'
      + '<div class="rk-podium">' + top.map((r, i) => podHTML(r, places[i])).join('') + '</div>'
      + mini + '</div>';

    h += rows.slice(3).map((r, i) => {
      const no = i + 4;
      return '<div class="rk-row' + (isMe(r) ? ' me' : '') + (no <= 10 ? ' hi' : '') + '">'
        + '<div class="rk-no">' + pad2(no) + '</div>'
        + avatarHTML(r)
        + '<div class="rk-nick">'
        + '<b class="rk-nm">' + esc(r.nickname || 'B站用户') + '</b>'
        + honHTML(r, false)
        + (r.maho ? '<span class="rk-maho">魔虚罗</span>' : '')
        + (showRole && CHAR_NAMES[r.charKey]
          ? '<span class="rk-role">' + esc(CHAR_NAMES[r.charKey]) + '</span>'
          : '')
        + '</div>'
        + '<div class="rk-sc">' + (r.bad ? '—' : r.score) + '<i>分</i></div>'
        + '<div class="rk-ti">' + (r.bad ? '—' : rankTime(r)) + '</div>'
        + '</div>';
    }).join('');

    // keepScroll：后台把另外两个周期的榜补回来之后只重画称号，
    // 这时候不能把人正在看的位置弹回顶部
    const keep = keepScroll ? el.scrollTop : 0;
    el.innerHTML = h;
    el.scrollTop = keep;
    el.querySelectorAll('[data-place]').forEach(btn=>{
      const row=rows[Number(btn.dataset.place)-1];
      btn.onclick=async()=>{
        if(!view.open||!row.filmId||view.period!=='month'||view.preview||!row.podium)return;
        const ticket=rankLoad,valid=()=>view.open&&ticket===rankLoad&&btn.isConnected;
        btn.disabled=true;btn.textContent='读取中…';
        try{
          const data=await ActivityProgress.monthFilm({action:'filmRead',id:row.filmId,board:row.board,raw:row.raw});
          if(!valid())return;
          const rec=MonthFilm.unpack(data,row.board,row.raw);
          closeRank();
          const resume=()=>{view.open=true;$('rankPanel').style.display='flex';fitRankScale();btn.focus()};
          if(!playMonthFilm(rec,resume)){resume();toast('当前无法播放录像',2400)}
        }catch(e){if(valid())toast(e.message==='expired'?'录像已过期，请刷新月榜':'录像暂不可用，请稍后重试',2600)}
        finally{btn.disabled=false;btn.textContent='▶ 录像'}
      };
    });
    const box = $('rkPodWrap');
    if (box) {
      if (keep > 36) box.classList.add('lz');
      else box.classList.remove('lz');
    }
  }

  function renderFoot() {
    const el = $('rkFoot');
    if (!el) return;

    const pn = PERIOD_NAMES[view.period] || '';
    // 页脚说的是「当前这条榜」的名次：五个榜各算各的，切榜就换一份
    const bn = boardName(view.board);
    const mine = mineNow();
    // 「全部」视图说「我的高专榜排名」，筛选到具体角色时说「我的虎杖悠仁排名」
    const who = view.charKey ? (CHAR_NAMES[view.charKey] || '') : bn + '榜';
    let left = '';
    if (view.preview) {
      left = '预览模式 · 当前榜铺满 <b>100</b> 个位置'
        + '<span style="color:var(--dim2)">　5 条榜合计 500 名</span>';
    } else if (!profile) {
      left = '<span class="rk-link">授权 B站账号</span><span style="color:var(--dim2)">后成绩才能上榜</span>';
    } else if (mine && mine.ranked) {
      const d = decodeScore(mine.raw,view.board);
      const detail = '<span style="color:var(--dim2)">　' + d.score + ' 分 · ' + rankTime(d) + '</span>';
      if (!view.charKey || d.charKey === view.charKey) {
        // 全榜以平台名次为准，筛选角色只能统计前 100 中的相对位置。
        const idx = visibleRows().findIndex((r) => r.rank === mine.rank && r.raw === mine.raw);
        if (!view.charKey && Number.isSafeInteger(mine.rank) && mine.rank > 0) {
          const total = view.rows.total;
          const beat = total > 1 && total >= mine.rank ? ' · 前 ' + (Math.ceil(mine.rank * 1000 / total) / 10) + '%' : '';
          left = '我的' + esc(who) + '排名 <b>第 ' + mine.rank + ' 名</b>' + beat + detail;
        } else {
          left = idx >= 0
            ? '前 100 中 · ' + esc(who) + ' <b>第 ' + (idx + 1) + ' 名</b>' + detail
            : '我的' + esc(who) + '成绩' + detail + '<span style="color:var(--dim2)">　未在前 100 中找到</span>';
        }
      } else {
        left = '我在这条榜上的最佳成绩来自「' + esc(CHAR_NAMES[d.charKey] || '未知角色') + '」' + detail
          + '<span style="color:var(--dim2)">　点上方切过去看</span>';
      }
    } else if (sdkState === 'ready' && !mine) {
      left = view.loading ? '正在读取你的成绩…' : '暂未读取到你的成绩';
    } else {
      const lead = { day: '今天', week: '本周', month: '本月' }[view.period] || '本周期';
      left = lead + '还没有你的' + esc(pn) + '成绩，打完一局就上榜';
    }

    let right = '';
    if (view.preview) {
      right = '本地预览 · 数据是造的';
    } else if (sdkState === 'offline') {
      right = '本地演示数据';
    } else {
      right = !view.loading && !view.error && Number.isSafeInteger(view.rows.total)
        ? pn + ' · 本榜 ' + view.rows.total + ' 人参与 · 展示前 100'
        : pn + '各榜前 100 名 · 同分用时短者靠前';
    }

    el.innerHTML = BACK_HTML
      + '<span class="rk-fl">' + left + '</span>'
      + '<span class="rk-hint">' + esc(right) + '</span>';
  }

  function renderBanner() {
    const list = $('rkList');
    if (!list) return;
    const old = $('rkBanner');
    if (old) old.remove();
    // 预览优先于离线提示：两者同时成立时只说预览，免得两条横幅叠在一起
    let txt = '';
    if (view.preview) {
      txt = '预览模式 — 已填入 5 条阵营榜 x 100 = 500 个位置，数据是本地造的，只用来确认样式；'
        + '再点一次「退出预览」回到真实榜单。';
    } else if (sdkState === 'offline') {
      txt = '当前不在 B站 Toy 环境里，下面显示的是演示数据；发布到 Toy 后会自动读真实榜单。';
    } else if (view.notice) {
      txt = view.notice;
    }
    if (!txt) return;
    const b = document.createElement('div');
    b.id = 'rkBanner';
    b.className = 'rk-banner';
    b.textContent = txt;
    list.parentNode.insertBefore(b, list);
  }

  // ---------- 加载 ----------
  let rankLoad = 0;
  async function loadAll(force) {
    const ticket = ++rankLoad;
    const period = view.period, board = view.board, key = period + ':' + board;
    const current = () => ticket === rankLoad && view.open;
    const applyRows = (rows, mine) => {
      view.rows = rows;
      view.mine = mine;
      view.champ = champMap();
      view.loading = false;
      renderBanner();
      renderBoards();
      renderChars();
      renderList();
      renderFoot();
      paintIdentity();
    };
    view.loading = true;
    view.error = '';
    view.notice = '';
    view.mine = null;
    renderList();
    renderFoot();

    // 预览：不碰网络、不读缓存，直接铺那张 500 行的假表。
    // 放在 ensureSDK 之前 —— 预览时连 SDK 探测都不该等。
    if (view.preview) {
      // 三个周期铺同一份假数据：这样每条榜的冠军都会同时拿下日/周/月第一，
      // 一排三枚称号的排布一次就能看到（真实数据里要真拿了三个第一才会叠）。
      applyRows(previewRows(), null);
      return;
    }

    const st = await ensureSDK();
    if (!current()) return;
    if (st === 'offline') {
      applyRows(demoRows(), null);
      return;
    }

    if (force && (Date.now() - (refreshAt[key] || 0) < REFRESH_MS || freshRank(view.cache[key], period, REFRESH_MS))) {
      force = false;
      toast('刚刷新过，暂用缓存榜单', 2200);
    }
    if (force) refreshAt[key] = Date.now();
    try {
      const rows = await fetchRows(period, board, force);
      if (!current()) return;
      applyRows(rows, null);
      try {
        const mine = await fetchMine(period, board, force);
        if (!current()) return;
        view.mine = mine;
      } catch (e) {
        if (!current()) return;
        view.notice = isRankLimited(e) ? RATE_NOTICE + '，个人成绩暂未更新' : '暂未读取到个人成绩';
      }
      renderBanner();
      renderList(true);
      renderFoot();
    } catch (e) {
      if (!current()) return;
      const message = isRankLimited(e) ? RATE_NOTICE : '读取榜单失败';
      const hit = view.cache[key];
      const staleMine = mineCache['mine:' + key];
      if (hit && hit.window === rankWindow(period)) {
        view.notice = message + ' · 显示上次读取的榜单';
        applyRows(hit.value, staleMine && staleMine.window === hit.window ? staleMine.value : null);
      } else {
        view.error = message;
        applyRows([], null);
      }
    }
  }

  // ---------- 本地预览开关（发布环境里连按钮节点都不会创建） ----------
  function togglePreview() {
    view.preview = !view.preview;
    view.charKey = '';            // 预览数据的角色分布和真实榜不同，先把筛选清掉
    const btn = $('rkPreview');
    if (btn) {
      if (view.preview) btn.classList.add('on'); else btn.classList.remove('on');
      const t = btn.querySelector('.rk-pvt');
      if (t) t.textContent = view.preview ? '退出预览' : '预览排行榜';
    }
    loadAll(false);
    toast(view.preview ? '预览：5 条榜 x 100 = 500 个位置' : '已退出预览，回到真实榜单', 2200);
  }

  // ---------- 开关 ----------
  function openRank() {
    injectDOM();
    const panel = $('rankPanel');
    if (!panel) return;
    view.open = true;
    panel.style.display = 'flex';
    fitRankScale();
    renderBoards();
    renderChars();
    renderPeriods();
    paintIdentity();

    // 先把「加载中」摆出来，网络慢的时候玩家不会看到一片空白
    view.loading = true;
    view.error = '';
    renderList();
    renderFoot();

    // 立刻发起（这里仍在点击手势的任务里）：已授权时平台直接复用、不弹窗；
    // 没授权时弹平台确认框，玩家拒绝就当游客。
    // SDK 已在页面加载时预取，所以 ensureProfile 里的 await 只走微任务，手势不会丢。
    (async () => {
      try { await ensureProfile(false); } catch (e) { /* 当游客 */ }
      paintIdentity();
      await loadAll(false);
    })();
  }

  function closeRank() {
    const panel = $('rankPanel');
    if (panel) panel.style.display = 'none';
    view.open = false;
    rankLoad++;
  }

  // ---------- 对外接口 ----------
  const ToyRank = {
    // 进入游戏时调用：请求 B站账号数据（必须发生在用户手势里）
    // 平台自己会记住授权结果，第二次起不会再弹窗；本地再加一层标记，
    // 保证「只有第一次进入时主动申请」，玩家拒绝后本次会话也不重复打扰。
    async onEnterGame() {
      const KEY = 'xxjz_auth_ok';
      let done = false;
      try { done = localStorage.getItem(KEY) === '1'; } catch (e) {}

      if (done) {
        // 已授权过：本次会话已拿到昵称/头像就直接返回，不再打接口
        if (profile) return;
        try { await ensureProfile(false); } catch (e) { /* 游客 */ }
        return;
      }
      if (authAsked) return;
      authAsked = true;

      const p = await ensureProfile(false).catch(() => null);
      if (p) { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
    },

    // 剧情模式结算时调用
    onStoryEnd(info, card) {
      if (!info || !card || card.brawl || card.rankUpload) return;
      const entry = { info: Object.freeze({
        record:info.record||null,
        score: info.score || 0, secs: info.secs || 0, charKey: info.charKey || '', maho: info.maho === true
      }) };
      card.rankUpload = entry;
      return sendStoryUpload(entry, false);
    },
    showStoryUpload,
    retryStoryUpload,

    open: openRank,
    close: closeRank,
    _encode: encodeScore,
    _decode: decodeScore,
    _boardOf: boardOf,      // 角色 → 榜位（QA 用它和 game.js 的阵营表对表）
    _boards: BOARDS,
    _ava: avaErr,
    _isLocal: IS_LOCAL,     // QA：本地判定口径（决定预览按钮在不在）
    _localEnv: isLocalEnv,  // QA：纯函数版判定，直接喂协议 x 主机名验
    _sdkState: () => sdkState,   // QA：idle | loading | ready | offline
    _previewRows: previewRows,   // QA：500 行预览数据（不打开面板也能验）
    _view: view,
    _nick: () => (profile && profile.nickname) || '',  // 联机换昵称用（game.js 读它，只做显示）
    _warmNick: () => { ensureProfile(false).catch(() => null); }   // 建房/进房时预热一次昵称
  };

  window.ToyRank = ToyRank;
  window.openRank = openRank;
  window.closeRank = closeRank;

  // 面板尺寸跟随窗口
  window.addEventListener('resize', () => { if (view.open) fitRankScale(); });

  // 脚本就在 #wrap 之后，这里 DOM 已就绪；仍留一次兜底
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (!booted) { booted = true; injectDOM(); } });
  } else {
    booted = true;
    injectDOM();
  }

  // 页面一加载就把 SDK 取回来：脚本注入本身不需要用户手势，
  // 提前取好能保证后面「点开始游戏 / 点排行榜」时 getUserProfile 仍在手势上下文里。
  ensureSDK().catch(() => {});
})();


/* ============================== toy-unlock.js ============================== */
/* ============================================================================
 *  新宿决战 · 角色解锁模块
 * ----------------------------------------------------------------------------
 *  两个隐藏角色，各有一条解锁条件：
 *    ryomen 两面宿傩 —— 关注 UP 主      toy.getAuthorRelation()
 *    geto   夏油杰   —— 给指定视频三连  toy.getVideoUserActions()
 *                       三连判定 = liked && coinCount > 0 && favorited
 *                       ★ UP 主本人免三连：B站 不允许给自己的视频投币，
 *                         isAuthor === true 时直接解锁，跳过视频互动查询
 *
 *  平台接口（已按官方 SDK 文档核对）：
 *    toy.getAuthorRelation()
 *      → { status, data?: { isFollowing, isAuthor, isOldFan, hasFanMedal, ... } }
 *      isAuthor = 「当前访问用户就是该 Toy 作者本人」，服务端判定，唯一可信的作者依据
 *    toy.getUserProfile() 只给昵称 / 头像 / toyOpenId，SDK 明确不提供 UID；
 *      getAuthorProfile() 的返回里也没有 mid —— 所以 AUTHOR_MID 只用于主页跳转与展示，
 *      作者身份一律以 getAuthorRelation().data.isAuthor 为准，不做 UID 数值比对。
 *    toy.getVideoUserActions({ videos: [{ bvid }] })
 *      → { status, items: [{ aid, bvid, ref, status, liked, coinCount, favorited }] }
 *      顶层与 item 都可能带 status；未登录 / 端外分别返回 unauthorized / unsupported
 *    toy.navigate({ type:'space'|'video', id })  必须在用户手势里同步调用
 *    toy.setCloudStorage / getCloudStorage       按「用户 + Toy」隔离，跨设备记住解锁
 *
 *  两个查询接口都只校验登录态，不弹用户数据确认窗，也不消耗内容检测配额。
 *  注意：getVideoUserActions / getAuthorRelation 与其他 Toy 共享频率额度，
 *        所以只在「进游戏」和「玩家点验证」时查，不轮询。
 *
 *  不在 Toy 容器里（本地双击 html / localhost）时：本机直接解锁、不报错，
 *  面板里另有「临时解锁」按钮，方便开发时测两条路径。
 * ==========================================================================*/
(function () {
  'use strict';

  // ---------- 常量 ----------
  const AUTHOR_MID = '282585016';                                   // UP 主 UID
  const SDK_URL = 'https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js';
  const DAILY_CHECK_KEY = 'xxjz.unlock.dailyReview';

  // ---------- 角色解锁配置 ----------
  // 新增解锁角色：这里和 game.js 的 LOCKED_CHARS 各加一项。
  const ITEMS = {
    ryomen: {
      key: 'ryomen',
      name: '两面宿傩',
      seal: '封',
      kicker: '隐 藏 角 色',
      lockedDesc: '诅咒之王，默认封印。<br>关注 UP 主后<b>永久解锁</b>，剧情模式与死灭洄游都能使用。',
      doneDesc: '诅咒之王已解封。<br>剧情模式与死灭洄游都能选择他出战。',
      goText: '前往关注 UP 主',
      verifyText: '我已关注 · 验证解锁',
      goHint: '已跳转 UP 主主页，点「关注」后回到这里点「验证解锁」。',
      goFail: '无法直接跳转：请在 B站 搜索 UID ' + AUTHOR_MID + ' 并关注。',
      navType: 'space',
      navId: AUTHOR_MID,
      webUrl: 'https://space.bilibili.com/' + AUTHOR_MID,
      tagText: 'B站 UID ' + AUTHOR_MID + ' · 点此复制',
      copyText: AUTHOR_MID,
      lsKey: 'xxjz.sukuna.unlock.v1',
      cloudKey: 'sukuna_unlock',
      probe: probeRelation
    },
    geto: trioUnlock('geto', '夏油杰', '咒灵操术使', 'BV1JU4H6PEWh'),
    naoya: trioUnlock('naoya', '禅院直哉', '投射咒法使', 'BV1tDypzkEYF'),
    naoko: Object.assign(trioUnlock('naoko', '禅院直子 · 全都是杂口', '禅院直哉的皮肤「全都是杂口」和 4 个直子表情', 'BV1muUmzHEE7'), {
      skin: true,
      kicker: '皮 肤 解 锁',
      doneDesc: '皮肤和 4 个直子表情已解锁。<br>在禅院直哉的皮肤菜单中选择「全都是杂口」即可使用。',
      authorDesc: 'UP 主本人无需给自己投币。<br>可直接使用禅院直子皮肤和 4 个直子表情。'
    }),
    miwa: trioUnlock('miwa', '三轮霞', '新阴流剑士', 'BV1eKyLz8E5h'),
    todo: trioUnlock('todo', '东堂葵', '不义游戏', 'BV1fY1JznE4D'),
    uraume: trioUnlock('uraume', '里梅', '冰凝咒法', 'BV1Vh1VzbEZu'),
    yuki: trioUnlock('yuki', '九十九由基', '星之怒', 'BV1u91kzKEBj'),
    choso: trioUnlock('choso', '胀相', '赤血操术', 'BV1t7kWzTEGk'),
    miwaSwimsuit: Object.assign(trioUnlock('miwaSwimsuit', '泳装三轮霞 · 水色绮遇', '三轮霞的泳装皮肤', 'BV1oBCEz3EfW'), {
      skin: true,
      kicker: '皮 肤 解 锁',
      doneDesc: '皮肤已解锁。<br>在三轮霞的皮肤菜单中选择「水色绮遇」即可使用。',
      authorDesc: 'UP 主本人无需给自己投币。<br>在皮肤菜单中选择「水色绮遇」即可使用。'
    }),
    miwaCatYukata: Object.assign(trioUnlock('miwaCatYukata', '三轮霞 · 夏祭猫影', '联动皮肤「夏祭猫影」和 3 个猫猫表情', 'BV12qyAzSEmi'), {
      skin: true,
      kicker: '联 动 解 锁',
      doneDesc: '夏祭猫影已解锁。<br>「猫猫惊喜」「猫猫失败」「猫猫得吃」可在表情管理中装备。',
      authorDesc: 'UP 主本人无需给自己投币。<br>可直接使用联动皮肤和 3 个猫猫表情。'
    })
  };

  function trioUnlock(key, name, label, bvid) {
    return {
      key,
      name,
      seal: '封',
      kicker: '视 频 福 利',
      lockedDesc: label + '，默认封印。<br>给 UP 主这条视频<b>一键三连</b>（点赞 + 投币 + 收藏）后解锁，游戏会每日复核。',
      doneDesc: '术式解封。<br>剧情模式与死灭洄游都能选择' + name + '出战。',
      authorDesc: 'UP 主本人，无需给自己投币。<br>' + name + '已直接解封，剧情与死灭洄游都能使用。',
      goText: '前往视频 · 一键三连',
      verifyText: '我已三连 · 验证解锁',
      goHint: '已打开视频，点赞 + 投币 + 收藏后回到这里点「验证解锁」。',
      goFail: '无法直接跳转：请在 B站 搜索 ' + bvid + ' 观看。',
      navType: 'video',
      navId: bvid,
      webUrl: 'https://www.bilibili.com/video/' + bvid,
      tagText: '视频 ' + bvid + ' · 点此复制',
      copyText: bvid,
      lsKey: 'xxjz.' + key + '.unlock.v1',
      cloudKey: key + '_unlock',
      probe: () => probeTrio(bvid, name)
    };
  }
  // 苍蓝所栖：视频发布后只在此处填写 BV 号，留空不参与批量核验。
  const youthBV = 'BV1z92LzLEEY';
  if (/^BV[0-9A-Za-z]{10}$/.test(youthBV)) {
    ITEMS.gojoHy=Object.assign(trioUnlock('gojoHy','五条悟 · 苍蓝所栖','五条悟的高专制服皮肤',youthBV),{skin:true,kicker:'皮 肤 解 锁',doneDesc:'已解锁「苍蓝所栖」，可在五条悟的皮肤菜单中装备。'});
  }
  const ORDER = Object.keys(ITEMS);

  // ---------- 状态 ----------
  let sdkState = 'idle';        // idle | loading | ready | offline
  let sdkPromise = null;
  const unlocked = {};    // 真实解锁
  for (const key of ORDER) {
    unlocked[key] = false;
  }
  let currentKey = 'ryomen';
  let opened = false;
  let verifyP = null;
  let busy = false;                       // 核对中（面板按钮态）
  let dailyCheck = null;
  let checkedDay = null;
  let cloudTried = false;
  let relationP = null;          // getAuthorRelation 结果缓存（一次会话共用）
  let authorSelf = false;        // 本次会话是否确认「当前用户 = UP 主本人」
  let monthlyCharge = false, baseCharge = false, watchedPrice = 1200;
  const PREMIUM_PRICE = 1800;
  let chargePending = null, chargeRevision = 0;
  let chargeLast = 0;
  const ui = { hint: '', kind: 'info', trio: null };

  const $ = (id) => document.getElementById(id);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]
    ));
  }

  function withTimeout(p, ms, tag) {
    return new Promise((resolve, reject) => {
      let done = false;
      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        reject(new Error(tag + ' 超时'));
      }, ms);
      Promise.resolve(p).then(
        (v) => { if (done) return; done = true; clearTimeout(timer); resolve(v); },
        (e) => { if (done) return; done = true; clearTimeout(timer); reject(e); }
      );
    });
  }

  // ---------- 本地存档 ----------
  function readLS(key) {
    try { return localStorage.getItem(key) === '1'; } catch (e) { return false; }
  }
  function writeLS(key, on) {
    try { if (on) localStorage.setItem(key, '1'); else localStorage.removeItem(key); } catch (e) {}
  }

  // ---------- SDK ----------
  function sdkReady() {
    return !!(window.toy && typeof window.toy.getAuthorRelation === 'function');
  }

  function ensureSDK() {
    if (sdkState === 'offline' && sdkReady()) { sdkPromise = null; sdkState = 'idle'; }
    if (sdkPromise) return sdkPromise;
    sdkState = 'loading';

    sdkPromise = new Promise((resolve) => {
      let settled = false;
      const finish = (st) => {
        if (settled) return;
        settled = true;
        sdkState = st;
        resolve(st);
        if (st === 'offline') syncGameUI();   // 离线态才允许「临时解锁」生效
      };
      const probe = () => {
        if (!sdkReady()) { finish('offline'); return; }
        // 只有 toy 对象在、但方法缺失时才算能力不可用
        withTimeout(Promise.resolve().then(() => !window.toy.isSupport || window.toy.isSupport('getAuthorRelation')), 2500, 'isSupport')
          .then((ok) => finish(ok === false ? 'offline' : 'ready'))
          .catch(() => finish('ready'));      // isSupport 本身报错不代表接口不可用
      };

      if (sdkReady()) { probe(); return; }

      // 本地打开永远没有 Toy 容器，别拉那份 CDN 脚本（排行榜那边同理）
      try {
        const p = location.protocol;
        if (p === 'file:' || p === 'blob:' || p === 'about:') { finish('offline'); return; }
      } catch (e) {}

      // 排行榜模块可能已经注入过同一个脚本，别重复插
      const exist = document.querySelector('script[src="' + SDK_URL + '"]');
      const el = exist || document.createElement('script');
      if (!exist) {
        el.crossOrigin = 'anonymous';
        el.src = 'data:text/javascript,void 0';
        el.async = true;
        document.head.appendChild(el);
      }
      el.addEventListener('load', probe);
      el.addEventListener('error', () => finish('offline'));

      setTimeout(() => finish('offline'), 4500);
    });

    return sdkPromise;
  }

  // ---------- 解锁状态判定 ----------
  // 本机调试图标只对 file:// 和 localhost 开放 ——
  // 发布到 B站 后哪怕 SDK 挂了（网络异常），也不会冒出「临时解锁」这个后门。
  function isLocalPreview() {
    try {
      const p = location.protocol;
      if (p === 'file:' || p === 'blob:') return true;
      return /^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/.test(location.hostname);
    } catch (e) { return false; }
  }

  function isUnlocked(k) {
    if(k==='gojoHy'&&!ITEMS.gojoHy)return false;
    const key = (typeof k === 'string' && ITEMS[k]) ? k : 'ryomen';
    return hasFullAccess() || !!unlocked[key] || (!ITEMS[key].skin && isLocalPreview());
  }

  function hasFullAccess() { return authorSelf || baseCharge; }
  const toyPage = !!(document.body && document.body.dataset && document.body.dataset.publication === 'bilibili-toy') ||
    /(^|\.)(bilibilitoy|bilibili)\.com$/i.test(location.hostname);
  const capabilities = Object.create(null);
  let chargeWatch = false, panelBusy = false, panelReturn = false;
  function paintChargeButton() {
    const btn = document.getElementById && $('ecCharge');
    if (!btn) return;
    btn.hidden = !capabilities.openChargePanel || !capabilities.getChargeUnlock || authorSelf || monthlyCharge;
    btn.disabled = panelBusy;
    btn.onclick = openMonthlyPanel;
  }
  let titleCharge=null;
  function applyMonthlyResult(result,price) {
    const status = result && result.status;
    const value = status === 'ok' && result.data ? result.data.unlocked : undefined;
    const known = typeof value === 'boolean';
    const oldBase=baseCharge,oldPremium=monthlyCharge;
    if (known || status === 'unauthorized') {
      const on = value === true;
      if(price===1200||on||status==='unauthorized')baseCharge=on;
      if(price===PREMIUM_PRICE||!on)monthlyCharge=on;
      if(known&&(price===PREMIUM_PRICE||!on)&&titleCharge!==on){titleCharge=on;window.dispatchEvent(new Event('xxjz-title-charge'));}
      if(oldBase!==baseCharge||oldPremium!==monthlyCharge)refreshFullAccessUI();
    }
    return { known, ok: value === true, status };
  }
  function prepareAbilities() {
    const sdk = window.toy;
    if (!sdk) return;
    ['openChargePanel','getChargeUnlock','navigate.space','navigate.video','getIdentityToken'].forEach(name => {
      if (typeof sdk[name.split('.')[0]] !== 'function') { capabilities[name] = false; return; }
      if (typeof sdk.isSupport !== 'function') { capabilities[name] = name !== 'openChargePanel' && name !== 'getIdentityToken'; return; }
      withTimeout(Promise.resolve().then(() => sdk.isSupport(name)), 2500, name).then(ok => {
        capabilities[name] = !!ok;
        if (name === 'getChargeUnlock' || name === 'openChargePanel') paintChargeButton();
      }).catch(() => {});
    });
    if (!chargeWatch && typeof sdk.onChargeUnlockChange === 'function') {
      try { sdk.onChargeUnlockChange(result => {
        const price=watchedPrice,rev=++chargeRevision,r=applyMonthlyResult(result,price);
        // SDK 只跟踪最后一次查询的档位。跨档时单独核实另一档，不能以 12 元回调发放 18 元权益。
        if(r.known&&((price===1200&&r.ok)||(price===PREMIUM_PRICE&&!r.ok)))
          Promise.resolve(chargePending).then(()=>{if(rev===chargeRevision)refreshMonthlyCharge(true)});
      }); chargeWatch = true; } catch (e) {}
    }
  }
  function openMonthlyPanel(report) {
    if (panelBusy) return true;
    if (authorSelf || monthlyCharge || !capabilities.openChargePanel || !capabilities.getChargeUnlock) return false;
    const note = typeof report==='function' ? report : text => { if (typeof setEmoteBenefitStatus === 'function') setEmoteBenefitStatus(text); };
    panelBusy = true; paintChargeButton();
    let task;
    // 仅点击明确标价的按钮时同步调起；打开面板不等于已充电。
    try { task = window.toy.openChargePanel({ minPrice: PREMIUM_PRICE }); }
    catch (e) { task = Promise.reject(e); }
    withTimeout(task, 15000, 'openChargePanel').then(() => {
      panelReturn = !chargeWatch;
      note('包月权益以 B 站核验为准，返回后自动更新。');
    }).catch(() => note('未能打开充电面板，请在 B 站 App 内重试。')).then(() => {
      panelBusy = false; paintChargeButton();
    });
    return true;
  }
  function onChargeReturn() {
    const force = panelReturn; panelReturn = false;
    if (force || !chargeWatch) void refreshMonthlyCharge(force);
  }
  function refreshFullAccessUI() {
    paintChargeButton();
    syncGameUI();
    try { paintPanel(); } catch (e) { /* 面板绘制错误不应阻断权益更新 */ }
    window.dispatchEvent(new Event('xxjz-author-preview-change'));
  }
  function refreshMonthlyCharge(force) {
    if (chargePending) return chargePending;
    const sdk = window.toy;
    if (!sdk || typeof sdk.getChargeUnlock !== 'function') return Promise.resolve({ known: false, status: 'charge_api_missing' });
    if (!force && Date.now() - chargeLast < 15000) return Promise.resolve({ known: false, status: 'recent' });
    chargeLast = Date.now();
    // 普通包月仍按 12 元；只对达到普通档的玩家继续核验 18 元专属权益。
    const revision = chargeRevision;
    const probe=async minPrice=>{
      watchedPrice=minPrice;
      const result=await withTimeout(sdk.getChargeUnlock({minPrice}),8000,'getChargeUnlock');
      return revision===chargeRevision?applyMonthlyResult(result,minPrice):{known:false,status:'superseded'};
    };
    chargePending = Promise.resolve().then(async()=>{
      const base=await probe(1200);
      if(!base.ok)return base;
      let premium;
      try{premium=await probe(PREMIUM_PRICE)}catch(e){premium={known:false,status:'unavailable'}}
      if(revision===chargeRevision&&premium.status!=='unauthorized')premium.room=base;
      return premium;
    })
      .catch(() => ({ known: false, status: 'unavailable' }))
      .then(result => { chargePending = null; return result; });
    return chargePending;
  }

  function applyUnlock(key) {
    // 作者预览不是永久皮肤权益，不写入本地或云存档。
    if (ITEMS[key].skin && authorSelf) { paintPanel(); return; }
    if (!unlocked[key]) {
      unlocked[key] = true;
      writeLS(ITEMS[key].lsKey, true);
      saveCloud(key);
      syncGameUI();
      if (key === 'miwaCatYukata') window.dispatchEvent(new Event('xxjz-miwa-yukata-unlock-change'));
      if (key === 'naoko') window.dispatchEvent(new Event('xxjz-naoko-unlock-change'));
    }
    paintPanel();      // 面板没开时 paintPanel 自己会早退
  }

  function syncGameUI() {
    try {
      if (window.applyCharLock) window.applyCharLock();
      else if (window.applySukunaLock) window.applySukunaLock();
    } catch (e) {}
  }

  const pendingKey='xxjz.toy.unlock.pending.v1';let pendingUnlock={};
  try{const saved=JSON.parse(localStorage.getItem(pendingKey));if(saved&&typeof saved==='object')for(const k of ORDER){const v=saved[ITEMS[k].cloudKey];if(v==='0'||v==='1')pendingUnlock[ITEMS[k].cloudKey]=v;}}catch(e){}
  function persistPending(){try{localStorage.setItem(pendingKey,JSON.stringify(pendingUnlock));}catch(e){}}
  function saveCloud(key, on = true) {
    pendingUnlock[ITEMS[key].cloudKey]=on?'1':'0';persistPending();if(window.ToyProfileSync)window.ToyProfileSync.notify();
  }

  // 另一台设备上解过锁：登录状态下静默读一次云存档（一次读全部 key，省配额）
  async function loadCloud() {
    if (sdkState !== 'ready') return false;
    if (cloudTried && !(window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem())) return true;
    return window.ToyProfileSync ? window.ToyProfileSync.sync(false) : false;
  }
  window.ToyUnlockArchive={keys:ORDER.map(k=>ITEMS[k].cloudKey),merge(r,payload){
      const snapshot=Object.assign({},pendingUnlock);
      for (const k of ORDER) {
        const key=ITEMS[k].cloudKey;if(key in snapshot){if(r[key]!==snapshot[key])payload[key]=snapshot[key];continue;}
        if (r[ITEMS[k].cloudKey] === '1' && !unlocked[k]) {
          unlocked[k] = true;
          writeLS(ITEMS[k].lsKey, true);
          if (k === 'miwaCatYukata') window.dispatchEvent(new Event('xxjz-miwa-yukata-unlock-change'));
          if (k === 'naoko') window.dispatchEvent(new Event('xxjz-naoko-unlock-change'));
        }
      }
      syncGameUI();cloudTried=true;
      return ()=>{for(const key of Object.keys(snapshot))if(pendingUnlock[key]===snapshot[key])delete pendingUnlock[key];persistPending();};
  }};

  // ---------- 条件探测 ----------
  // 统一返回 { ok, toast?, hint?, trio? }，永不抛出业务异常（网络异常由调用方 catch）

  // getAuthorRelation 一次会话缓存：宿傩的关注判定与「UP 主本人」判定共用同一次结果，
  // autoCheckAll 串行跑两个角色时不会重复打接口（全 Toy 共享频率额度）。
  // 只有拿到 data 才长期缓存；未登录 / 端外 / 空响应都不缓存，保证「验证解锁」能重试。
  function getRelation() {
    if (relationP) return relationP;
    if (!window.toy || typeof window.toy.getAuthorRelation !== 'function') {
      return Promise.resolve(null);
    }
    const p = withTimeout(Promise.resolve().then(() => window.toy.getAuthorRelation()), 10000, 'getAuthorRelation')
      .then((r) => {
        if (relationP === p) {
          if (!r || r.status !== 'ok' || !r.data) relationP = null;
          const verified = !!(r && r.status === 'ok' && r.data && r.data.isAuthor === true);
          if (authorSelf !== verified) {
            authorSelf = verified;
            refreshFullAccessUI();
          }
        }
        return r || null;
      }, (e) => {
        if (relationP === p) {
          relationP = null;
          if (authorSelf) {
            authorSelf = false;
            refreshFullAccessUI();
          }
        }
        throw e;
      });
    relationP = p;
    return p;
  }

  // UP 主本人免三连。SDK 不暴露任何 UID（见文件头注释），唯一权威依据是
  // 服务端返回的 AuthorRelation.isAuthor —— 「当前访问用户就是该 Toy 作者本人」。
  // ★ 查不到 / 未登录 / 端外 / 接口异常一律 false，绝不当成通过；
  //   异常必须吞掉，否则 getAuthorRelation 挂掉会连普通玩家的三连解锁一起挡住。
  async function checkAuthorSelf() {
    let r = null;
    try { r = await getRelation(); } catch (e) { r = null; }
    return !!(r && r.status === 'ok' && r.data && r.data.isAuthor === true);
  }

  async function probeRelation() {
    if (!window.toy || typeof window.toy.getAuthorRelation !== 'function') {
      return { ok: false, hint: '当前环境不支持关注状态查询。\n请把 B站 App 更新到最新版本后再试。' };
    }
    const r = await getRelation();
    const d = (r && r.data) || null;
    const status = (r && r.status) || '';

    if (d && (d.isFollowing || d.isAuthor)) {
      return { ok: true, author: d.isAuthor === true, toast: d.isAuthor ? '作者本人：宿傩已解锁' : '关注成功 · 宿傩已解锁' };
    }
    if (status === 'unauthorized') {
      return { ok: false, hint: '还没登录 B站账号。\n请先在 App 内登录，再回来点「验证解锁」。' };
    }
    if (status === 'unsupported') {
      return { ok: false, hint: '当前环境无法读取关注状态。\n请用 B站 App 打开本游戏。' };
    }
    if (status === 'ok' || d) {
      return { ok: false, confirmedMissing: status === 'ok' && !!d && d.isFollowing === false && d.isAuthor === false, hint: '还没检测到关注。\n关注后再点一次「验证解锁」就行。' };
    }
    return { ok: false, hint: '暂时读不到关注状态（' + (status || '未知') + '），稍后再试。' };
  }

  async function probeTrio(bvid, name) {
    // ★ UP 主本人免三连：B站 不给自己的视频投币，三连会永远差「投币」这一项。
    //   必须在查视频互动之前短路，否则作者会一直卡在「还差 投币」。
    if (await checkAuthorSelf()) {
      return {
        ok: true, author: true,
        toast: 'UP 主本人 · ' + name + '已解锁',
        trio: { liked: true, coined: true, faved: true }
      };
    }
    if (!window.toy || typeof window.toy.getVideoUserActions !== 'function') {
      return { ok: false, hint: '当前环境不支持视频互动查询。\n请把 B站 App 更新到最新版本后再试。' };
    }
    const r = await withTimeout(
      window.toy.getVideoUserActions({ videos: [{ bvid }] }),
      10000, 'getVideoUserActions'
    );
    const top = (r && r.status) || '';
    const item = (r && Array.isArray(r.items) && r.items[0]) || null;
    const st = (item && item.status) || top;

    if (!item || (st && st !== 'ok')) {
      if (st === 'unauthorized') {
        return { ok: false, hint: '还没登录 B站账号。\n请先在 App 内登录，再回来点「验证解锁」。' };
      }
      if (st === 'unsupported') {
        return { ok: false, hint: '当前环境读不到视频互动数据。\n请用 B站 App 打开本游戏。' };
      }
      return { ok: false, hint: '暂时读不到这条视频的互动状态（' + (st || '未知') + '），稍后再试。' };
    }

    const trio = {
      liked: !!item.liked,
      coined: Number(item.coinCount || 0) > 0 || !!item.coined,
      faved: !!item.favorited
    };
    if (trio.liked && trio.coined && trio.faved) {
      return { ok: true, toast: '三连达成 · ' + name + '已解锁', trio };
    }
    const lack = [];
    if (!trio.liked) lack.push('点赞');
    if (!trio.coined) lack.push('投币');
    if (!trio.faved) lack.push('收藏');
    const likeOnly = item.liked === false && trio.coined && item.favorited === true;
    return {
      ok: false, trio, likeOnly, confirmedMissing: (!top || top === 'ok') &&
        (item.liked === false || item.favorited === false ||
         ((item.coinCount === 0 || item.coined === false) && !trio.coined)),
      hint: likeOnly
        ? '暂未读到点赞状态。\n如果视频已显示点赞，请稍后回来重试验证。'
        : '还差 ' + lack.join(' + ') + '。\n回到视频补齐后，再点一次「验证解锁」。'
    };
  }

  // ---------- 验证 ----------
  // silent=true：进入游戏时后台自动查一次，失败不作提示
  function verify(silent) {
    if (verifyP) return verifyP;
    if (isUnlocked(currentKey)) return Promise.resolve(true);

    const key = currentKey;
    const it = ITEMS[key];

    busy = true;
    if (!silent) { ui.hint = '正在核对……'; ui.kind = 'info'; paintPanel(); }

    verifyP = (async () => {
      const st = await ensureSDK();
      if (st !== 'ready') {
        if (!silent) {
          ui.hint = '当前不在 B站 App 内，无法核对。\n请从 B站 App 打开本游戏后再试。';
          ui.kind = 'err';
          paintPanel();
        }
        return false;
      }

      let res = null;
      try {
        res = await it.probe();
      } catch (e) {
        if (!silent) {
          ui.hint = '网络不太稳定，没能核对成功，稍后再试一次。';
          ui.kind = 'err';
          paintPanel();
        }
        return false;
      }

      if (res && res.ok) {
        applyUnlock(key);
        if (!silent) {
          toast(res.toast || (it.name + ' 已解锁'));
          setTimeout(close, 900);
        }
        return true;
      }
      if (!silent) {
        ui.hint = (res && res.hint) || '还没达成条件，再来一次。';
        ui.kind = 'err';
        ui.trio = (res && res.trio) || null;
      } else if (res && res.trio) {
        // 静默核对也把三连进度画出来：一打开面板就知道还差哪一项
        ui.trio = res.trio;
      }
      paintPanel();
      return false;
    })().then((v) => { verifyP = null; busy = false; paintPanel(); return v; }, () => { verifyP = null; busy = false; paintPanel(); return false; });

    return verifyP;
  }

  // 投币和收藏都在、唯独点赞为 false 时，跨两个复核日确认后再撤销。
  // 同一天重进游戏，以及没有明确读到互动状态的请求，都不算第二次确认。
  function confirmDailyLikeMissing(key, day) {
    const storageKey = ITEMS[key].lsKey + '.likeMissingDay';
    try {
      const previous = localStorage.getItem(storageKey);
      localStorage.setItem(storageKey, day);
      return !!previous && previous !== day;
    } catch (e) { return false; }
  }

  function clearDailyLikeMissing(key) {
    try { localStorage.removeItem(ITEMS[key].lsKey + '.likeMissingDay'); } catch (e) {}
  }

  // 进入游戏时静默核对解锁状态（串行，避免并发打接口）
  async function reviewUnlocksDaily() {
    if (sdkState !== 'ready') return;
    const date = new Date();
    const day = [date.getFullYear(), date.getMonth() + 1, date.getDate()].join('-');
    if (checkedDay === day) return;
    try { if (localStorage.getItem(DAILY_CHECK_KEY) === day) return; } catch (e) {}
    checkedDay = day;
    try { localStorage.setItem(DAILY_CHECK_KEY, day); } catch (e) {}
    relationP = null;
    for (const k of ORDER) {
      if (ITEMS[k].skin && !unlocked[k]) continue; // 未解锁皮肤按需验证，避免占用每日查询额度
      try {
        const result = await ITEMS[k].probe();
        if (result.ok) {
          clearDailyLikeMissing(k);
          applyUnlock(k);
        }
        else if (result.confirmedMissing && unlocked[k]) {
          const relation = await getRelation();
          if (!relation || relation.status !== 'ok' || !relation.data || relation.data.isAuthor !== false) continue;
          if (result.likeOnly && !confirmDailyLikeMissing(k, day)) continue;
          clearDailyLikeMissing(k);
          unlocked[k] = false;
          writeLS(ITEMS[k].lsKey, false);
          saveCloud(k, false);
          if (k === 'miwaCatYukata') window.dispatchEvent(new Event('xxjz-miwa-yukata-unlock-change'));
          if (k === 'naoko') window.dispatchEvent(new Event('xxjz-naoko-unlock-change'));
        }
      } catch (e) { /* 查询失败时保留上次确认的状态 */ }
    }
    syncGameUI();
    paintPanel();
  }

  // ---------- 跳转 ----------
  function navigateTarget(it) {
    try {
      if (window.toy && typeof window.toy.navigate === 'function' && capabilities['navigate.' + it.navType] !== false) {
        return Promise.resolve(window.toy.navigate({ type: it.navType, id: it.navId })).then(() => true, () => false);
      }
      if (!toyPage) {
        const w = window.open(it.webUrl, '_blank');
        if (w) w.opener = null;
        return Promise.resolve(!!w);
      }
    } catch (e) {}
    return Promise.resolve(false);
  }
  function goTarget() {
    const it = ITEMS[currentKey];
    navigateTarget(it).then(ok => {
      if (!opened || it !== ITEMS[currentKey]) return;
      ui.hint = ok ? it.goHint : it.goFail;
      ui.kind = ok ? 'info' : 'err';
      paintPanel();
    });
  }

  function copyTag() {
    const it = ITEMS[currentKey];
    const txt = it.copyText;
    const done = () => toast((it.navType === 'video' ? 'BV 号已复制：' : 'UID 已复制：') + txt);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, fallback);
    } else fallback();
    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  // ---------- 面板 ----------
  const CSS = `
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
  `;

  const PANEL_HTML = `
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
  `;

  function injectDOM() {
    if ($('unlockPanel')) return;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const wrap = $('wrap') || document.body;
    const panel = document.createElement('div');
    panel.className = 'overlay';
    panel.id = 'unlockPanel';
    panel.innerHTML = PANEL_HTML;
    wrap.appendChild(panel);

    const toastEl = document.createElement('div');
    toastEl.id = 'suToast';
    wrap.appendChild(toastEl);

    $('suClose').addEventListener('click', close);
    panel.addEventListener('click', (e) => { if (e.target === panel) close(); });
    $('suGo').addEventListener('click', goTarget);
    $('suTag').addEventListener('click', copyTag);

    window.addEventListener('resize', () => { if (opened) fitScale(); });
  }

  function toast(msg, ms) {
    const el = $('suToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove('show'), ms || 2400);
  }

  function fitScale() {
    const panel = $('unlockPanel');
    if (!panel || !panel.clientWidth) return;
    const fit = panel.querySelector('.su-fit');
    if (!fit) return;
    // 面板跟画布同尺寸；画布比视口宽时（竖屏手机）按视口再收一次
    const w = Math.min(panel.clientWidth, window.innerWidth || panel.clientWidth);
    const h = Math.min(panel.clientHeight || window.innerHeight || 540, window.innerHeight || 540);
    const s = Math.max(0.38, Math.min(1.25, Math.min(w / 900, h / 480)));
    fit.style.zoom = s.toFixed(4);
  }

  function paintTrio(it, on) {
    const el = $('suTrio');
    if (!el) return;
    const t = ui.trio;
    if (it.navType !== 'video' || on || !t) { el.style.display = 'none'; return; }
    el.style.display = 'flex';
    el.innerHTML =
      '<i class="' + (t.liked ? 'on' : '') + '">点赞</i>' +
      '<i class="' + (t.coined ? 'on' : '') + '">投币</i>' +
      '<i class="' + (t.faved ? 'on' : '') + '">收藏</i>';
  }

  function paintPanel() {
    if (!opened) return;
    const it = ITEMS[currentKey];
    const card = $('suCard');
    const hint = $('suHint');
    const kicker = $('suKicker');
    const name = $('suName');
    const desc = $('suDesc');
    const go = $('suGo');
    const verifyBtn = $('suVerify');
    const tag = $('suTag');

    const on = isUnlocked(currentKey);

    if (card) card.classList.toggle('done', on);
    const updateHint = $('suUpdate');
    if (updateHint) updateHint.hidden = on;
    if (name) name.textContent = it.name;
    if (kicker) kicker.textContent = on ? '已 解 锁' : it.kicker;
    if (desc) desc.innerHTML = on ? (authorSelf && it.authorDesc ? it.authorDesc : it.doneDesc) : it.lockedDesc;
    paintTrio(it, on);
    if (go) { go.textContent = it.goText; go.style.display = on ? 'none' : ''; }
    if (verifyBtn) {
      verifyBtn.textContent = on ? '返 回' : (busy ? '正在核对……' : it.verifyText);
      verifyBtn.disabled = busy;
      verifyBtn.classList.toggle('gold', on);
      verifyBtn.onclick = on ? close : () => verify(false);
    }
    if (tag) { tag.textContent = it.tagText; tag.style.display = on ? 'none' : ''; }

    if (hint) {
      let txt = ui.hint, kind = ui.kind;
      const problem=window.ToyProfileSync&&window.ToyProfileSync.readProblem&&window.ToyProfileSync.readProblem();
      if(!on&&problem){txt=problem+'。尚未确认云端角色记录，不代表角色已丢失。';kind='info';}
      if (on && !txt) {
        txt = (isLocalPreview() && !unlocked[currentKey])
          ? '本机预览：' + it.name + ' 已自动解锁。\n发布到 B站 后，玩家需要达成条件才会解锁。'
          : (authorSelf && it.navType === 'video')
            ? 'UP 主本人已识别，自动跳过投币校验。'
            : it.skin ? '已加入可选皮肤。' : it.name + ' 已加入可选角色。';
        kind = 'ok';
      }
      if (!on && !txt && sdkState === 'offline') {
        txt = isLocalPreview()
          ? '当前不在 B站 App 内（本地预览），无法核对解锁条件。\n发布后玩家需要达成条件才能解锁。'
          : '连接不到 B站 服务，请检查网络后重试。';
        kind = 'info';
      }
      hint.textContent = txt || '';
      hint.className = 'su-hint' + (kind === 'err' ? ' err' : kind === 'ok' ? ' ok' : '');
    }
  }

  function drawPortrait() {
    const cv = $('suPortrait');
    if (!cv || !window.drawCharPortrait) return;
    try { window.drawCharPortrait(cv, currentKey); } catch (e) {}
  }

  function open(k) {
    if(window.ActivityHub && ActivityHub.openItem(typeof k==='string'?k:'ryomen'))return;
    currentKey = (typeof k === 'string' && ITEMS[k]) ? k : 'ryomen';
    injectDOM();
    const panel = $('unlockPanel');
    if (!panel) return;
    opened = true;
    ui.hint = '';
    ui.kind = 'info';
    ui.trio = null;
    panel.style.display = 'flex';
    fitScale();
    paintPanel();
    drawPortrait();
    // 打开顺手复核一次（不发弹窗、不占用户手势）
    verify(true).then(() => { if (!isUnlocked(currentKey)) paintPanel(); });
  }

  function close() {
    const panel = $('unlockPanel');
    if (panel) panel.style.display = 'none';
    opened = false;
    ui.hint = '';
    ui.kind = 'info';
    ui.trio = null;
  }

  // ---------- 对外接口 ----------
  window.ToyUnlock = {
    youthAvailable(){return !!ITEMS.gojoHy;},
    activityGo(k){return ITEMS[k] && navigateTarget(ITEMS[k]);},
    async activityVerify(k){
      const item=ITEMS[k];
      if(!item || busy || verifyP) return {hint:'正在核对，请稍后再试'};
      if(isUnlocked(k))return {ok:true};
      if(await ensureSDK()!=='ready')return {hint:'请从 B站 打开游戏并登录后验证'};
      const result=await item.probe();
      if(result&&result.ok)applyUnlock(k);
      return result||{hint:'未能核对，请稍后再试'};
    },
    activityList(){return ORDER.map(k=>({key:k,name:ITEMS[k].name,skin:!!ITEMS[k].skin,condition:ITEMS[k].navType==='video'?'给指定视频点赞、投币并收藏':'关注作者',available:isUnlocked(k)}));},
    isAuthorPreview() { return authorSelf; },
    titleChargeState(){return authorSelf?true:titleCharge;},
    hasFullAccess,
    hasMonthlyCharge() { return monthlyCharge; },
    async checkRoomCharge(){const r=await refreshMonthlyCharge(true);return r.room||r;},
    openMonthlyPanel,
    refreshMonthlyCharge,
    checkFollow(force) {
      if (force) relationP = null;
      return probeRelation();
    },
    async checkEmoteBenefit(kind) {
      if (kind === 'charge') return refreshMonthlyCharge(true);
      const sdk = window.toy;
      const method = kind === 'medal' ? 'getAuthorRelation' : '';
      if (!sdk || !method || typeof sdk[method] !== 'function') return { known: false, status: 'unsupported' };
      try {
        const result = await withTimeout(sdk.getAuthorRelation(), 8000, method);
        const value = result && result.status === 'ok' && result.data
          ? result.data.hasFanMedal : undefined;
        return { known: typeof value === 'boolean', ok: value === true, status: result && result.status };
      } catch (e) { return { known: false, status: 'unavailable' }; }
    },
    openAuthorProfile() { return navigateTarget(ITEMS.ryomen); },
    openNaokoVideo() { return navigateTarget(ITEMS.naoko); },
    // 仅探测宿主支持，不请求、缓存或传输令牌；不作为联机身份依据。
    identityCapability() { return { supported: capabilities.getIdentityToken === true, bound: false }; },
    isUnlocked: isUnlocked,                 // isUnlocked() 默认查宿傩（兼容旧调用）
    isLocked(k) { return !isUnlocked(k); },
    keys: ORDER.slice(),
    open: open,
    close: close,
    // 每天首次进入选角时复核，合并重复进入触发的请求。
    onEnterGame() {
      void refreshMonthlyCharge(false);
      if (isLocalPreview() || dailyCheck) return;
      dailyCheck = ensureSDK()
        .then(() => loadCloud())
        .then(ok=>ok?reviewUnlocksDaily():undefined)
        .catch(() => {})
        .then(() => { dailyCheck = null; });
    },
  };
  // game.js 里的入口：openCharUnlock('geto')
  window.openCharUnlock = open;
  window.openSukunaUnlock = () => open('ryomen');   // 旧名字保留

  // ---------- 启动 ----------
  for (const k of ORDER) {
    unlocked[k] = readLS(ITEMS[k].lsKey);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { injectDOM(); syncGameUI(); });
  } else {
    injectDOM();
    syncGameUI();
  }

  if (toyPage && document.querySelectorAll) {
    document.querySelectorAll('a.credit-link').forEach(a => {
      a.removeAttribute('href'); a.removeAttribute('target');
      a.setAttribute('role', 'link'); a.tabIndex = 0; a.style.cursor = 'pointer';
      a.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); a.click(); } });
      a.addEventListener('click', e => {
        e.preventDefault(); e.stopPropagation();
        window.ToyUnlock.openAuthorProfile().then(ok => {
          if (!ok && typeof sysToast === 'function') sysToast('请在 B 站搜索 UID ' + AUTHOR_MID, 3000);
        });
      });
    });
  }
  // 页面加载就取回 SDK：脚本注入不需要手势，提前备好能让「验证」和「进游戏」都不用等
  // 本机预览已经自动解锁，没必要再去拉 SDK（file:// 下必然失败，白等 4.5 秒）
  if (!isLocalPreview()) {
    window.XXJZToyStartup = ensureSDK()
      .then((st) => {
        prepareAbilities();
        if (st !== 'ready') return false;
        void checkAuthorSelf();
        void refreshMonthlyCharge(false);
        window.dispatchEvent(new Event('xxjz-toy-ready'));
        return loadCloud();
      })
      .then(ok => { syncGameUI(); return ok; })
      .catch(() => false);
  } else if (sdkReady()) {
    prepareAbilities();
    void checkAuthorSelf();
    void refreshMonthlyCharge(false);
  }
  if (typeof window.addEventListener === 'function') window.addEventListener('focus', onChargeReturn);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) onChargeReturn(); });
})();

