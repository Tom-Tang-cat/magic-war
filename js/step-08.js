
  // 只阻止页面级缩放，不截断游戏多指事件或弹窗内单指滚动。
  (function () {
    function stopZoom(e) { if (e.cancelable) e.preventDefault(); }
    document.addEventListener('gesturestart', stopZoom, {passive:false});
    document.addEventListener('gesturechange', stopZoom, {passive:false});
    document.addEventListener('touchmove', function(e) {
      if (e.touches.length > 1) stopZoom(e);
    }, {capture:true, passive:false});
  })();
  /* 画布显示尺寸：由 JS 直接算好写进内联样式。
     为什么不用 CSS —— 老内核（Chromium<79）不认识 min()，`width:min(98vw, calc(94vh*16/9))`
     会被整条丢弃，画布回落到 1920×1080 的固有尺寸，整页被裁成中间一块（OPPO R15x / Android 10 实测）。
     这里同步执行，赶在第一帧之前把尺寸定下来；后续 resize / 全屏由 game.js 的 fitCanvas() 复调。 */
  window.__fitCanvasBox = function () {
    var cv = document.getElementById('cv');
    if (!cv) return;
    var de = document.documentElement;
    var vw = window.innerWidth || de.clientWidth || 960;
    var vh = window.innerHeight || de.clientHeight || 540;
    var vv = window.visualViewport;
    var toyScreen = window.ToyScreen && window.ToyScreen.get();
    var host = toyScreen && toyScreen.viewport;
    var unzoomed = vv && Math.abs((vv.scale || 1) - 1) < 0.02 && vv.width > 0 && vv.height > 0;
    var immersiveLandscape = toyScreen && toyScreen.orientation === 'landscape' && toyScreen.immersive;
    // 横屏沉浸模式以 Toy SDK 的可用区为准。WebView 的两套尺寸都可能较晚更新。
    if (toyScreen && toyScreen.orientation === 'landscape' && host &&
        Number.isFinite(host.width) && Number.isFinite(host.height) &&
        host.width > host.height && host.height > 0) {
      vw = host.width;
      vh = host.height;
    } else {
      if (immersiveLandscape && vw < vh) {
        if (de.clientWidth > de.clientHeight && de.clientHeight > 0) {
          vw = de.clientWidth;
          vh = de.clientHeight;
        } else if (unzoomed && vv.width > vv.height) {
          vw = vv.width;
          vh = vv.height;
        } else if (window.screen) {
          var screenShort = Math.min(window.screen.width, window.screen.height);
          var screenLong = Math.max(window.screen.width, window.screen.height);
          if (screenLong > screenShort && screenShort > 0 && Math.abs(vw - screenShort) <= screenShort * 0.1 &&
              Math.abs(vh - screenLong) <= screenLong * 0.2) {
            vw = screenLong;
            vh = screenShort;
          }
        }
      }
      if (unzoomed && (vw >= vh) === (vv.width >= vv.height)) {
        vw = Math.min(vw, vv.width);
        vh = Math.min(vh, vv.height);
      }
    }
    // 宿主可能仍报告旋转前的尺寸或物理像素，不能让画布越出实际布局视口。
    if (de.clientWidth && de.clientHeight && (de.clientWidth >= de.clientHeight) === (vw >= vh)) {
      vw = Math.min(vw, de.clientWidth);
      vh = Math.min(vh, de.clientHeight);
    }
    var footerSpace = document.body.classList.contains('site-icp') ? 20 : 0;
    var w = Math.min(vw * 0.98, Math.min(vh * 0.94, vh - footerSpace) * 16 / 9);
    // 胶囊只占屏幕一角，不用其高度缩小或偏移整块游戏；安全区仅供弹窗使用。
    var sa = toyScreen && toyScreen.safeArea;
    if (!sa) de.classList.toggle('toy-insets', false);
    if (sa) {
      var edge = function (side, size) { return Math.min(Math.floor(size * .4), Math.max(0, Math.round(Number(sa[side]) || 0))); };
      var l = edge('left', vw), r = edge('right', vw), t = edge('top', vh), b = edge('bottom', vh);
      de.classList.toggle('toy-insets', !!(l || r || t || b));
      de.style.setProperty('--toy-dx', (l - r) / 2 + 'px');
      de.style.setProperty('--toy-dy', (t - b) / 2 + 'px');
      de.style.setProperty('--toy-safe-left', l + 'px');
      de.style.setProperty('--toy-safe-right', r + 'px');
      de.style.setProperty('--toy-safe-top', t + 'px');
      de.style.setProperty('--toy-safe-bottom', b + 'px');
    }
    if (!(w > 0)) w = 960;
    w = Math.max(240, Math.round(w));
    cv.parentNode.style.setProperty('--title-unit', Math.min(1.25, w / 960) + 'px');
    cv.style.width = w + 'px';
    cv.style.height = Math.round(w * 9 / 16) + 'px';
    window.__gameLandscapeFit = vw > vh;
    window.__gameViewportFit = { width: vw, height: vh };
  };
  window.__fitCanvasBox();

  /* 本地 file:// 诊断栈保真：Chromium 下 file:// 引用本地 .js 视为跨源，
     未捕获异常到达 window error 时会被浏览器脱敏成 "Script error. @?:0"，无法定位。
     在脚本加载前轻量包裹回调并记下最后一次真实 Error.stack，供 game.js 错误面板还原。 */
  if (location.protocol === 'file:') {
    (function () {
      function wrapFn(fn) {
        if (typeof fn !== 'function') return fn;
        if (fn.__xxjzDiag) return fn.__xxjzDiag;
        var w = function () {
          try {
            return fn.apply(this, arguments);
          } catch (err) {
            window.__xxjzLastErr = {
              at: Date.now(),
              text: (err && (err.stack || err.message)) || String(err)
            };
            throw err;
          }
        };
        try { fn.__xxjzDiag = w; w.__xxjzOrig = fn; } catch (_) {}
        return w;
      }
      var origAdd = EventTarget.prototype.addEventListener;
      var origRem = EventTarget.prototype.removeEventListener;
      EventTarget.prototype.addEventListener = function (type, fn, opts) {
        if (typeof fn === 'function' && type !== 'error' && type !== 'unhandledrejection') {
          return origAdd.call(this, type, wrapFn(fn), opts);
        }
        return origAdd.call(this, type, fn, opts);
      };
      EventTarget.prototype.removeEventListener = function (type, fn, opts) {
        if (typeof fn === 'function' && fn.__xxjzDiag) {
          return origRem.call(this, type, fn.__xxjzDiag, opts);
        }
        return origRem.call(this, type, fn, opts);
      };
      var origST = window.setTimeout;
      window.setTimeout = function (fn) {
        if (typeof fn === 'function') arguments[0] = wrapFn(fn);
        return origST.apply(this, arguments);
      };
      var origSI = window.setInterval;
      window.setInterval = function (fn) {
        if (typeof fn === 'function') arguments[0] = wrapFn(fn);
        return origSI.apply(this, arguments);
      };
      if (window.requestAnimationFrame) {
        var origRAF = window.requestAnimationFrame;
        window.requestAnimationFrame = function (fn) {
          return origRAF.call(this, typeof fn === 'function' ? wrapFn(fn) : fn);
        };
      }
    })();
  }
  