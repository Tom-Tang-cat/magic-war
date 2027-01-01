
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
`;(function(A){"use strict";var h=document.getElementById("hyStyle");h||(h=document.createElement("style"),h.id="hyStyle",document.head.appendChild(h)),h.textContent=__HY_CSS})(window),(function(A){"use strict";const h={W:1440,H:810,GROUND:740,VW:1200,VH:675,MAX_CAM_X:240,MAX_CAM_Y:135},ue={wood:{name:"木栈道",h:26,edge:"#d8a86a"},stone:{name:"石台",h:28,edge:"#cfc8b4"},roof:{name:"瓦檐",h:32,edge:"#e0c9a0"},rope:{name:"注连绳",h:30,edge:"#efe3c8"},mono:{name:"巨石块",h:36,edge:"#d9cdb2"},grass:{name:"草坡",h:26,edge:"#9ec06a"},ofuda:{name:"咒符浮板",h:22,edge:"#bfe8dc"}},K=[{id:"kyoto-1",theme:"kyoto",v:1,map:"京都结界",name:"千本鸟居",desc:"朱红鸟居夹出的参道，石阶一路向上",platforms:[{x:150,y:560,w:230,style:"wood"},{x:470,y:462,w:260,style:"wood"},{x:800,y:560,w:240,style:"wood"},{x:1120,y:430,w:200,style:"wood"}]},{id:"kyoto-2",theme:"kyoto",v:2,map:"京都结界",name:"结界石阶",desc:"层层石阶与半透明结界壁，落点错开",platforms:[{x:110,y:600,w:190,style:"stone"},{x:360,y:508,w:165,style:"stone"},{x:600,y:415,w:205,style:"stone"},{x:880,y:508,w:185,style:"stone"},{x:1140,y:372,w:190,style:"stone"}]},{id:"kyoto-3",theme:"kyoto",v:3,map:"京都结界",name:"咒符回廊",desc:"垂满咒符的木回廊，中段悬着符板",platforms:[]},{id:"kyoto-4",theme:"kyoto",v:4,map:"京都结界",name:"断崖参道",desc:"断崖残柱，踏石跳跃跨度最大",platforms:[{x:95,y:600,w:175,style:"stone"},{x:330,y:495,w:155,style:"stone"},{x:560,y:615,w:165,style:"stone"},{x:770,y:462,w:175,style:"stone"},{x:1015,y:555,w:175,style:"stone"},{x:1240,y:420,w:180,style:"stone"}]},{id:"hoju-1",theme:"hoju",v:1,map:"薨星宫",name:"星之胎",desc:"注连绳缠绕的巨木树心，夜灯环伺",platforms:[{x:160,y:555,w:235,style:"roof"},{x:520,y:445,w:245,style:"rope"},{x:880,y:555,w:225,style:"roof"},{x:1160,y:425,w:200,style:"rope"}]},{id:"hoju-2",theme:"hoju",v:2,map:"薨星宫",name:"薨星回廊",desc:"瓦檐连绵的屋顶回廊，一路向上登高",platforms:[{x:130,y:520,w:215,style:"roof"},{x:415,y:415,w:185,style:"roof"},{x:695,y:335,w:205,style:"roof"},{x:980,y:435,w:195,style:"roof"},{x:1225,y:540,w:180,style:"roof"}]},{id:"hoju-3",theme:"hoju",v:3,map:"薨星宫",name:"星之井",desc:"竖直井道，绳索垂落，中央一汪星水",platforms:[{x:245,y:600,w:155,style:"stone"},{x:470,y:500,w:145,style:"stone"},{x:690,y:400,w:145,style:"stone"},{x:915,y:500,w:145,style:"stone"},{x:1140,y:600,w:155,style:"stone"}]},{id:"hoju-4",theme:"hoju",v:4,map:"薨星宫",name:"天元之间",desc:"内殿悬挂注连绳，烛火照着木质高台",platforms:[{x:170,y:540,w:245,style:"rope"},{x:535,y:435,w:265,style:"rope"},{x:920,y:540,w:245,style:"rope"},{x:1155,y:395,w:200,style:"stone"}]},{id:"bousei-1",theme:"bousei",v:1,map:"盘星教",name:"巨石参道",desc:"两列巨石碑夹道，斜阳拉出长影",platforms:[{x:145,y:555,w:205,style:"mono"},{x:430,y:465,w:185,style:"mono"},{x:700,y:375,w:185,style:"mono"},{x:980,y:465,w:185,style:"mono"},{x:1245,y:555,w:165,style:"mono"}]},{id:"bousei-2",theme:"bousei",v:2,map:"盘星教",name:"光柱广场",desc:"光柱穿云而下，开阔石板广场",platforms:[]},{id:"bousei-3",theme:"bousei",v:3,map:"盘星教",name:"内殿",desc:"列柱环绕的内殿，正中一尊石像",platforms:[{x:120,y:555,w:205,style:"mono"},{x:395,y:455,w:175,style:"mono"},{x:655,y:355,w:195,style:"stone"},{x:925,y:455,w:175,style:"mono"},{x:1195,y:555,w:205,style:"mono"}]},{id:"bousei-4",theme:"bousei",v:4,map:"盘星教",name:"后山庭",desc:"草坡与残柱，最贴近野地的一张",platforms:[{x:175,y:600,w:185,style:"grass"},{x:420,y:498,w:205,style:"grass"},{x:715,y:600,w:205,style:"grass"},{x:1e3,y:498,w:195,style:"grass"},{x:1250,y:415,w:170,style:"grass"}]}];function N(e){let o=2166136261;for(let l=0;l<e.length;l++)o^=e.charCodeAt(l),o=Math.imul(o,16777619);return o>>>0}function X(e){let o=e>>>0;return function(){o|=0,o=o+1831565813|0;let l=Math.imul(o^o>>>15,1|o);return l=l+Math.imul(l^l>>>7,61|l)^l,((l^l>>>14)>>>0)/4294967296}}function Le(e,o,l,t){const a=e.createLinearGradient(0,o,0,l);for(const n of t)a.addColorStop(n[0],n[1]);return a}function f(e,o,l,t,a,n){e.fillStyle=n,e.fillRect(o,l,t,a)}function se(e,o,l){e.beginPath(),e.moveTo(o[0][0],o[0][1]);for(let t=1;t<o.length;t++)e.lineTo(o[t][0],o[t][1]);e.closePath(),e.fillStyle=l,e.fill()}function Ge(e,o,l,t,a,n){e.save(),e.globalAlpha=a===void 0?1:a;const s=n&&n.dim||0,d=v=>{if(!s)return v;const i=parseInt(v.slice(1),16),g=1-s;return"rgb("+Math.round((i>>16&255)*g)+","+Math.round((i>>8&255)*g)+","+Math.round((i&255)*g)+")"},k=n&&n.w||132*t,m=168*t,u=n&&n.pw||16*t;f(e,o-k/2,l-m,u,m,d("#c9412d")),f(e,o+k/2-u,l-m,u,m,d("#a72c21")),f(e,o-k/2,l-m,3*t,m,d("#e8704b")),f(e,o+k/2-u,l-m,3*t,m,d("#cd5638")),f(e,o-k/2-2*t,l-11*t,u+4*t,11*t,d("#948c76")),f(e,o+k/2-u-2*t,l-11*t,u+4*t,11*t,d("#7f7864")),se(e,[[o-k/2-22*t,l-m-7*t],[o+k/2+22*t,l-m-7*t],[o+k/2+16*t,l-m+6*t],[o-k/2-16*t,l-m+6*t]],d("#c8432c")),f(e,o-k/2-6*t,l-m+7*t,k+12*t,8*t,d("#ab2f21")),f(e,o-7*t,l-m+13*t,14*t,17*t,d("#bd3928")),f(e,o-k/2+4*t,l-m+30*t,k-8*t,7*t,d("#a92e22")),e.restore()}function Pe(e,o,l,t,a){e.save(),e.globalAlpha=.28+a*.5;const n=e.createRadialGradient(o,l,2,o,l,52*t);n.addColorStop(0,"rgba(255,190,110,.9)"),n.addColorStop(1,"rgba(255,150,70,0)"),e.fillStyle=n,e.beginPath(),e.arc(o,l,52*t,0,Math.PI*2),e.fill(),e.restore(),f(e,o-9*t,l-12*t,18*t,22*t,"#f3d9a4"),f(e,o-9*t,l-14*t,18*t,4*t,"#3a2620"),f(e,o-9*t,l+9*t,18*t,3*t,"#3a2620"),f(e,o-1*t,l-11*t,2*t,20*t,"rgba(150,90,50,.5)")}function Ue(e,o,l,t){f(e,o-30*t,l-10*t,60*t,10*t,"#8b8571"),f(e,o-30*t,l-10*t,60*t,3*t,"#a8a28a"),f(e,o-20*t,l-18*t,40*t,9*t,"#948e79"),f(e,o-9*t,l-66*t,18*t,50*t,"#9e9782"),f(e,o-9*t,l-66*t,5*t,50*t,"#b6b096"),f(e,o-24*t,l-74*t,48*t,9*t,"#8b8571"),f(e,o-19*t,l-108*t,38*t,35*t,"#6f6a58");const a=e.createRadialGradient(o,l-92*t,2,o,l-92*t,54*t);a.addColorStop(0,"rgba(255,214,146,.85)"),a.addColorStop(1,"rgba(255,166,80,0)"),e.fillStyle=a,e.beginPath(),e.arc(o,l-92*t,54*t,0,Math.PI*2),e.fill(),f(e,o-12*t,l-103*t,24*t,25*t,"#f7e2b0"),f(e,o-12*t,l-103*t,24*t,3*t,"#e2c184"),se(e,[[o-35*t,l-108*t],[o+35*t,l-108*t],[o+15*t,l-128*t],[o-15*t,l-128*t]],"#77725e"),f(e,o-35*t,l-110*t,70*t,4*t,"#5f5b4a"),e.fillStyle="#8c8670",e.beginPath(),e.arc(o,l-133*t,5*t,0,Math.PI*2),e.fill()}function De(e,o,l,t,a){if(!(l-o<12)){f(e,o,t,l-o,a,"#9a9481"),e.save(),e.strokeStyle="rgba(92,88,70,.4)",e.lineWidth=1.4;for(let n=t+13;n<t+a-2;n+=14)e.beginPath(),e.moveTo(o,n),e.lineTo(l,n),e.stroke();e.restore(),f(e,o,t,l-o,6,"#b0aa92");for(let n=o+6;n<=l;n+=62)f(e,n-5,t-36,10,42,"#8d8771"),f(e,n-5,t-36,3.5,42,"#aaa48b"),f(e,n-8,t-40,16,5,"#a09a82");f(e,o,t-32,l-o,7,"#8d8771"),f(e,o,t-17,l-o,6,"#96907a")}}function Re(e,o,l,t,a,n){const s=(n-.5)*6;se(e,[[o-t/2+s,l],[o+t/2+s,l],[o+t/2-5+s*.6,l-a],[o-t/2+5+s*.6,l-a]],"#c6b992"),se(e,[[o-t/2+s,l],[o-t/2+t*.34+s,l],[o-t/2+t*.34+2+s*.6,l-a],[o-t/2+5+s*.6,l-a]],"#ded2ac"),e.strokeStyle="rgba(120,104,70,.28)",e.lineWidth=1.5;for(let d=1;d<5;d++){const k=l-a*(d/5);e.beginPath(),e.moveTo(o-t/2+4+s*.6,k),e.lineTo(o+t/2-4+s*.6,k),e.stroke()}f(e,o-t/2+s,l-16,t,5,"rgba(96,124,64,.5)")}function ze(e,o,l,t,a){e.save(),e.globalAlpha=a===void 0?1:a,e.fillStyle="#f2ece0",e.beginPath(),e.moveTo(o,l),e.lineTo(o+7*t,l),e.lineTo(o+3*t,l+9*t),e.lineTo(o+8*t,l+9*t),e.lineTo(o+4*t,l+18*t),e.lineTo(o-4*t,l+18*t),e.lineTo(o,l+9*t),e.lineTo(o-5*t,l+9*t),e.closePath(),e.fill(),e.restore()}function Ae(e,o,l,t,a,n){e.save(),e.globalAlpha=a,e.translate(o,l),e.rotate(n||0),f(e,-7,0,14,t,"#f6efdd"),f(e,-7,0,14,5,"#d9c7a0"),f(e,-2.5,10,5,t-22,"rgba(178,40,44,.72)"),f(e,-4.5,t-12,9,2.5,"rgba(178,40,44,.5)"),e.restore()}function Ve(e,o,l){e.save(),e.globalAlpha=.22,e.fillStyle="#000",e.beginPath(),e.ellipse(o.x+o.w/2,o.y+66,o.w*.5,11,0,0,Math.PI*2),e.fill(),e.restore()}function Oe(e,o,l){const t=ue[o.style]||ue.stone,a=o.h||t.h,n=o.y,s=o.x,d=o.w,k=X(N(o.style+Math.round(s)+"_"+Math.round(n)+"_"+Math.round(d)));if(o.style==="ofuda"&&(e.save(),e.globalAlpha=.35,e.strokeStyle="#cfe8df",e.lineWidth=1,e.beginPath(),e.moveTo(s+14,0),e.lineTo(s+14,n-6),e.stroke(),e.beginPath(),e.moveTo(s+d-14,0),e.lineTo(s+d-14,n-6),e.stroke(),e.restore()),o.style==="wood"){f(e,s,n,d,a,"#6b3a24"),f(e,s,n,d,a*.42,"#8d4f30"),f(e,s,n,d,4,"#b06a3e");for(let m=0;m<d;m+=46)f(e,s+m,n+a*.2,1.5,a*.8,"rgba(40,20,12,.35)");for(let m=18;m<d-10;m+=72)f(e,s+m,n+a,7,9,"#5a2f1e");f(e,s-3,n-6,9,a+10,"#9d2228"),f(e,s+d-6,n-6,9,a+10,"#9d2228"),f(e,s-3,n-6,3,a+10,"#c04a44"),f(e,s+d-6,n-6,3,a+10,"#c04a44")}else if(o.style==="stone"){f(e,s,n,d,a,"#8d8776"),f(e,s,n,d,5,"#b9b2a0"),f(e,s,n+5,d,3,"rgba(70,66,54,.35)");for(let m=0;m<d;m+=58)f(e,s+m,n+8,1.5,a-8,"rgba(60,56,46,.3)");for(let m=0;m<d;m+=22)k()>.55&&f(e,s+m,n-3,10+k()*12,4,"rgba(90,124,58,.75)");f(e,s,n+a,d,6,"#6b6656")}else if(o.style==="roof"){e.beginPath(),e.moveTo(s-10,n+2),e.quadraticCurveTo(s+4,n-8,s+22,n),e.lineTo(s+d-22,n),e.quadraticCurveTo(s+d-4,n-8,s+d+10,n+2),e.lineTo(s+d+10,n+12),e.quadraticCurveTo(s+d-4,n+6,s+d-22,n+12),e.lineTo(s+22,n+12),e.quadraticCurveTo(s+4,n+6,s-10,n+12),e.closePath(),e.fillStyle="#4a2b2e",e.fill(),f(e,s-4,n+12,d+8,a-12,"#332024"),e.strokeStyle="rgba(150,120,110,.4)",e.lineWidth=1;for(let m=14;m<d;m+=18)e.beginPath(),e.moveTo(s+m,n+12),e.lineTo(s+m,n+a),e.stroke();f(e,s+6,n+2,d-12,3,"rgba(210,180,160,.45)")}else if(o.style==="rope"){f(e,s,n,d,a,"#6d4a2c"),f(e,s,n,d*.5,a,"#795333"),f(e,s,n,d,4,"#a3764a"),e.fillStyle="#cbb894";for(let m=0;m<d;m+=24)e.beginPath(),e.ellipse(s+m+12,n+9,11,6,0,0,Math.PI*2),e.fill();e.strokeStyle="rgba(120,100,70,.5)",e.lineWidth=1;for(let m=0;m<d;m+=24)e.beginPath(),e.moveTo(s+m+4,n+4),e.lineTo(s+m+20,n+14),e.stroke();for(let m=34;m<d-20;m+=96)ze(e,s+m,n+15,1,.95)}else if(o.style==="mono"){f(e,s,n,d,a,"#b3a681"),f(e,s,n,d,6,"#d7cba6"),f(e,s,n+6,d,4,"rgba(80,70,48,.3)");for(let m=0;m<d;m+=74)f(e,s+m,n+10,2,a-10,"rgba(90,80,58,.35)");e.strokeStyle="rgba(110,96,68,.45)",e.lineWidth=2,e.beginPath();for(let m=0;m<d;m+=74)e.moveTo(s+m+30,n+14),e.lineTo(s+m+30,n+a-6);e.stroke(),f(e,s,n+a,d,5,"#8a7f5f")}else if(o.style==="grass"){f(e,s,n,d,a,"#5b6b3a"),f(e,s,n,d,7,"#6e8244"),e.strokeStyle="#8fae5c",e.lineWidth=2;for(let m=3;m<d;m+=7){const u=4+k()*9;e.beginPath(),e.moveTo(s+m,n),e.lineTo(s+m+(k()-.5)*6,n-u),e.stroke()}f(e,s,n+a,d,5,"#43361f")}else if(o.style==="ofuda"){e.save(),e.globalAlpha=.9,f(e,s,n,d,a,"rgba(210,240,232,.22)"),e.strokeStyle="rgba(190,232,220,.85)",e.lineWidth=1.5,e.strokeRect(s+.5,n+.5,d-1,a-1),f(e,s,n,d,3,"rgba(220,250,242,.9)");const m=e.createLinearGradient(0,n,0,n+40);m.addColorStop(0,"rgba(160,230,215,.28)"),m.addColorStop(1,"rgba(160,230,215,0)"),e.fillStyle=m,e.fillRect(s,n,d,40);for(let u=16;u<d-10;u+=44)Ae(e,s+u,n+a,26,.6,Math.sin(l*.04+u)*.1);e.restore()}}function Ie(e,o,l){for(const t of o.platforms)Ve(e,t);for(const t of o.platforms)Oe(e,t,l)}function pe(e,o,l,t,a,n){e.fillStyle=Le(e,0,h.H,[[0,"#c2d794"],[.32,"#93b56d"],[.62,"#5f8443"],[1,"#2b3d22"]]),e.fillRect(0,0,a,n);const s=300-l.x*.08,d=70-l.y*.05,k=e.createRadialGradient(s,d,10,s,d,560);if(k.addColorStop(0,"rgba(255,248,206,.62)"),k.addColorStop(.4,"rgba(240,240,170,.22)"),k.addColorStop(1,"rgba(190,210,130,0)"),e.fillStyle=k,e.fillRect(0,0,a,n),o.v===2){e.save(),e.globalAlpha=.13+Math.sin(t*.02)*.03,e.strokeStyle="#bfe9d8",e.lineWidth=1;const m=-l.x*.5,u=-l.y*.5;for(let v=-40;v<h.H;v+=44)for(let i=-40;i<h.W*.8;i+=50){const g=i+m+(v/44%2?25:0),j=v+u;e.beginPath();for(let C=0;C<6;C++){const H=Math.PI/3*C+Math.PI/6,D=g+Math.cos(H)*25,U=j+Math.sin(H)*25;C?e.lineTo(D,U):e.moveTo(D,U)}e.closePath(),e.stroke()}e.restore()}}function Ye(e,o,l){const t=e.createLinearGradient(0,0,0,560);t.addColorStop(0,"rgba(232,246,238,.95)"),t.addColorStop(.3,"rgba(206,228,196,.62)"),t.addColorStop(.72,"rgba(158,186,132,.16)"),t.addColorStop(1,"rgba(120,148,92,0)"),e.fillStyle=t,e.fillRect(0,0,h.W,560);const a=X(N(o.id+"ray"));e.save(),e.globalCompositeOperation="lighter";for(let i=0;i<4;i++){const g=470+i*190+a()*40,j=46+a()*26;e.beginPath(),e.moveTo(g,-30),e.lineTo(g+j,-30),e.lineTo(g+j+230,h.GROUND-60),e.lineTo(g+150,h.GROUND-60),e.closePath(),e.fillStyle="rgba(255,240,184,.085)",e.fill()}e.restore();const n=e.createLinearGradient(0,260,0,h.GROUND);n.addColorStop(0,"rgba(150,180,120,0)"),n.addColorStop(.55,"rgba(120,150,96,.18)"),n.addColorStop(1,"rgba(70,94,58,.34)"),e.fillStyle=n,e.fillRect(0,260,h.W,h.GROUND-260);const s=X(N(o.id+"leafbg"));for(let i=0;i<64;i++){const g=s()*h.W,j=40+s()*520,C=50+s()*95,H=j/620;e.fillStyle="rgba("+Math.round(38+H*18+s()*18)+","+Math.round(72+H*22+s()*30)+","+Math.round(34+s()*16)+","+(.1+s()*.14).toFixed(2)+")",e.beginPath(),e.ellipse(g,j,C,C*.66,0,0,Math.PI*2),e.fill()}const d=X(N(o.id+"far"));for(let i=0;i<7;i++){const g=70+i*210+d()*46,j=20+d()*22;f(e,g,150,j,h.GROUND-140,"rgba(34,32,20,.55)"),f(e,g,150,3.5,h.GROUND-140,"rgba(150,158,104,.32)"),f(e,g+j-3,150,3,h.GROUND-140,"rgba(20,24,14,.35)")}const k=X(N(o.id+"crown")),m=[[-50,56,205,128],[175,-18,195,112],[368,-54,180,98],[548,-96,160,78],[700,-108,130,62],[860,-100,150,72],[1020,-92,172,86],[1206,-44,190,104],[1404,22,210,134],[-40,190,130,120],[1478,200,132,124]];for(const i of m){const g=i[0],j=i[1],C=i[2],H=i[3];e.fillStyle="rgba(18,36,18,.94)",e.beginPath(),e.ellipse(g,j,C,H,0,0,Math.PI*2),e.fill();for(let D=0;D<11;D++){const U=k()*Math.PI*2,te=k(),V=g+Math.cos(U)*C*.62*te,ce=j+Math.sin(U)*H*.5*te-H*.1,ge=C*(.13+k()*.14);e.fillStyle="rgba("+Math.round(54+k()*30)+","+Math.round(92+k()*42)+","+Math.round(38+k()*24)+",.82)",e.beginPath(),e.ellipse(V,ce,ge,ge*.7,0,0,Math.PI*2),e.fill()}for(let D=0;D<6;D++){const U=g+(k()-.4)*C*1.15,te=j+(k()-.15)*H*1,V=C*(.07+k()*.08);e.fillStyle="rgba("+Math.round(160+k()*40)+","+Math.round(190+k()*40)+","+Math.round(96+k()*40)+",.5)",e.beginPath(),e.ellipse(U,te,V,V*.62,0,0,Math.PI*2),e.fill()}}const u=[[38,236,96,170],[1402,262,104,186]];for(const i of u){const g=i[0],j=i[1],C=i[2],H=i[3];e.fillStyle="rgba(16,32,16,.9)",e.beginPath(),e.ellipse(g,j,C,H,0,0,Math.PI*2),e.fill();for(let D=0;D<9;D++){const U=g+(k()-.5)*C*1.7,te=j+(k()-.5)*H*1.7,V=C*(.2+k()*.2);e.fillStyle="rgba("+Math.round(40+k()*26)+","+Math.round(74+k()*34)+","+Math.round(32+k()*20)+",.85)",e.beginPath(),e.ellipse(U,te,V,V*.78,0,0,Math.PI*2),e.fill()}}const v=e.createRadialGradient(760,90,10,760,90,430);v.addColorStop(0,"rgba(255,247,208,.42)"),v.addColorStop(1,"rgba(255,236,168,0)"),e.fillStyle=v,e.fillRect(320,0,900,560)}function S(e,o,l){const t=X(N(o.id+"mid"));if(o.v===1){const a=e.createLinearGradient(0,h.GROUND-320,0,h.GROUND);a.addColorStop(0,"rgba(232,240,196,0)"),a.addColorStop(1,"rgba(232,240,196,.20)"),e.fillStyle=a,e.fillRect(0,h.GROUND-320,h.W,320)}else if(o.v===2)for(let a=0;a<7;a++){const n=60+a*220;f(e,n,h.GROUND-256,22,256,"#48503f"),f(e,n,h.GROUND-256,7,256,"#6b7359"),f(e,n-9,h.GROUND-268,40,15,"#5c6450"),Ae(e,n+11,h.GROUND-206,52,.85,Math.sin(l*.03+a)*.06),Pe(e,n+11,h.GROUND-292,.7,.35+Math.sin(l*.05+a)*.15)}else if(o.v===3){f(e,0,h.GROUND-268,h.W,16,"#4a2d1a");for(let a=0;a<10;a++){const n=30+a*152;f(e,n,h.GROUND-268,24,268,"#5a3a22"),f(e,n,h.GROUND-268,7,268,"#7d5331"),Ae(e,n+12,h.GROUND-210,58,.85,Math.sin(l*.028+a*.7)*.07)}}else{for(let a=0;a<4;a++){const n=150+a*350+t()*60;e.save(),e.translate(n,h.GROUND-30-t()*30),e.rotate(-.26-t()*.2),Ge(e,0,0,.82+t()*.2,.42),e.restore()}for(let a=0;a<9;a++){const n=40+a*170+t()*50,s=90+t()*150;se(e,[[n,h.GROUND],[n+30,h.GROUND],[n+23,h.GROUND-s],[n+9,h.GROUND-s-18]],"rgba(54,52,40,.78)"),f(e,n+2,h.GROUND-s,6,s,"rgba(96,92,70,.35)")}}}function ne(e,o,l){const t=h.GROUND,a=720,n=6,d={1:560,2:520,3:540,4:480}[o.v]||560,k=1020*(d/560),m=56,u=.7,v=e.createRadialGradient(a,t-150,30,a,t-150,540);v.addColorStop(0,"rgba(26,22,14,.32)"),v.addColorStop(.55,"rgba(26,22,14,.15)"),v.addColorStop(1,"rgba(26,22,14,0)"),e.fillStyle=v,e.fillRect(0,0,h.W,t);const i=d*Math.pow(u,n-1),g=t+2,j=t-3-(n-1)*m,C=k*.15,H=k/2*(i/d)+6,D=W=>j+(g-j)*Math.pow(1-W,1.35),U=W=>C+(H-C)*((W-g)/(j-g)),te=[];for(let W=0;W<n;W++){const z=d*Math.pow(u,W);te.push({h:z,s:z/168,baseY:t-3-W*m,w:k*(z/d),pw:Math.max(5,17*(z/168))})}for(let W=n-1;W>=1;W--){const z=te[W],_=U(z.baseY)-2,I=z.w/2+z.pw/2+14;if(I-_<8)continue;const B=z.baseY,Q=W===1?t:te[W-1].baseY+6;for(const $ of[-1,1]){const Ce=a+$*_,Fe=a+$*I,me=Math.min(Ce,Fe),Ne=Math.abs(Fe-Ce);f(e,me,B,Ne,Q-B,"#8f8a75"),f(e,me,B,Ne,8,"#b3ac95"),f(e,me,B+8,Ne,4,"rgba(46,42,30,.22)"),e.strokeStyle="rgba(76,72,56,.18)",e.lineWidth=1;for(let Te=B+30;Te<Q-4;Te+=22)e.beginPath(),e.moveTo(me,Te),e.lineTo(me+Ne,Te),e.stroke()}}const V=X(N(o.id+"bush")),ce=(W,z,_,I)=>{e.fillStyle="rgba(22,40,20,.95)",e.beginPath(),e.ellipse(W,z-I*.4,_,I*.62,0,0,Math.PI*2),e.fill();for(let B=0;B<8;B++){const Q=W+(V()-.5)*_*1.6,$=z-I*.42+(V()-.5)*I*.8,Ce=I*(.2+V()*.2);e.fillStyle=B%2?"rgba(58,96,40,.92)":"rgba(94,136,56,.78)",e.beginPath(),e.ellipse(Q,$,Ce,Ce*.72,0,0,Math.PI*2),e.fill()}for(let B=0;B<5;B++)e.fillStyle="rgba(176,206,104,.34)",e.beginPath(),e.ellipse(W+(V()-.5)*_*1.2,z-I*.68+(V()-.5)*I*.5,I*.13,I*.085,0,0,Math.PI*2),e.fill()};ce(a-C-62,t+4,104,84),ce(a-C-196,t+4,78,62),ce(a+C+62,t+4,104,84),ce(a+C+196,t+4,78,62);const ge=t-42;De(e,0,a-C-4,ge,42),De(e,a+C+4,h.W,ge,42);const Se=16;for(let W=0;W<Se;W++){const z=D(W/Se),_=D((W+1)/Se),I=U(z),B=U(_),Q=1-W/Se*.58,$=Math.max(2,Math.min(10,(z-_)*.42));e.beginPath(),e.moveTo(a-I,z-$),e.lineTo(a+I,z-$),e.lineTo(a+B,_),e.lineTo(a-B,_),e.closePath(),e.fillStyle="rgb("+Math.round(146*Q)+","+Math.round(139*Q)+","+Math.round(118*Q)+")",e.fill(),f(e,a-I,z-$,I*2,$,"rgb("+Math.round(82*Q)+","+Math.round(78*Q)+","+Math.round(66*Q)+")"),e.strokeStyle="rgba(242,236,212,"+(.62*Q).toFixed(3)+")",e.lineWidth=1.8,e.beginPath(),e.moveTo(a-I,z-$),e.lineTo(a+I,z-$),e.stroke(),e.strokeStyle="rgba(72,68,54,"+(.4*Q).toFixed(3)+")",e.lineWidth=2.4,e.beginPath(),e.moveTo(a-I,z-$),e.lineTo(a-B,_),e.stroke(),e.beginPath(),e.moveTo(a+I,z-$),e.lineTo(a+B,_),e.stroke()}const he=e.createLinearGradient(0,g,0,j);he.addColorStop(0,"rgba(235,228,205,.10)"),he.addColorStop(1,"rgba(235,228,205,0)"),e.beginPath(),e.moveTo(a-C*.42,g),e.lineTo(a+C*.42,g),e.lineTo(a+H*.42,j),e.lineTo(a-H*.42,j),e.closePath(),e.fillStyle=he,e.fill();for(let W=te.length-1;W>=0;W--){const z=te[W];Ge(e,a,z.baseY,z.s,.97,{dim:W*.045,w:z.w,pw:z.pw})}const F=e.createRadialGradient(a,j-40,6,a,j-40,210);F.addColorStop(0,"rgba(255,216,156,.34)"),F.addColorStop(1,"rgba(255,190,120,0)"),e.fillStyle=F,e.beginPath(),e.arc(a,j-40,210,0,Math.PI*2),e.fill(),Ue(e,a-C-112,t-4,1.18),Ue(e,a+C+112,t-4,1.18)}function ye(e,o,l){const t=h.GROUND;if(f(e,0,t,h.W,h.H-t,"#20261a"),o.v===1){for(let n=t;n<h.H;n+=34){const s=(n-t)/34;f(e,0,n,h.W,31,Math.round(s)%2?"#a49c86":"#b3ab93"),f(e,0,n,h.W,4,"#cfc6ab"),f(e,0,n+31,h.W,3,"rgba(48,44,34,.42)");for(let d=s%2?26:60;d<h.W;d+=96)f(e,d,n,2,31,"rgba(64,60,46,.22)")}f(e,0,t-6,h.W,6,"#c3bba0");for(let n=0;n<h.W;n+=30)f(e,n,t-4,18,4,"rgba(96,132,58,.62)");const a=X(N(o.id+"sun"));e.save(),e.globalCompositeOperation="lighter";for(let n=0;n<9;n++){const s=40+a()*(h.W-80),d=t+18+a()*(h.H-t-34),k=e.createRadialGradient(s,d,4,s,d,96);k.addColorStop(0,"rgba(255,246,196,.26)"),k.addColorStop(1,"rgba(255,240,170,0)"),e.fillStyle=k,e.beginPath(),e.ellipse(s,d,110,28,0,0,Math.PI*2),e.fill()}e.restore()}else if(o.v===2){f(e,0,t,h.W,h.H-t,"#4a4a3c");for(let a=t;a<h.H;a+=26)f(e,0,a,h.W,24,"#7c7866"),f(e,0,a,h.W,3,"#96917c");f(e,0,t-5,h.W,5,"#a49d86")}else if(o.v===3){f(e,0,t,h.W,h.H-t,"#3a2618");for(let a=0;a<h.W;a+=66)f(e,a,t,60,44,"#6b462a"),f(e,a,t,60,4,"#8a5c37"),f(e,a,t+40,60,4,"rgba(30,18,10,.5)");f(e,0,t-4,h.W,4,"#8a5c37");for(let a=0;a<h.W;a+=330)f(e,a,t-120,22,120,"#5c3a22"),f(e,a,t-120,6,120,"#7d5231")}else{f(e,0,t,h.W,h.H-t,"#3a3529");const a=X(N(o.id+"rock"));for(let n=-20;n<h.W+20;n+=74){const s=12+a()*22;se(e,[[n,t+2],[n+20,t-s*.5],[n+52,t-s*.2],[n+78,t+2]],"#5d5741"),f(e,n,t+2,78,h.H-t,n%148?"#4a4534":"#443f30")}f(e,0,t,h.W,5,"#6d6750");for(let n=0;n<h.W;n+=46)a()>.5&&f(e,n,t-3,14,4,"rgba(96,128,58,.55)")}}function Je(e,o,l,t,a,n){e.fillStyle=Le(e,0,h.H,[[0,"#07070b"],[.4,"#150e13"],[.72,"#26141a"],[1,"#0b0709"]]),e.fillRect(0,0,a,n);const s=640-l.x*.05,d=120-l.y*.04,k=e.createRadialGradient(s,d,20,s,d,460);k.addColorStop(0,"rgba(150,50,60,.22)"),k.addColorStop(1,"rgba(60,10,20,0)"),e.fillStyle=k,e.fillRect(0,0,a,n);const m=X(N(o.id+"star"));for(let u=0;u<70;u++){const v=(m()*a+l.x*.06)%a,i=m()*240;e.globalAlpha=.15+m()*.5,f(e,v,i,1.5,1.5,"#d9c9d6")}e.globalAlpha=1}function _e(e,o,l,t,a,n){const s=720-(1-(a===void 0?.22:a))*t.x,d=h.GROUND-(1-(n===void 0?.18:n))*t.y,k=[{rx:245,ry:84,cy:d-234,s:.55,n:8,body:"rgba(30,19,21,.96)",roof:"rgba(44,28,31,.97)",win:"rgba(255,166,90,.16)"},{rx:355,ry:100,cy:d-166,s:.72,n:9,body:"rgba(35,22,24,.97)",roof:"rgba(50,32,35,.98)",win:"rgba(255,170,94,.2)"}];for(const m of k){const u=m.n;for(let v=0;v<=u;v++){const i=.04*Math.PI+Math.PI*.92*(v/u),g=Math.sin(i),j=s+Math.cos(i)*m.rx,C=m.cy+g*m.ry;if(j<-280||j>h.W+280)continue;const H=(150+v*53%42)*m.s,D=(64+v*29%14)*m.s,U=D*.52;f(e,j-H/2,C-U,H,U+2,m.body),se(e,[[j-H/2-8,C-U+1],[j+H/2+8,C-U+1],[j+H/2-2,C-D],[j-H/2+2,C-D]],m.roof),f(e,j-H/2+2,C-D-3,H-4,3,m.roof),v%2===0&&(f(e,j-H/4-4,C-U*.72,8,5,m.win),f(e,j+H/4-4,C-U*.72,8,5,m.win))}}}function re(e,o,l,t,a,n){const s=n<0,d=s?"#1d1517":"#2a1d1c",k=s?"#2b2124":"#3b2b28",m=s?"#322326":"#402c2e",u=a*.52;f(e,o-t/2,l-u,t,u+3,d),f(e,o-t/2+2,l-u,t*.46,u,k),f(e,o-t/2,l-u,t,Math.min(8,u*.3),"rgba(8,5,6,.55)");for(let i=-t/2+t/4;i<t/2-2;i+=t/4)f(e,o+i-1.5,l-u+5,3,u-5,"rgba(12,8,9,.5)");se(e,[[o-t/2-10,l-u+1],[o+t/2+10,l-u+1],[o+t/2-2,l-a],[o-t/2+2,l-a]],m),e.strokeStyle="rgba(14,9,11,.4)",e.lineWidth=1;for(let i=-t/2+8;i<t/2-2;i+=8)e.beginPath(),e.moveTo(o+i,l-a+4),e.lineTo(o+i+3,l-u+1),e.stroke();f(e,o-t/2+2,l-a-4,t-4,5,s?"#4a2f33":"#5a3a3d"),f(e,o-t/2+2,l-a-4,t-4,1.6,"rgba(220,190,170,.26)"),f(e,o-t/2-10,l-u+1,t+20,2,"rgba(190,150,120,.18)");const v=Math.max(1,Math.round(t/62));for(let i=0;i<v;i++){const g=o-t/2+t/(v+1)*(i+1);f(e,g-6,l-u*.74,12,8,"rgba(255,178,100,.45)")}}function O(e,o,l,t,a){const s=[[l,138],[560,106],[430,94],[300,86],[150,88],[-280,96]],d=u=>{if(u>=s[0][0])return s[0][1];for(let v=1;v<s.length;v++)if(u>=s[v][0]){const i=s[v-1],g=s[v];return i[1]+(g[1]-i[1])*((i[0]-u)/(i[0]-g[0]))}return s[s.length-1][1]};e.beginPath(),e.moveTo(o-d(-280),-280);for(let u=-280;u<l;u+=16)e.lineTo(o-d(u),u);e.lineTo(o-d(l),l),e.lineTo(o+d(l),l);for(let u=l;u>-280;u-=16)e.lineTo(o+d(u),u);e.closePath(),e.fillStyle="#2b2420",e.fill(),e.beginPath(),e.moveTo(o-d(-280),-280);for(let u=-280;u<=l;u+=16)e.lineTo(o-d(u),u);for(let u=l;u>=-280;u-=16)e.lineTo(o-d(u)*.3,u);e.closePath(),e.fillStyle="#3a312a",e.fill(),e.save(),e.beginPath(),e.moveTo(o-d(-280),-280);for(let u=-280;u<l;u+=16)e.lineTo(o-d(u),u);e.lineTo(o-d(l),l),e.lineTo(o+d(l),l);for(let u=l;u>-280;u-=16)e.lineTo(o+d(u),u);e.closePath(),e.clip();const k=e.createLinearGradient(o-150,0,o+150,0);k.addColorStop(0,"rgba(255,228,192,.10)"),k.addColorStop(.3,"rgba(255,228,192,.03)"),k.addColorStop(.62,"rgba(0,0,0,.05)"),k.addColorStop(1,"rgba(0,0,0,.42)"),e.fillStyle=k,e.fillRect(o-160,-280,320,l- -280),e.restore(),e.strokeStyle="rgba(14,10,8,.55)",e.lineWidth=3;for(let u=0;u<11;u++){const v=-.88+u*.176;e.beginPath();for(let i=-280;i<=l;i+=26){const g=d(i),j=o+v*g*.94+Math.sin(i*.011+u*1.7)*g*.03;i===-280?e.moveTo(j,i):e.lineTo(j,i)}e.stroke()}e.strokeStyle="rgba(150,124,96,.22)",e.lineWidth=8,e.beginPath(),e.moveTo(o-d(-280),-280);for(let u=-280;u<=l;u+=16)e.lineTo(o-d(u),u);e.stroke();for(let u=0;u<4;u++){const v=l-140-u*150,i=d(v)+8,g=9+u*1.2;e.fillStyle="rgba(8,5,4,.4)",e.beginPath(),e.ellipse(o,v+g*.8,i*.98,g*.42,0,0,Math.PI*2),e.fill();const j=e.createLinearGradient(o,v-g,o,v+g);j.addColorStop(0,"#c2ad84"),j.addColorStop(.38,"#a8926a"),j.addColorStop(.82,"#7d6b4c"),j.addColorStop(1,"#55462f"),e.fillStyle=j,e.beginPath(),e.roundRect?e.roundRect(o-i,v-g,i*2,g*2,g):e.rect(o-i,v-g,i*2,g*2),e.fill(),e.save(),e.beginPath(),e.roundRect?e.roundRect(o-i,v-g,i*2,g*2,g):e.rect(o-i,v-g,i*2,g*2),e.clip(),e.strokeStyle="rgba(66,52,34,.5)",e.lineWidth=2;for(let C=-i;C<i;C+=12)e.beginPath(),e.moveTo(o+C,v-g),e.lineTo(o+C+7,v+g),e.stroke();e.strokeStyle="rgba(255,246,214,.24)",e.lineWidth=1.5,e.beginPath(),e.moveTo(o-i+10,v-g*.45),e.lineTo(o+i-10,v-g*.45),e.stroke(),e.restore();for(let C=-i+32;C<=i-32;C+=58)ze(e,o+C,v+g-1,.95,.85)}const m=e.createRadialGradient(o,l-40,20,o,l-40,380);m.addColorStop(0,"rgba(255,180,110,.16)"),m.addColorStop(1,"rgba(255,150,80,0)"),e.fillStyle=m,e.fillRect(o-400,l-420,800,460)}function J(e,o,l){const t=h.GROUND,a=720,n=[],s=10,d=470,k=120,m=X(N(o.id+"ring"));for(let g=0;g<=s;g++){const j=.035*Math.PI+Math.PI*.93*(g/s),C=Math.sin(j);n.push({x:a+Math.cos(j)*d,y:t+26-(1-C)*k,dep:C,w:146+m()*42,h:56+m()*18})}n.sort((g,j)=>g.y-j.y);const u=e.createLinearGradient(0,t-340,0,t+4);u.addColorStop(0,"rgba(26,20,17,.18)"),u.addColorStop(.45,"rgba(40,32,26,.66)"),u.addColorStop(1,"rgba(60,50,40,.95)"),e.fillStyle=u,e.fillRect(0,t-340,h.W,344);for(let g=0;g<14;g++)e.fillStyle="rgba(190,164,132,"+(.012+g*.011).toFixed(3)+")",e.fillRect(0,t-330+g*24,h.W,1);_e(e,o,l,{x:0,y:0},1,1);const v=e.createLinearGradient(0,t-96,0,t+8);v.addColorStop(0,"rgba(12,8,9,0)"),v.addColorStop(.7,"rgba(12,8,9,.4)"),v.addColorStop(1,"rgba(12,8,9,.08)"),e.fillStyle=v,e.fillRect(0,t-96,h.W,104),f(e,0,t,h.W,h.H-t,"#1b1714");const i=[[0,9,26],[9,15,34],[24,20,44],[44,26,56]];for(let g=0;g<i.length;g++){const j=i[g][0],C=i[g][1],H=i[g][2],D=t+j;for(let U=-(g%2*H*.5);U<h.W;U+=H)f(e,U+1.5,D+1,H-3,C-2,g%2?"#42382f":"#3b3129"),f(e,U+1.5,D+1,H-3,1.5,"rgba(190,164,132,.14)"),f(e,U+1.5,D+C-2.5,H-3,1.5,"rgba(0,0,0,.32)")}if(f(e,0,t-2,h.W,3,"rgba(176,146,116,.22)"),o.v===4)for(let g=0;g<3;g++){const j=40+g*82;e.strokeStyle="#9c8b6b",e.lineWidth=8-g*2,e.beginPath(),e.moveTo(0,j),e.quadraticCurveTo(h.W/2,j+30,h.W,j),e.stroke();for(let C=100;C<h.W;C+=210)ze(e,C,j+10+g*2,1,.75)}O(e,a,t,l,o);for(const g of n)re(e,g.x,g.y,g.w,g.h,g.dep);if(o.v===2)for(let g=0;g<6;g++)Pe(e,150+g*215,t+56,1.05,.42+Math.sin(l*.05+g)*.18);else if(o.v===3){const g=e.createRadialGradient(a,t+54,6,a,t+54,200);g.addColorStop(0,"rgba(140,235,220,.42)"),g.addColorStop(1,"rgba(60,150,150,0)"),e.fillStyle=g,e.beginPath(),e.ellipse(a,t+56,200,22,0,0,Math.PI*2),e.fill()}}function ke(e,o,l,t,a,n){e.fillStyle=Le(e,0,h.H,[[0,"#f3ead2"],[.35,"#e4d5b4"],[.7,"#cdbd96"],[1,"#9c916f"]]),e.fillRect(0,0,a,n),e.fillStyle="rgba(120,130,96,.5)",e.beginPath(),e.moveTo(0,300);for(let d=0;d<=a;d+=80)e.lineTo(d,300-Math.sin(d*.006+l.x*.001)*46-30);e.lineTo(a,n),e.lineTo(0,n),e.closePath(),e.fill();const s=o.v===2?6:3;e.save(),e.globalCompositeOperation="lighter";for(let d=0;d<s;d++){const k=(d*260+120-l.x*.25)%(a+260)-100,m=60+d%3*34,u=e.createLinearGradient(k,0,k+m,n),v=(o.v===2?.2:.12)*(.7+Math.sin(t*.01+d)*.3);u.addColorStop(0,"rgba(255,246,210,"+v+")"),u.addColorStop(1,"rgba(255,240,190,0)"),e.fillStyle=u,e.beginPath(),e.moveTo(k,0),e.lineTo(k+m,0),e.lineTo(k+m+140,n),e.lineTo(k+40,n),e.closePath(),e.fill()}e.restore()}function x(e,o,l){const t=X(N(o.id+"mono"));if(o.v===4){for(let a=0;a<12;a++){const n=40+a*130+t()*40;f(e,n,330,16+t()*8,260,"rgba(74,66,44,.85)"),e.fillStyle="rgba(86,104,58,.85)",e.beginPath(),e.ellipse(n+8,300+t()*40,76,46,0,0,Math.PI*2),e.fill()}e.fillStyle="rgba(110,138,70,.7)",e.beginPath(),e.moveTo(0,h.GROUND-40);for(let a=0;a<=h.W;a+=100)e.lineTo(a,h.GROUND-40-Math.sin(a*.008)*26);e.lineTo(h.W,h.GROUND),e.lineTo(0,h.GROUND),e.closePath(),e.fill()}else if(o.v!==2)for(let a=0;a<15;a++){const n=40+a*96+t()*30;Re(e,n,h.GROUND-20,52,300,t())}}function fe(e,o,l){const t=X(N(o.id+"pillars"));if(o.v===1)for(let a=0;a<7;a++){const n=30+a*210;Re(e,n,h.GROUND-10,62,330,.4),e.save(),e.globalAlpha=.22,e.fillStyle="#4a4028",se(e,[[n-26,h.GROUND],[n+26,h.GROUND],[n+150,h.GROUND+30],[n+96,h.GROUND+30]],"#4a4028"),e.restore()}else if(o.v===2){const n=h.W/8,s=58,d=300,k=h.GROUND-4;for(let m=0;m<8;m++){const u=Math.round(n*(m+.5));e.fillStyle="rgba(74,64,42,.18)",e.beginPath(),e.ellipse(u+16,k+4,s*.95,7,0,0,Math.PI*2),e.fill(),f(e,u-s/2,k-d,s,d,"#a89a72"),f(e,u-s/2,k-d,s*.34,d,"#d6c9a2"),f(e,u+s/2-s*.22,k-d,s*.22,d,"rgba(96,84,58,.28)"),f(e,u-s/2,k-d,s,10,"#e0d4ac"),f(e,u-s/2,k-9,s,9,"#8f8360"),f(e,u-s/2,k-d*.62,s,2.5,"rgba(104,92,64,.35)")}}else if(o.v===3){for(let n=0;n<8;n++){const s=20+n*190;Re(e,s,h.GROUND-30,70,340,.5)}const a=720;f(e,a-46,h.GROUND-150,92,150,"#b7aa86"),f(e,a-46,h.GROUND-150,28,150,"#cdc1a0"),e.fillStyle="#b7aa86",e.beginPath(),e.arc(a,h.GROUND-168,30,0,Math.PI*2),e.fill(),e.fillStyle="rgba(90,80,58,.5)",e.beginPath(),e.arc(a,h.GROUND-168,30,Math.PI*.15,Math.PI*.85),e.fill()}else{for(let a=0;a<4;a++){const n=180+a*330+t()*60;Re(e,n,h.GROUND-30,46,180,.7)}e.fillStyle="rgba(104,132,66,.85)";for(let a=0;a<22;a++){const n=t()*h.W,s=h.GROUND+6+t()*60;e.beginPath(),e.ellipse(n,s,30+t()*30,6+t()*5,0,0,Math.PI*2),e.fill()}}}function be(e,o,l){const t=h.GROUND;if(o.v===1||o.v===2){f(e,0,t,h.W,h.H-t,"#8d8266");for(let a=t;a<h.H;a+=44)for(let n=-(a/44%2)*60;n<h.W;n+=120)f(e,n+2,a+2,116,40,(n+a)/44%2?"#c3b795":"#bcb08e"),f(e,n+2,a+2,116,3,"#d8cdaa");f(e,0,t-5,h.W,5,"#d2c6a2"),e.strokeStyle="rgba(120,108,78,.35)",e.lineWidth=2;for(let a=40;a<h.W;a+=300)e.beginPath(),e.moveTo(a,t+8),e.lineTo(a+120,h.H),e.stroke()}else if(o.v===3){f(e,0,t,h.W,h.H-t,"#9a8d6c");for(let a=0;a<h.W;a+=154)f(e,a,t,150,h.H-t,a%308?"#b9ac87":"#b0a37e"),f(e,a,t,150,4,"#d0c39c");f(e,0,t-6,h.W,6,"#cabd96")}else{f(e,0,t,h.W,h.H-t,"#3f5426"),f(e,0,t,h.W,10,"#6b8a3c");const a=X(N(o.id+"grass"));for(let n=0;n<260;n++){const s=a()*h.W,d=t+4+a()*90;e.strokeStyle=a()>.5?"rgba(140,176,86,.7)":"rgba(96,132,56,.7)",e.lineWidth=2,e.beginPath(),e.moveTo(s,d),e.lineTo(s+(a()-.5)*8,d-6-a()*10),e.stroke()}for(let n=0;n<26;n++){const s=a()*h.W,d=t+6+a()*70;f(e,s,d,3,3,a()>.5?"#f0e6a8":"#e8c2c8")}f(e,0,t-4,h.W,4,"#7d9c46")}}function de(e,o,l){const t=h.GROUND;if(o.theme==="kyoto"){const a=X(N(o.id+"near"));for(let n=0;n<10;n++){const s=60+n*150+a()*40;e.strokeStyle="rgba(60,86,38,.85)",e.lineWidth=3;for(let d=0;d<4;d++)e.beginPath(),e.moveTo(s+d*5,t+46),e.lineTo(s+d*5+6,t+20-a()*12),e.stroke()}if(o.v===3){f(e,0,30,h.W,20,"#4a2d1a");for(let n=40;n<h.W;n+=88)Ae(e,n,50,74,.9,Math.sin(l*.03+n*.01)*.05)}}else if(o.theme==="hoju"){if(o.v===1)for(let a=0;a<7;a++)Pe(e,90+a*210,t-42,1,.55+Math.sin(l*.04+a)*.2);else if(o.v===2)for(let a=0;a<6;a++)Pe(e,150+a*240,t-60,.9,.5+Math.sin(l*.05+a)*.25)}else if(o.v===1){const a=X(N(o.id+"dust"));for(let n=0;n<30;n++){const s=(a()*h.W+l*6)%h.W,d=120+a()*420;e.globalAlpha=.2+a()*.4,f(e,s,d,2,2,"#fff6d8")}e.globalAlpha=1}}let oe=null,ee={};function ae(e,o,l,t){oe!==o&&(oe=o,ee={});let a=ee[l];const n=96;if(!a){a=document.createElement("canvas"),a.width=h.W+n*2,a.height=h.H+n*2;const s=a.getContext("2d");if(!s){t(e);return}s.translate(n,n),t(s),ee[l]=a}e.drawImage(a,-n,-n)}function He(e,o,l,t,a){const n=o.theme,s=a&&a.w||h.VW,d=a&&a.h||h.VH;n==="kyoto"?pe(e,o,l,t,s,d):n==="hoju"?Je(e,o,l,t,s,d):ke(e,o,l,t,s,d),e.save(),e.translate(-l.x*.22,-l.y*.18),a&&a.cacheStatic&&n!=="hoju"?ae(e,o,"far",u=>{n==="kyoto"?Ye(u,o,0):x(u,o,0)}):n==="kyoto"?Ye(e,o,t):n==="bousei"&&x(e,o,t),e.restore(),e.save(),e.translate(-l.x*.55,-l.y),n==="kyoto"?S(e,o,t):n==="bousei"&&fe(e,o,t),e.restore(),e.save(),e.translate(-l.x,-l.y);const k=u=>{n==="kyoto"?(ye(u,o,t),ne(u,o,t)):n==="hoju"?J(u,o,t):be(u,o,t)};a&&a.cacheStatic?ae(e,o,"ground",k):k(e),Ie(e,o,t),de(e,o,t),e.restore();const m=e.createRadialGradient(s/2,d*.48,d*.42,s/2,d*.48,d*1.05);m.addColorStop(0,"rgba(0,0,0,0)"),m.addColorStop(1,n==="bousei"?"rgba(70,56,30,.42)":n==="kyoto"?"rgba(20,26,12,.24)":"rgba(0,0,0,.5)"),e.fillStyle=m,e.fillRect(0,0,s,d)}function we(e,o,l){const t=ue[o.style]||ue.stone,a=o.h||t.h;e.save(),e.strokeStyle="rgba(120,240,210,.95)",e.lineWidth=2,e.setLineDash([6,4]),e.strokeRect(o.x-l.x-2,o.y-l.y-8,o.w+4,a+12),e.setLineDash([]),e.fillStyle="rgba(120,240,210,.95)",e.fillRect(o.x-l.x-6,o.y-l.y+a/2-12,6,24),e.fillRect(o.x+o.w-l.x,o.y-l.y+a/2-12,6,24),e.fillRect(o.x-l.x+o.w/2-14,o.y-l.y+a,28,5),e.font='bold 11px "Microsoft YaHei", sans-serif',e.textAlign="center",e.fillStyle="rgba(8,20,18,.8)";const n=Math.round(o.w)+"px · "+t.name,s=e.measureText(n).width+12;e.fillRect(o.x-l.x+o.w/2-s/2,o.y-l.y-26,s,16),e.fillStyle="#9ff0da",e.fillText(n,o.x-l.x+o.w/2,o.y-l.y-14),e.restore()}A.HuaiyuMaps={HY:h,HY_STYLE:ue,MAPS:K,drawScene:He,drawPlatforms:Ie,drawPlatform:Oe,drawPlatformGizmo:we,seedOf:N,rng:X}})(window),(function(A){"use strict";var h=960,ue=540,K={五条悟:{img:"npc/gaozhuan-wutiaowu.png",side:"r",color:"#8fc9ff"},夏油杰:{img:"npc/gaozhuan-xiayoujie.png",side:"l",color:"#c8a0ff"},天内理子:{img:"npc/tianneilizi.png",side:"l",color:"#ffc9dd"},黑井美里:{img:"npc/heijing-meili.png",side:"l",color:"#ffdfa6"},伏黑甚尔:{img:"npc/fuhei-shener.png",side:"l",color:"#e8e8f0"}};function N(r){return{who:r[0],text:r[1],cg:r[2]||null,bg:r[3]||null}}var X=[["旁白","护卫第三日，15:00"],["旁白","悬赏结束四小时后，一行人终于踏进高专结界内。"],["夏油杰","已经到高专结界内部了，大家辛苦了。"],["天内理子","哎……这下就能安心了吧？"],["黑井美里","是啊。"],["夏油杰","悟，真的辛苦你了。"],["五条悟","哼，我再也不要照顾小鬼了。"],["旁白","说罢，五条悟松了口气，解开了那三日里一刻未停的无下限术式——"]].map(N),Le=[["旁白","下一瞬，一柄长刀自背后贯穿了他的胸口。","bg/HY01.jpg"],["夏油杰","……这不可能，这里可是高专结界的内部啊！"],["五条悟","我们是不是……在哪儿见过？"],["伏黑甚尔","别在意，我也和你一样，记不住男人的名字。"],["旁白","同一时间，夏油杰的咒灵已抢先扑上，将来人整个吞入腹中。","bg/HY02.jpg"],["夏油杰","悟！"],["五条悟","没问题。虽然术式没赶上，但我避开了内脏，还用咒力强化了身体，没让刀划动。"],["五条悟","就像用别针穿过毛衣一样，真的没问题。"],["五条悟","优先保护天内，我来对付他。杰，你们先去天元大人那里。"],["夏油杰","……千万别大意。我们走吧。"],["五条悟","你当我是谁啊！"],["旁白","咒灵被自内而外劈开，伏黑甚尔挣脱而出，扫了一眼空无一人的身后。"],["伏黑甚尔","星浆体不在啊。本想靠刚才那下解决掉你的……我也生疏了。"],["五条悟","天内理子的悬赏已经取消了，蠢货。"],["伏黑甚尔","是我取消的。"],["伏黑甚尔","对付你这种没有破绽的家伙，就得有缓有急，给你伪造出好几个假终点。"],["伏黑甚尔","悬赏要是没有时限，你到最后都不会解除术式吧。"],["五条悟","……啊，这样。"],["五条悟","说起来 —— 你到底图什么？"],["伏黑甚尔","嘛，最近有手头有点紧，三千万。预付一半，事成结清。"],["五条悟","……那我出双倍？"],["伏黑甚尔","（他没有立刻回答，只是把刀在手里转了半圈。）"]].map(N),f=Le.slice(0,9),se=[["五条悟","喂喂，你没听见吗？带天内先走啊，杰。"],["夏油杰","少逞强了，悟，这家伙能悄无声息的潜入结界，放着你一个人应付太危险了。"],["五条悟","哈？你这是在小瞧我吗？"],["夏油杰","只是不想失去最强的搭档而已。咒灵，把那个人吐出来！"],["夏油杰","悟，并肩作战吧。"]].map(N),Ge=[["伏黑甚尔","钱是好东西。不过杀掉「最强」这件事，我不打算卖给第二个人。"],["旁白","六眼里，没有半点咒力的流动……"],["旁白","五条悟　VS　伏黑甚尔"]].map(N),Pe=[["旁白","甚尔思索良久，最终还是将刀收回鞘中。"],["五条悟","（他一番摸索，不知从哪里掏出来一大堆黑卡，让伏黑甚尔看得目瞪口呆。）","bg/HY05.jpg"],["五条悟","爽快，咒术师人手不足，要是有兴趣跳槽的话可以找我。","bg/HY05.jpg"],["伏黑甚尔","……真的假的？","bg/HY05.jpg"],["五条悟","真的，真得不能再真了。","bg/HY05.jpg"],["伏黑甚尔","我……考虑考虑吧。"],["旁白","暴君接过沉甸甸的一叠黑卡，转身走进鸟居的阴影里，消失不见"],["旁白","最强以最强的手段，守护了这个夏天。"]].map(N),Ue=[["旁白","杀气比刀更快。五条悟在刀尖抵达前半寸，侧身让了开去。","bg/HY03.jpg"],["伏黑甚尔","……哦。"],["旁白","一瞬的错位里，夏油杰的咒灵已经从侧面扑上，把来人逼退了三步。"],["五条悟","杰。"],["夏油杰","我知道。"],["五条悟","这里交给我，你带天内和黑井先走。"],["夏油杰","……你可别死啊。"],["五条悟","你当我是谁啊！"],["旁白","结界里的空气静了一瞬 —— 最强的术式，终于完全展开。"]].map(N),De=[["旁白","伏黑甚尔被「苍」按进碎裂的石阶里，天逆鉾脱手滚落。"],["伏黑甚尔","连术式都用不了的猴子，输给被上天眷顾的小鬼，也没什么好抱怨的。","bg/HY04.jpg"],["五条悟","少来。你差点就赢了呢。","bg/HY04.jpg"],["伏黑甚尔","是「差点」啊。……真没劲。","bg/HY04.jpg"],["旁白","暴君之刃，终究没能突破无限。"]].map(N),Re=[["旁白","薨星宫本殿前。"],["夏油杰","小理子，不管你做了什么选择，我们都会保障你的未来。"],["夏油杰","不想同化，就和黑井小姐一道回家。"],["五条悟","杰，大道理就免了。"],["五条悟","喂，星浆体。你自己说——想走，还是想留。"],["天内理子","……我本来以为，悲伤和寂寞总有一天会冲淡，所以怎样都不要紧。"],["天内理子","可是……我果然还是想跟大家相处久一点。想去更多地方，看各式各样的景色。"],["五条悟","那就不同化。"],["夏油杰","……嗯。"],["夏油杰","（伸手）回去吧，小理子。"],["天内理子","……嗯！"],["五条悟","上层那边怎么办？"],["夏油杰","总会有办法的。"],["五条悟","毕竟我们是最强的。"]].map(N),ze=[["旁白","结界外蝉声没完没了，像所有还会再来的夏天。"],["旁白","那一天，没有人成为「最强」，也没有人成为「最恶」。"]].map(N),Ae=[["旁白","天逆鉾强制解除了术式。","bg/HY13.jpg"],["五条悟","（颈、胸、腿传来剧痛，最后是额头。）","bg/HY13.jpg"],["旁白","他没有再试图反击。","bg/HY13.jpg"],["旁白","原本要打出去的咒力，全部调了回来，一寸一寸修补自己。","bg/HY13.jpg"],["旁白","负与负相撞，生出了正。","bg/HY14.jpg"],["旁白","盘星教。",null,"bg/panxing-changlang.jpg"],["旁白","尸体已经交付，酬金已经收下，任务本该圆满完成 ……"],["伏黑甚尔","……真的假的。","bg/HY07.jpg"],["旁白","暴君亲手葬送掉的最强亡灵，出现在林道的尽头。","bg/HY08.jpg"],["五条悟","真得不能再真了，活蹦乱跳呢！","bg/HY09.jpg"],["伏黑甚尔","反转术式？"],["五条悟","正解！"],["五条悟","说起来，你的败因有两个——没把我的脑袋砍下来。"],["五条悟","以及扎我的脑袋时，没用那个咒具。"],["伏黑甚尔","败因？胜负才要刚刚开始吧？"],["五条悟","啊——？是吗，说得也是……或许吧！！","bg/HY10.jpg"],["旁白","他本该说一句「我可不白干」，然后转身走掉。"],["旁白","可咒术界的顶点就站在眼前。想把它踩碎，想给自己一个交代。"],["旁白","这一瞬，术师杀手违背了自己活到现在的本能。"]].map(N),Ve=[["五条悟","抱歉，天内。我现在并没有为你而愤怒。"],["五条悟","我不恨任何人。现在只是纯粹地觉得，这个世界无比惬意。"],["五条悟","天上天下，","bg/HY06.jpg"],["五条悟","唯我独尊。","bg/HY06.jpg"],["五条悟","有什么遗言吗？","bg/HY12.jpg"],["伏黑甚尔","……没什么。","bg/HY12.jpg"],["伏黑甚尔","（他顿了顿。）","bg/HY12.jpg"],["伏黑甚尔","啊，对了。两三年后，我的孩子会被卖到禅院家。","bg/HY12.jpg"],["伏黑甚尔","随你处置吧。","bg/HY12.jpg"]].map(N),Oe=[["旁白","盘星教本部。",null,"bg/panxingjiao.jpg"],["旁白","五条悟抱着天内理子，站在掌声里，等了很久。","bg/HY11.jpg"],["夏油杰","……发生什么了？"],["五条悟","你来得很慢。"],["五条悟","这些家伙，杀吗？"],["夏油杰","不用了。没有意义。"],["五条悟","意义啊……那种东西，真的重要吗？"],["夏油杰","重要……"],["五条悟","是吗。"],["旁白","那之后，无下限术式再也不会中断了。"],["旁白","什么也靠近不了他了。"],["旁白","后来，这一天被记作「最强」诞生的日子。"],["旁白","没有人再提起，它本来该是什么日子。"]].map(N),Ie=[["五条悟","……哈。真难看啊，我。"],["伏黑甚尔","还能说话？命真硬，但这次我不会再给你机会了。"],["五条悟","我明明……已经摸到那个境界了……咒力的核心……"],["伏黑甚尔","听起来挺了不起。"],["伏黑甚尔","觉醒的无下限使用者，说不定是当世最强的术师呢。"],["五条悟","是啊。了不起到……还是输给了一个连咒力都没有的男人……"],["五条悟","……杰。我好像……搞砸了……"],["旁白","暴君之刃，再次贯穿了最强的头颅。"],["旁白","咒术师乃至咒术界的顶点，被一个无咒力者踩在脚下。"],["旁白","可他杀死了神，却杀不死“需要神”这件事。"],["旁白","世界照旧仰望着高处，只是换了一个人站在那里。"]].map(N),pe={fate:{title:"命 运 轮 盘",sub:"不 可 重 摇 · 一 次 定 局",sectors:[{key:"gojo",label:"悟",weight:"",a0:-150,a1:-30,fill:"#28425e",on:!0},{key:"geto",label:"杰",weight:"锁 定",a0:-30,a1:90,fill:"#3a2c55",on:!1},{key:"toji",label:"甚",weight:"锁 定",a0:90,a1:210,fill:"#3a2328",on:!1}],pick:function(){return 0},odds:[1,0,0],result:{gojo:["悟","五条悟"],geto:["杰","夏油杰"]},route:{gojo:"a0",geto:"g0"},idle:"按中间「转」开始"},judge:{title:"绝 境 反 转",sub:"反 转 术 式 · 觉 醒 判 定",sectors:[{key:"awake",label:"觉 醒",weight:"",a0:-180,a1:90,fill:"#28425e",on:!0},{key:"none",label:"未觉醒",weight:"",a0:90,a1:180,fill:"#3d2430",on:!0}],pick:function(){return Math.random()<3/4?0:1},odds:[.75,.25],result:{awake:["觉 醒","反转术式"],none:["未 觉 醒","术式沉默"]},idle:"按中间「转」判定"},dodge:{title:"一 瞬 之 差",sub:"六 眼 · 察 觉 判 定",sectors:[{key:"miss",label:"未察觉",weight:"",a0:-234,a1:54,fill:"#2b2740",on:!0},{key:"dodge",label:"察 觉",weight:"",a0:54,a1:126,fill:"#28425e",on:!0}],pick:function(){return Math.random()<.8?0:1},odds:[.8,.2],result:{miss:["未 察 觉","六眼失察"],dodge:["察 觉","一瞬之差"]},idle:"按中间「转」判定"},bribe:{title:"收 买 暴 君",sub:"金 钱 · 收 买 判 定",sectors:[{key:"refuse",label:"失 败",weight:"",a0:-252,a1:72,fill:"#3a2328",on:!0},{key:"accept",label:"成 功",weight:"",a0:72,a1:108,fill:"#28425e",on:!0}],pick:function(){return Math.random()<.1?1:0},odds:[.9,.1],result:{refuse:["失 败","暴君的尊严不容践踏"],accept:["成 功","生意就是生意"]},idle:"按中间「转」试探"},gchoice:{title:"去 留 之 间",sub:"天 元 大 人 · 抉 择",sectors:[{key:"stay",label:"共 战",weight:"",a0:-180,a1:0,fill:"#28425e",on:!0},{key:"leave",label:"离 开",weight:"",a0:0,a1:180,fill:"#3a2438",on:!0}],pick:function(){return Math.random()<.5?0:1},odds:[.5,.5],result:{stay:["共 战","与悟共同对敌"],leave:["离 开","先行撤离"]},idle:"按中间「转」抉择"}},Ye={root:{type:"wheel",wheel:"fate",bg:"bg/gaozhuan-jiejie.jpg",bgm:"our",next:"a0"},g0:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:X,next:"g0b"},g0b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:f,next:"gchoice",bgm:"toji"},gchoice:{type:"wheel",wheel:"gchoice",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{stay:"g_stay",leave:"g_leave"}},g_stay:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:se,next:"g_battle"},g_battle:{type:"battle",map:"kyoto-3",mapName:"高专结界",sub:"夏油杰 · 与五条悟并肩",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"夏油杰",mate:"夏油杰",my:"geto",ally:"gojo",rules:{locked:[],herFail:0,reverse:!1,boss:!0},win:"g_win",lose:"g_lose"},g_win:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",bgm:"our",lines:[["旁白","鸟居下散落着断木和碎石。伏黑甚尔仰躺在石板上，听见夏油杰走近，眼皮动了动，连头也抬不起来。","bg/HY15.jpg"],["夏油杰","还有什么想说的吗？","bg/HY15.jpg"],["伏黑甚尔","……没有。","bg/HY15.jpg"],["旁白","夏油杰抬手，身后的咒灵扑上去，咬断了甚尔的喉咙。","bg/HY15.jpg"]].map(N),next:"g_win_b"},g_win_b:{type:"talk",scene:"dusk",bg:"bg/hongxinggong.jpg",lines:[["旁白","薨星宫。"],["五条悟","杰，没事吧。"],["夏油杰","没事，但的确是个棘手的家伙。"],["五条悟","再往前，就能见到天元大人了，紧张吗？"],["天内理子","妾身……本来以为，到了这里就不会害怕了。"],["夏油杰","如果想回去，现在也可以，来之前我就和悟说好了。"],["五条悟","你选哪边，我们都站在你这边。"],["五条悟","嗯，所以别看那扇门了。理子，你自己想去哪儿？"],["天内理子","……我想回去。我还想见黑井，想跟大家再待一会儿。"],["夏油杰","那下次再去吧。"],["五条悟","回去以后，上头八成要找我们算账。"],["夏油杰","你怕了？"],["五条悟","怎么可能。我们可是最强的。"]].map(N),next:"g_win_c"},g_win_c:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[["旁白","那天，理子从门前转身，走出了自以为的最后一个夏天。"],["旁白","高专的记录里，「星浆体」三个字停在了薨星宫门前。"],["旁白","但天内理子的名字，后来还写在许多地方。"],["旁白","许多许多地方。"]].map(N),next:"e1"},g_lose:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[N(["旁白","（夏油杰败北 —— 后续剧情待补）"])],next:null},g_leave:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:[N(["旁白","（夏油杰先行撤离 —— 后续剧情待补）"])],next:null},a0:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:X,next:"dodge"},dodge:{type:"wheel",wheel:"dodge",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{miss:"a1a",dodge:"a1b"}},a1a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Le,next:"bribe",bgm:"toji"},a1b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ue,next:"battle1",bgm:"toji"},bribe:{type:"wheel",wheel:"bribe",bg:"bg/gaozhuan-jiejie.jpg",nextOf:{refuse:"a2a",accept:"a2b"}},a2a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ge,next:"battle1"},a2b:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Pe,next:"e1",bgm:"our"},battle1:{type:"battle",map:"kyoto-3",mapName:"京都结界 · 咒符回廊",sub:"高专时期 · 术式未熟",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"五条悟",mate:"五条悟",rules:{locked:["f"],herFail:.5,reverse:!1,ambush:!0,boss:!0},win:"e1a",lose:"judge"},e1a:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:De,next:"e1b",bgm:"our"},e1b:{type:"talk",scene:"dusk",bg:"bg/hongxinggong.jpg",lines:Re,next:"e1c"},e1c:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:ze,next:"e1"},judge:{type:"wheel",wheel:"judge",bg:"bg/panxing-changlang.jpg",nextOf:{awake:"awaken",none:"e2"}},awaken:{type:"talk",scene:"night",bg:"bg/gaozhuan-jiejie.jpg",lines:Ae,next:"battle2"},battle2:{type:"battle",map:"bousei-2",mapName:"盘星教 · 光柱广场",sub:"五条已觉醒 · 甚尔带伤",bgm:"attack",foeName:"伏黑甚尔",foe:"伏黑甚尔",mateName:"五条悟",mate:"五条悟",rules:{locked:[],herFail:0,reverse:!0,foeHp:.8,boss:!0},win:"victory2",lose:"lose2"},lose2:{type:"talk",scene:"night",bg:"bg/panxing-changlang.jpg",lines:Ie,next:"e4"},victory2:{type:"talk",scene:"night",bg:"bg/panxing-changlang.jpg",lines:Ve,next:"victory2b",bgm:"issho"},victory2b:{type:"talk",scene:"night",bg:"bg/panxingjiao.jpg",lines:Oe,next:"e3",bgm:"tama"},e1:{type:"ending",kick:"ENDING · E1",title:"怀 玉 不 折",sub:"理子存活",bgm:"rugo",line:"没有人濒死，没有人复仇，<br>也没有人独自走进那个苦夏。",scene:"dusk",bg:"bg/huaiyu-buzhe.jpg"},e2:{type:"ending",kick:"ENDING · E2",title:"最 强 之 死",sub:"未觉醒 · 1/4",bgm:"toji",line:"反转术式没有回应。<br>六眼在血泊里慢慢暗了下去 —— 最强死在了十七岁。",scene:"blood",bg:"bg/zuiqiang-zhi-si.jpg"},e3:{type:"ending",kick:"ENDING · E3",title:"怀 玉 · 玉 折",sub:"夏天照常结束",bgm:"tama",line:"不过是苦夏罢了。",scene:"roof",bg:"bg/huaiyu-yuzhe.jpg"},e4:{type:"ending",kick:"ENDING · E4",title:"暴 君 的 胜 利",sub:"暴君之刃，贯穿最强",bgm:"limit",line:"无咒之人立于顶点，<br>咒术自此低头。",scene:"blood",bg:"bg/baojun-de-shengli.jpg"}};function S(r,p,c){var y=document.createElement(r);return p&&(y.className=p),c!=null&&(y.innerHTML=c),y}function ne(r){var p=A.HuaiyuSfx;if(p&&typeof p[r]=="function")try{p[r]()}catch(c){}}function ye(r,p,c,y){var b=y*Math.PI/180;return{x:r+c*Math.cos(b),y:p+c*Math.sin(b)}}function Je(r,p,c){var y=c*Math.PI/180,b=Math.sin(y),w=Math.cos(y),T=r.x-p.x,L=r.y-p.y;return{x:p.x+T*w-L*b,y:p.y+T*b+L*w}}function _e(r,p,c,y,b){function w(M){var Y=1-M;return 3*Y*Y*M*p+3*Y*M*M*y+M*M*M}function T(M){var Y=1-M;return 3*Y*Y*M*c+3*Y*M*M*b+M*M*M}function L(M){var Y=1-M;return 3*Y*Y*p+6*Y*M*(y-p)+3*M*M*(1-y)}for(var P=r,R=0;R<6;R++){var E=w(P)-r,G=L(P);if(Math.abs(E)<1e-4||Math.abs(G)<1e-5)break;P-=E/G}return T(Math.max(0,Math.min(1,P)))}var re=null,O=null,J=null,ke=null,x=null,fe=null,be=null,de=null,oe=null,ee=null,ae=null,He=null,we=null,e=null,o=null,l=null,t=null,a=null,n=null,s=null,d=null,k=null,m=!1,u=null,v={lines:[],i:0,next:null,castL:null,castR:null,lastL:null,gojoSeen:!1,typing:!1,typeT:0,full:"",timer:0},i={rot:0,busy:!1,cfg:null,keys:[],disc:null,labs:[],anchors:[],id:0},g={tier:"none",reroll:0,nudge:0,lock:0,used:"",nudgeTarget:-1,lockTarget:-1,mode:""},j={none:[0,0,0],follow:[1,0,0],medal:[2,1,0],charge:[3,1,1]},C=null,H=null,D=0,U=0;function te(){if(!re){re=S("div"),re.id="hyRoot",O=S("div","hy-stage"),O.setAttribute("data-state","none"),J=S("div","hy-scene"),J.setAttribute("data-scene","night"),ke=S("div","hy-photo"),J.appendChild(ke),J.appendChild(S("i","glow")),J.appendChild(S("i","bld")),J.appendChild(S("i","vig")),O.appendChild(J),be=S("div","hy-cg"),de=S("img"),de.alt="",be.appendChild(de),O.appendChild(be),x=S("canvas"),x.id="hyMapCv",x.width=h,x.height=ue,fe=x.getContext("2d"),O.appendChild(x),oe=S("img","hy-ch hy-ch-l"),ee=S("img","hy-ch hy-ch-r"),oe.alt="",ee.alt="",O.appendChild(oe),O.appendChild(ee),ae=S("div","hy-dlg"),He=S("div","hy-who"),we=S("div","hy-tx"),e=S("div","hy-nx","▼"),ae.appendChild(He),ae.appendChild(we),ae.appendChild(e),O.appendChild(ae),a=S("div","hy-hit"),a.addEventListener("click",Qe),O.appendChild(a);var r=S("div","hy-hud");l=S("button","hy-exit","×"),l.title="退出怀玉篇",l.addEventListener("click",function(y){y.stopPropagation(),Se("返回不会保存任何进度。确定返回吗？","确 定 返 回","继 续 剧 情",z)}),o=S("button","hy-skip","跳过剧情 <i>▶▶</i>"),o.addEventListener("click",function(y){y.stopPropagation(),!(!u||u.type!=="talk")&&Se("跳过这段剧情后将无法回看。确定跳过吗？","跳 过 剧 情","继 续 观 看",gt)}),r.appendChild(l),r.appendChild(o),O.appendChild(r),s=S("div","hy-wheel"),O.appendChild(s),d=S("div","hy-battle"),O.appendChild(d),k=S("div","hy-end"),O.appendChild(k),t=S("div","hy-toast"),O.appendChild(t),n=S("div","hy-confirm"),n.innerHTML='<div class="hy-confirm-box"><div class="hy-confirm-tx"></div><div class="hy-confirm-btns"><button type="button" class="danger"></button><button type="button"></button></div></div>',O.appendChild(n),n.querySelectorAll("button")[0].addEventListener("click",function(y){y.stopPropagation();var b=ge;ge=null,he(),typeof b=="function"&&b()}),n.querySelectorAll("button")[1].addEventListener("click",function(y){y.stopPropagation(),ge=null,he()}),n.addEventListener("click",function(y){y.stopPropagation(),y.target===n&&(ge=null,he())}),re.appendChild(O),document.body.appendChild(re);for(var p in K){var c=new Image;c.src=K[p].img}["bg/gaozhuan-jiejie.jpg","bg/panxing-changlang.jpg","bg/hongxinggong.jpg","bg/panxingjiao.jpg","bg/huaiyu-buzhe.jpg","bg/zuiqiang-zhi-si.jpg","bg/huaiyu-yuzhe.jpg","bg/baojun-de-shengli.jpg"].forEach(function(y){var b=new Image;b.src=y}),["bg/HY01.jpg","bg/HY02.jpg","bg/HY03.jpg","bg/HY04.jpg","bg/HY05.jpg","bg/HY06.jpg","bg/HY07.jpg","bg/HY08.jpg","bg/HY09.jpg","bg/HY10.jpg","bg/HY11.jpg","bg/HY12.jpg","bg/HY13.jpg","bg/HY14.jpg","bg/HY15.jpg"].forEach(function(y){var b=new Image;b.src=y}),A.addEventListener("keydown",ce,!0),A.addEventListener("resize",V,!1)}}function V(){if(O){var r=Math.max(.28,Math.min(A.innerWidth/h,A.innerHeight/ue));O.style.zoom=r.toFixed(4)}}function ce(r){if(m&&!(r.ctrlKey||r.metaKey||r.altKey)){if(r.key==="Escape"){n&&n.classList.contains("on")?he():z(),r.preventDefault(),r.stopPropagation();return}n&&n.classList.contains("on")||u&&u.type==="talk"&&(r.key===" "||r.key==="Enter")&&(Qe(),r.preventDefault(),r.stopPropagation())}}var ge=null;function Se(r,p,c,y){if(n){n.querySelector(".hy-confirm-tx").textContent=r;var b=n.querySelectorAll("button");b[0].textContent=p,b[1].textContent=c,ge=y||null,n.classList.add("on"),ne("jump")}}function he(){n&&n.classList.remove("on")}function F(r){t&&(t.textContent=r,t.classList.add("on"),clearTimeout(F._t),F._t=setTimeout(function(){t.classList.remove("on")},1600))}function W(){if(!m){te(),m=!0,re.classList.add("on"),V(),U=0,typeof A.huaiyuBgm=="function"&&A.huaiyuBgm("our");var r=document.getElementById("titleScreen");r&&(r.style.display="none"),_("root")}}function z(){if(m=!1,We(),B(null),he(),typeof A.setHyWorldPause=="function"&&A.setHyWorldPause(!1),typeof A.huaiyuBgm=="function"&&A.huaiyuBgm(""),re&&re.classList.remove("on"),A.showTitle)A.showTitle();else{var r=document.getElementById("titleScreen");r&&(r.style.display="flex")}}function _(r){if(We(),u=Ye[r],!u){z();return}typeof A.setHyWorldPause=="function"&&A.setHyWorldPause(!0),u.bgm&&typeof A.huaiyuBgm=="function"&&A.huaiyuBgm(u.bgm),s.classList.remove("on"),d.classList.remove("on"),k.classList.remove("on"),a.classList.remove("on"),o.classList.remove("on"),he(),Q(),B(null),J&&J.classList.toggle("is-wheel",u.type==="wheel"),u.type==="wheel"?wt(u):u.type==="talk"?$(u):u.type==="battle"?Mt(u):u.type==="ending"&&At(u,r)}function I(r,p){J.setAttribute("data-scene",r||"night"),J.style.opacity="1",p?(ke.getAttribute("data-src")!==p&&(ke.style.backgroundImage='url("'+p+'")',ke.setAttribute("data-src",p)),J.classList.add("has-photo")):J.classList.remove("has-photo")}function B(r){be&&(r?(de.getAttribute("src")!==r&&(de.classList.remove("kb"),de.src=r,de.offsetWidth),be.classList.add("on"),de.classList.add("kb"),O.classList.add("cg-on")):(be.classList.remove("on"),de.classList.remove("kb"),O.classList.remove("cg-on")))}function Q(){ae.style.opacity="0",O.setAttribute("data-state","none"),oe.classList.remove("on"),ee.classList.remove("on")}function $(r){I(r.scene||"night",r.bg),v.scene=r.scene||"night",v.lines=r.lines||[],v.i=-1,v.next=r.next,v.castL=v.castR=v.lastL=null,v.gojoSeen=!1,oe.removeAttribute("src"),ee.removeAttribute("src"),oe.classList.remove("on"),ee.classList.remove("on"),ae.style.opacity="1",o.classList.add("on"),a.classList.add("on"),me()}function Ce(r){return r==="旁白"||!K[r]?v.castL||v.castR?"narr":"none":K[r].side==="r"?(v.castR=r,v.gojoSeen=!0,v.lastL&&(v.castL=v.lastL),v.castL?"duo-r":"solo-r"):(!v.gojoSeen&&v.castL&&v.castL!==r&&(v.castR=v.castL),v.castL=r,v.lastL=r,v.castR?"duo-l":"solo-l")}function Fe(){var r=O.getAttribute("data-state"),p=r==="narr"||r==="none"||be&&be.classList.contains("on");v.castL&&!p?(oe.getAttribute("src")!==K[v.castL].img&&(oe.src=K[v.castL].img),oe.classList.add("on")):oe.classList.remove("on"),v.castR&&!p?(ee.getAttribute("src")!==K[v.castR].img&&(ee.src=K[v.castR].img),ee.classList.add("on")):ee.classList.remove("on")}function me(){if(v.i++,v.i>=v.lines.length){var r=v.next;o.classList.remove("on"),a.classList.remove("on"),_(r);return}var p=v.lines[v.i],c=!!p.bg;c&&I(v.scene,p.bg);var y=c?"none":Ce(p.who);O.setAttribute("data-state",y),B(p.cg),Fe();var b=c||p.who==="旁白"||!K[p.who];He.textContent=b?"":p.who,He.style.opacity=b?"0":"1",v.full=p.text,v.typeT=0,v.typing=!0,we.textContent="",e.style.opacity="0",Ne()}function Ne(){clearTimeout(v.timer);var r=function(){if(v.typing){if(v.typeT+=1,we.textContent=v.full.slice(0,v.typeT),v.typeT>=v.full.length){Te();return}var p=v.full.charAt(v.typeT-1),c="，。！？…—".indexOf(p)>=0?90:22;v.timer=setTimeout(r,c)}};v.timer=setTimeout(r,60)}function Te(){v.typing=!1,clearTimeout(v.timer),v.typeT=v.full.length,we.textContent=v.full,e.style.opacity="1"}function Qe(){if(!(!u||u.type!=="talk")){if(v.typing){Te();return}ne("jump"),me()}}function gt(){if(!(!u||u.type!=="talk")){clearTimeout(v.timer),v.typing=!1;var r=v.next;o.classList.remove("on"),a.classList.remove("on"),F("已跳过剧情"),_(r)}}function Be(r,p,c,y,b){var w=ye(r,p,c,y),T=ye(r,p,c,b),L=b-y>180?1:0;return"M"+r+","+p+" L"+w.x.toFixed(2)+","+w.y.toFixed(2)+" A"+c+","+c+" 0 "+L+" 1 "+T.x.toFixed(2)+","+T.y.toFixed(2)+" Z"}function $e(r,p){return new Promise(function(c,y){var b=!1,w=setTimeout(function(){b||(b=!0,y(new Error("timeout")))},p);Promise.resolve(r).then(function(T){b||(b=!0,clearTimeout(w),c(T))},function(T){b||(b=!0,clearTimeout(w),y(T))})})}function pt(){var r=A.toy,p={follow:!1,medal:!1,charge:!1};if(!r)return Promise.resolve(p);var c=[];if(typeof r.getAuthorRelation=="function"){var y=null;try{y=r.getAuthorRelation()}catch(w){y=null}y&&typeof y.then=="function"&&c.push($e(y,8e3).then(function(w){var T=w&&w.status==="ok"?w.data:null;T&&(p.follow=!!(T.isFollowing||T.isOldFan||T.isAuthor),p.medal=!!T.hasFanMedal||!!T.isAuthor,p.charge=p.charge||T.isAuthor===!0)},function(){}))}if(A.ToyUnlock&&A.ToyUnlock.hasMonthlyCharge)c.push(Promise.resolve(A.ToyUnlock.refreshMonthlyCharge(!1)).then(function(){p.charge=p.charge||A.ToyUnlock.hasMonthlyCharge()}));else if(typeof r.getChargeUnlock=="function"){var b=null;try{b=r.getChargeUnlock({minPrice:1200})}catch(w){b=null}b&&typeof b.then=="function"&&c.push($e(b,8e3).then(function(w){p.charge=p.charge||!!(w&&w.status==="ok"&&w.data&&w.data.unlocked)},function(){}))}return c.length?Promise.all(c).then(function(){return p},function(){return p}):Promise.resolve(p)}function ft(){return C?Promise.resolve(C):H||(H=pt().then(function(r){return C=r||{follow:!1,medal:!1,charge:!1},C},function(){return C={follow:!1,medal:!1,charge:!1},C}),H)}function bt(r){return(A.ToyUnlock&&A.ToyUnlock.hasMonthlyCharge?A.ToyUnlock.hasMonthlyCharge()||A.ToyUnlock.isAuthorPreview():r.charge)?"charge":r.medal?"medal":r.follow?"follow":"none"}function xe(){var r=C?bt(C):"none",p=j[r]||j.none;g.tier=r,g.reroll=p[0],g.nudge=p[1],g.lock=p[2],g.used="",g.nudgeTarget=-1,g.lockTarget=-1,g.mode=""}function ht(){var r=i.cfg,p=0;if(!r)return 0;for(var c=0;c<r.sectors.length;c++)r.sectors[c].on&&p++;return p}function ve(){if(i.privEl){if(i.cfg===pe.fate||ht()<2){i.privEl.style.display="none";return}i.privEl.style.display="";var r=g.tier,p=r==="none",c=i.pvBtn.reroll,y=i.pvBtn.nudge,b=i.pvBtn.lock,w=!p&&g.reroll>0&&i.done&&(g.used===""||g.used==="reroll");if(c.classList.toggle("dim",!w),c.classList.toggle("on",w),c.innerHTML="<span>重 掷</span><em>"+(p?"关注解锁":"×"+g.reroll)+"</em>",r==="medal"||r==="charge"){y.style.display="";var T=g.nudge>0&&g.used===""&&!i.done&&!i.busy;y.classList.toggle("dim",!T&&g.used!=="nudge"&&g.mode!=="nudge"),y.classList.toggle("on",g.used==="nudge"||g.mode==="nudge"),y.innerHTML="<span>偏 向</span><em>×"+g.nudge+"</em>"}else y.style.display="",y.className="w-pv dim",y.innerHTML="<span>偏 向</span><em>粉丝徽章</em>";if(r==="charge"){b.style.display="";var L=g.lock>0&&g.used===""&&!i.done&&!i.busy;b.classList.toggle("dim",!L&&g.used!=="lock"&&g.mode!=="lock"),b.classList.toggle("on",g.used==="lock"||g.mode==="lock"),b.innerHTML="<span>定 命</span><em>×"+g.lock+"</em>"}else b.style.display="",b.className="w-pv dim",b.innerHTML="<span>定 命</span><em>12元/月</em>";r==="charge"?i.pvTip.textContent="包月充电 · 重掷 3 · 偏向 1 · 定命 1":r==="medal"?i.pvTip.textContent="粉丝徽章 · 重掷 2 · 偏向 1":r==="follow"?i.pvTip.textContent="关注 · 每个转盘可重掷 1 次":i.pvTip.textContent="关注 UP 主后可重掷 1 次"}}function Ke(r,p){if(r==="reroll"){if(!C){F("正在检测粉丝状态，请稍候");return}if(g.tier==="none"){F("关注 UP 主后，每个转盘可以重掷 1 次");return}if(g.used==="nudge"||g.used==="lock"){F("同一次转盘只能使用一种特权");return}if(g.reroll<=0){F("本次转盘的重掷机会已用完");return}if(!i.done){F("等转盘停下之后才能重掷");return}vt(p);return}if(r==="lock"&&g.tier!=="charge"){F("包月充电满 12 元可使用定命");return}if(r==="nudge"&&!(g.tier==="medal"||g.tier==="charge")){F("拥有粉丝徽章或包月充电满 12 元可使用偏向");return}if(g.used&&g.used!==r){F("同一次转盘只能使用一种特权");return}if(g.used===r){F("本次转盘已经用过这个特权了");return}if(i.busy||i.done){F("转盘已经停下，结果无法更改");return}if(g[r]<=0){F("本次转盘的特权次数已用完");return}if(g.mode===r){g.mode="",i.res.classList.remove("on"),i.res.textContent=i.cfg.idle,ve();return}g.mode=r,i.res.classList.remove("on"),i.res.textContent=r==="nudge"?"选择要偏向的扇区":"选择要定命的扇区",ne("ballTap"),ve()}function ut(r,p){if(!(!g.mode||i.busy||i.done)){var c=i.cfg.sectors[p];if(!c||!c.on){F("该路线尚未开放");return}var y=g.mode;g.mode="",g.used=y,y==="nudge"?(g.nudgeTarget=p,g.nudge--,ct(r,p)):(g.lockTarget=p,g.lock--,mt(p)),ne("wheelTick"),ve()}}function et(r,p){var c=r.sectors,y=r.odds||[],b,w=[],T=0,L=[];for(b=0;b<c.length;b++)w[b]=c[b].on&&typeof y[b]=="number"?y[b]:0,T+=w[b];if(T<=0){for(b=0;b<c.length;b++)L[b]=0;return L}for(b=0;b<c.length;b++)L[b]=w[b]/T;var P=L[p],R=Math.min(.85,P+(1-P)*.35);R<P&&(R=P);var E=1-P,G=1-R;for(b=0;b<c.length;b++){if(!c[b].on){L[b]=0;continue}if(b===p){L[b]=R;continue}L[b]=E>1e-9?L[b]/E*G:0}return L}function yt(r){var p=Math.random(),c=0,y;for(y=0;y<r.length;y++)if(c+=r[y],p<c)return y;for(y=r.length-1;y>=0;y--)if(r[y]>0)return y;return 0}function tt(r){for(var p=i.cfg.sectors,c=0;c<p.length;c++)i.paths[c]&&i.paths[c].classList.toggle("w-sel",c===r)}function ct(r,p){var c=i.cfg,y=c.sectors,b=et(c,p);kt(c,b),ot(i.disc,c,r),Ee(i.rot);for(var w=0;w<y.length;w++)i.lab2[w]&&y[w].on&&(i.lab2[w].textContent=Math.round(b[w]*100)+"%");tt(p),i.res.classList.remove("on"),i.res.innerHTML="偏 向 · <b>"+y[p].label+"</b>"+Math.round(b[p]*100)+"%",i.res.classList.add("on")}function mt(r){tt(r),i.res.classList.remove("on"),i.res.innerHTML="定 命 · <b>"+i.cfg.sectors[r].label+"</b>结果已定",i.res.classList.add("on")}function vt(r){i.busy||!i.done||g.reroll<=0||g.used==="nudge"||g.used==="lock"||(g.reroll--,g.used="reroll",i.done=!1,i.next.classList.remove("on"),i.next.onclick=null,i.res.classList.remove("on"),ve(),rt(r,!0))}function ot(r,p,c){for(var y=200,b=200,w=170,T=92,L="http://www.w3.org/2000/svg";r.firstChild;)r.removeChild(r.firstChild);i.paths=[],i.hatch=[],i.seps=[],i.labIn=[],p.sectors.forEach(function(R,E){var G=document.createElementNS(L,"path");if(G.setAttribute("d",Be(y,b,w,R.a0,R.a1)),G.setAttribute("fill",R.fill),G.setAttribute("stroke","#0a0810"),G.setAttribute("stroke-width","2"),R.on||G.setAttribute("opacity",".85"),G.addEventListener("pointerdown",function(Y){!g.mode||i.busy||i.done||(Y.preventDefault(),Y.stopPropagation(),ut(c,E))}),r.appendChild(G),i.paths.push(G),R.on)i.hatch[E]=null;else{var M=document.createElementNS(L,"path");M.setAttribute("d",Be(y,b,w,R.a0,R.a1)),M.setAttribute("fill","url(#hyLock)"),r.appendChild(M),i.hatch[E]=M}});var P=document.createElementNS(L,"circle");P.setAttribute("cx",y),P.setAttribute("cy",b),P.setAttribute("r",w),P.setAttribute("fill","none"),P.setAttribute("stroke","rgba(255,215,106,.55)"),P.setAttribute("stroke-width","1.6"),P.setAttribute("pointer-events","none"),r.appendChild(P),i.seps=[],p.sectors.forEach(function(R,E){var G=ye(y,b,w,R.a0),M=document.createElementNS(L,"line");M.setAttribute("x1",y),M.setAttribute("y1",b),M.setAttribute("x2",G.x.toFixed(2)),M.setAttribute("y2",G.y.toFixed(2)),M.setAttribute("stroke","rgba(255,215,106,.35)"),M.setAttribute("stroke-width","1"),M.setAttribute("stroke-dasharray","0"),M.setAttribute("pointer-events","none"),r.appendChild(M),i.seps[E]=M}),i.labs=[],i.anchors=[],i.lab2=[],p.sectors.forEach(function(R,E){var G=(R.a0+R.a1)/2,M=ye(y,b,T,G),Y=document.createElementNS(L,"g");Y.setAttribute("class","w-lab");var ie=document.createElementNS(L,"g");ie.setAttribute("transform","translate("+M.x.toFixed(2)+" "+M.y.toFixed(2)+")");var q=document.createElementNS(L,"text");q.setAttribute("text-anchor","middle"),q.setAttribute("y","-4"),q.setAttribute("font-size",R.label.length>2?"19":"26"),q.setAttribute("font-weight","700"),q.setAttribute("letter-spacing",".1em"),q.setAttribute("fill",R.on?"#f4efff":"#8e86a4"),q.textContent=R.label;var Z=document.createElementNS(L,"text");Z.setAttribute("text-anchor","middle"),Z.setAttribute("y","20"),Z.setAttribute("font-size","12"),Z.setAttribute("fill",R.on?"#c9c0dd":"#6d6584"),Z.setAttribute("opacity",".85"),Z.textContent=R.weight||"",ie.appendChild(q),ie.appendChild(Z),Y.appendChild(ie),r.appendChild(Y),i.labs.push(Y),i.labIn[E]=ie,i.lab2.push(Z),i.anchors.push(M)})}function kt(r,p){for(var c=r.sectors[0].a0,y=0,b=0;b<r.sectors.length;b++){var w=(p[b]||0)*360;r.sectors[b].a0=c+y,r.sectors[b].a1=c+y+w,y+=w}}function wt(r){var p=pe[r.wheel];p.sectors.forEach(function(le){le._a0==null&&(le._a0=le.a0,le._a1=le.a1),le.a0=le._a0,le.a1=le._a1}),i.cfg=p,i.keys=[],i.busy=!1,i.rot=0,i.done=!1,i.spun=!1,i.id++,i.node=r,xe(),I(r.wheel==="judge"?"blood":"roof",r.bg),O.setAttribute("data-state","none"),ae.style.opacity="0";var c=200,y=200,b=170,w=92,T="http://www.w3.org/2000/svg",L=document.createElementNS(T,"svg");L.setAttribute("viewBox","0 0 400 400"),L.innerHTML='<defs><radialGradient id="hyHub" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2b2338"/><stop offset="1" stop-color="#0e0b15"/></radialGradient><pattern id="hyLock" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="9" stroke="rgba(0,0,0,.34)" stroke-width="5"/></pattern></defs><circle cx="200" cy="200" r="186" fill="#0b0812" opacity=".62"/>';var P=document.createElementNS(T,"g");P.setAttribute("class","w-disc"),ot(P,p,r),L.appendChild(P);var R=document.createElementNS(T,"path");R.setAttribute("d","M200,44 L218,2 L182,2 Z"),R.setAttribute("fill","#ffd76a"),L.appendChild(R);var E=document.createElementNS(T,"g");E.setAttribute("class","w-hub-g"),E.setAttribute("role","button"),E.setAttribute("aria-label","转 动 命 运 轮 盘"),E.innerHTML='<circle class="hub-halo" cx="200" cy="200" r="58"/><circle class="hub-face" cx="200" cy="200" r="48" fill="url(#hyHub)" stroke="rgba(255,215,106,.75)" stroke-width="2"/><text class="hub-word" x="200" y="207" text-anchor="middle" font-size="19" letter-spacing=".16em" fill="#ffd76a">转</text>',E.addEventListener("pointerdown",function(le){le.preventDefault(),le.stopPropagation(),rt(r)}),L.appendChild(E),i.disc=P,s.innerHTML="",s.appendChild(S("div","w-head",p.title+"<small>"+p.sub+"</small>"));var G=S("div","w-frame");G.appendChild(L),St()&&(jt(L,r),G.title="本地调试：按住盘面拖动，松手就落在指针指着的那一格"),s.appendChild(G);var M=S("div","w-foot"),Y=S("div","w-res",p.idle),ie=S("button","w-next","继 续");M.appendChild(Y),M.appendChild(ie),s.appendChild(M),i.btn=E,i.res=Y,i.next=ie;var q=S("div","w-priv");q.appendChild(S("div","w-priv-t","粉 丝 特 权"));var Z=S("button","w-pv"),je=S("button","w-pv"),Me=S("button","w-pv");Z.type=je.type=Me.type="button",Z.addEventListener("click",function(){Ke("reroll",r)}),je.addEventListener("click",function(){Ke("nudge",r)}),Me.addEventListener("click",function(){Ke("lock",r)}),q.appendChild(Z),q.appendChild(je),q.appendChild(Me);var qe=S("div","w-priv-tip","");q.appendChild(qe),s.appendChild(q),i.privEl=q,i.pvBtn={reroll:Z,nudge:je,lock:Me},i.pvTip=qe,s.classList.add("on"),Ee(0),ve();var Ht=i.id;ft().then(function(){i.id===Ht&&(i.spun||xe(),ve())})}function at(){i.btn&&i.btn.classList.add("off")}function Ee(r){var p=i.cfg&&i.cfg.sectors&&i.cfg.sectors.length||3,c=Math.floor(-r/(360/p));i.tickIdx!=null&&c!==i.tickIdx&&ne("wheelTick"),i.tickIdx=c,i.rot=r;var y=i.cfg&&i.cfg.sectors;if(y)for(var b=0;b<y.length;b++){var w=y[b],T=w.a0+r,L=w.a1+r;if(i.paths&&i.paths[b]&&i.paths[b].setAttribute("d",Be(200,200,170,T,L)),i.hatch&&i.hatch[b]&&i.hatch[b].setAttribute("d",Be(200,200,170,T,L)),i.seps&&i.seps[b]){var P=ye(200,200,170,T);i.seps[b].setAttribute("x2",P.x.toFixed(2)),i.seps[b].setAttribute("y2",P.y.toFixed(2))}if(i.labIn&&i.labIn[b]){var R=ye(200,200,92,(w.a0+w.a1)/2+r);i.labIn[b].setAttribute("transform","translate("+R.x.toFixed(2)+" "+R.y.toFixed(2)+")"),i.anchors&&(i.anchors[b]=R)}}i.disc&&i.disc.setAttribute("data-rot",r.toFixed(3))}function St(){if(location.protocol==="file:")return!0;var r=location.hostname;return r===""||r==="localhost"||r==="127.0.0.1"||r==="::1"}function nt(r,p){var c=r.getBoundingClientRect();return Math.atan2(p.clientY-(c.top+c.height/2),p.clientX-(c.left+c.width/2))*180/Math.PI}function Ct(){var r=i.cfg,p=-1,c=1e9,y=((-90-i.rot)%360+360)%360;return r.sectors.forEach(function(b,w){var T=((y-b.a0)%360+360)%360;b.on&&T<b.a1-b.a0&&(p=w)}),p>=0||r.sectors.forEach(function(b,w){if(b.on){var T=Math.abs((((b.a0+b.a1)/2-y)%360+540)%360-180);T<c&&(c=T,p=w)}}),p}function Tt(r){var p=Ct(),c=i.cfg.sectors[p];if(!c)return;var y=(c.a0+c.a1)/2,b=((-90-y)%360+360)%360,w=i.rot,T=(w%360+360)%360,L=w+((b-T)%360+360)%360;i.busy=!0,at(),i.res.classList.remove("on"),i.res.textContent="命 运 转 动 中 …";var P=0,R=360;function E(G){P||(P=G);var M=Math.min(1,(G-P)/R);Ee(w+(L-w)*_e(M,.14,.86,.2,1)),M<1?requestAnimationFrame(E):it(r,c)}requestAnimationFrame(E)}function jt(r,p){var c=!1,y=0,b=0;r.style.touchAction="none",r.style.cursor="grab",r.addEventListener("pointerdown",function(T){if(!(i.busy||i.done)&&!(g.nudgeTarget>=0||g.lockTarget>=0)){c=!0,b=0,y=nt(r,T);try{r.setPointerCapture(T.pointerId)}catch(L){}r.style.cursor="grabbing",T.preventDefault()}}),r.addEventListener("pointermove",function(T){if(c){var L=nt(r,T),P=L-y;P>180?P-=360:P<-180&&(P+=360),y=L,b+=Math.abs(P),Ee(i.rot+P),T.preventDefault()}});function w(T){if(c){c=!1,r.style.cursor="grab";try{r.releasePointerCapture(T.pointerId)}catch(L){}b>6&&Tt(p)}}r.addEventListener("pointerup",w),r.addEventListener("pointercancel",w)}function rt(r,p){if(i.busy||i.done&&!p)return;var c=i.cfg,y;g.lockTarget>=0?y=g.lockTarget:g.nudgeTarget>=0?y=yt(et(c,g.nudgeTarget)):y=c.pick();var b=c.sectors[y];if(!b||!b.on){F("该路线尚未开放");return}i.done=!1,i.spun=!0,g.mode="",i.busy=!0,at(),ve(),i.res.classList.remove("on"),i.res.textContent="命 运 转 动 中 …",ne("chainThrow");var w=(b.a0+b.a1)/2,T=Math.abs(b.a1-b.a0)/2,L=Math.min(20,T*.3),P=w+(Math.random()*2-1)*(T-L),R=(-90-P)%360,E=i.rot,G=(E%360+360)%360,M=((R-G)%360+360)%360,Y=E+1800+M,ie=0,q=2100;function Z(je){ie||(ie=je);var Me=Math.min(1,(je-ie)/q),qe=_e(Me,.14,.86,.2,1);Ee(E+(Y-E)*qe),Me<1?requestAnimationFrame(Z):it(r,b)}requestAnimationFrame(Z)}function it(r,p){i.busy=!1,i.done=!0;var c=i.cfg;ne("adapt"),c===pe.dodge&&p.key==="miss"?ne("blocked"):ne("heal");var y=c.result[p.key],b="<b>"+y[0]+"</b>"+y[1];c===pe.fate&&(b+="　·　命运已定"),i.res.innerHTML=b,i.res.classList.add("on"),i.next.onclick=null,i.next.onclick=function(){ne("ballTap"),i.next.classList.remove("on"),c===pe.judge&&p.key==="awake"&&typeof A.huaiyuBgm=="function"&&A.huaiyuBgm("limit"),c===pe.dodge&&(Ze.ambush=p.key==="miss"),c===pe.fate?_(pe.fate.route[p.key]):_(r.nextOf[p.key])},i.next.classList.add("on"),ve()}var Ze={ambush:!1};function Mt(r){O.setAttribute("data-state","none"),ae.style.opacity="0",I("night",null),d.innerHTML="",We();var p=r.rules||{},c=!!(p.ambush&&Ze.ambush);d.appendChild(S("div","b-veil")),d.appendChild(S("div","b-half l")),d.appendChild(S("div","b-half r")),d.appendChild(S("div","b-seam"));var y=S("div","b-banner");y.appendChild(S("span","b-kick","战　斗")),y.appendChild(S("h1","b-name",r.mapName)),y.appendChild(S("span","b-sub",r.sub||"")),d.appendChild(y);var b=S("div","b-vs"),w=S("div","side l"),T=S("img");T.alt="",T.src=K[r.mate].img,w.appendChild(T),w.appendChild(S("span","",r.mateName));var L=S("div","vs","VS"),P=S("div","side r"),R=S("img");R.alt="",R.src=K[r.foe].img,P.appendChild(R),P.appendChild(S("span","",r.foeName)),b.appendChild(w),b.appendChild(L),b.appendChild(P),d.appendChild(b);var E=S("div","b-warn"+(c?" bad":""));E.innerHTML=c?"<span><b>被 偷 袭</b>未察觉到背后的杀气 —— 生命值 -30%</span>":"<span><b>察 觉</b>六眼捕捉到了杀气 —— 以完整状态迎战</span>",d.appendChild(E);var G=S("div","b-act");G.appendChild(S("div","b-press","PRESS TO START"));var M=S("button","b-btn");M.type="button",M.appendChild(S("span","","开　战")),G.appendChild(M),d.appendChild(G),d.classList.add("on"),lt(r.map),Pt(),M.addEventListener("click",function(){Lt(r)})}function Lt(r){var p=r.rules||{},c=!!(p.ambush&&Ze.ambush),y=A.startHuaiyuDuel;if(typeof y!="function"){F("战斗模块未就绪");return}d.classList.remove("on"),d.innerHTML="",We(),x&&x.classList.remove("on"),re.classList.remove("on"),m=!1;var b=document.getElementById("titleScreen");b&&(b.style.display="none"),typeof A.setHyWorldPause=="function"&&A.setHyWorldPause(!1),y({map:r.map,my:r.my||"gojo",foe:r.foeKey||"toji",ally:r.ally||null,rules:{locked:p.locked||[],herFail:p.herFail||0,reverse:p.reverse!==!1,foeHp:p.foeHp||0,boss:p.boss===!0},hurt:c,onEnd:function(w){re.classList.add("on"),m=!0,V(),_(w?r.win:r.lose)}})}function lt(r){var p=A.HuaiyuMaps;if(!p||!fe)return!1;for(var c=null,y=0;y<p.MAPS.length;y++)if(p.MAPS[y].id===r){c=p.MAPS[y];break}if(!c)return!1;var b={};for(var w in c)b[w]=c[w];b.platforms=[];var T=h/p.HY.W;return fe.setTransform(1,0,0,1,0,0),fe.clearRect(0,0,h,ue),fe.save(),fe.scale(T,T),p.drawScene(fe,b,{x:0,y:0},U,{w:p.HY.W,h:p.HY.H}),fe.restore(),x.classList.add("on"),!0}function Pt(){We();var r=performance.now();function p(c){var y=Math.min(64,c-r)/1e3;r=c,U+=y,lt(u&&u.map),D=requestAnimationFrame(p)}D=requestAnimationFrame(p)}function We(){D&&cancelAnimationFrame(D),D=0,x&&x.classList.remove("on")}var st="xxjz.huaiyu.unbroken.v1",Xe=!1;function dt(){if(Xe)return!0;var r=A.ToyProfileSync;if(r&&r.hasUnbrokenEnding&&r.hasUnbrokenEnding())return!0;try{Xe=A.localStorage.getItem(st)==="1"}catch(p){}return Xe}function Rt(r){if(r!=="e1"||dt())return!1;Xe=!0;var p=!1,c=A.ToyProfileSync;try{A.localStorage.setItem(st,"1"),p=!0}catch(y){}return c&&c.recordUnbrokenEnding&&c.recordUnbrokenEnding(),p?!0:"pending"}function At(r,p){if(I(r.scene||"blood",r.bg),k.classList.toggle("has-photo",!!r.bg),k.classList.toggle("no-cast",!!r.bg&&!(r.portrait&&K[r.portrait])),O.setAttribute("data-state","none"),ae.style.opacity="0",k.innerHTML="",k.appendChild(S("div","veil")),r.portrait&&K[r.portrait]){var c=S("img","portrait");c.alt="",c.src=K[r.portrait].img,k.appendChild(c)}var y=S("div","card");y.appendChild(S("div","kick",r.kick+"　<i>怀玉 · 玉折</i>")),y.appendChild(S("h2","",r.title)),y.appendChild(S("div","sub",r.sub)),y.appendChild(S("div","line",r.line));var b=Rt(p);b&&y.appendChild(S("div","sub",b===!0?"已解锁皮肤：五条悟 · 夏日闲游":"本局已解锁皮肤：五条悟 · 夏日闲游（本地存储不可用，重进前请确认云档已保存）"));var w=S("div","acts"),T=S("button","b-btn ghost","回 命 运 轮 盘");T.addEventListener("click",function(){_("root")});var L=S("button","b-btn","返 回 主 界 面");L.addEventListener("click",function(){z()}),w.appendChild(T),w.appendChild(L),y.appendChild(w),k.appendChild(y),k.classList.add("on")}A.HuaiyuStory={start:W,close:z,go:_,hasUnbrokenEnding:dt,get open(){return m}}})(window);

