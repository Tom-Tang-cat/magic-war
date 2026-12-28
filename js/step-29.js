
/* ============================================================
   确定性数学库（联机专用）
   ------------------------------------------------------------
   问题：ECMAScript 只规定 + - * / sqrt 必须精确舍入；Math.sin / cos / atan2 / exp /
   pow / hypot … 的结果「实现自定」。Chrome / 安卓（V8）、Firefox、iPhone（Safari 的
   JavaScriptCore + 苹果 libm）在最后一两位上可能不同 —— 单机无所谓，锁步联机里这一位
   差异会滚雪球，几秒后两边的血量、位置就不一样了。
   做法：把 fdlibm（Sun 的经典 libm，V8 / Firefox 的三角函数也源自它）移植成纯 JS，
   只用 + - * / 、Math.sqrt / floor / trunc 和位操作 —— 这些在所有引擎上逐位相同。
   联机时 update() 期间把 Math.* 临时换成这里的版本（见 net-sync.js），渲染与单机不受影响。
   精度：sin / cos / atan / atan2 / exp / log 与 fdlibm 同级（≤1 ulp）；
         pow 的非整数指数走 exp(y·log x)，误差略大（相对 1e-15 量级），但两端一致。
   ============================================================ */
'use strict';

const DET_MATH = (() => {
  // ---------- 位操作：读写 double 的高 / 低 32 位（显式小端，跨平台一致） ----------
  const view = new DataView(new ArrayBuffer(8));
  const hi = x => { view.setFloat64(0, x, true); return view.getInt32(4, true); };
  const lo = x => { view.setFloat64(0, x, true); return view.getUint32(0, true); };
  const withHi = (x, h) => { view.setFloat64(0, x, true); view.setInt32(4, h, true); return view.getFloat64(0, true); };
  const fromWords = (h, l) => { view.setInt32(4, h, true); view.setUint32(0, l, true); return view.getFloat64(0, true); };
  // 2^k（k 为整数），直接拼指数位，不走 Math.pow
  function pow2(k) {
    if (k > 1023) return pow2(1023) * pow2(k - 1023);
    if (k < -1022) return pow2(-1022) * pow2(k + 1022);
    return fromWords((k + 1023) << 20, 0);
  }

  // ---------- sin / cos（FreeBSD k_sin.c / k_cos.c / e_rem_pio2.c 中等参数路径） ----------
  const S1 = -1.66666666666666324348e-01, S2 = 8.33333333332248946124e-03, S3 = -1.98412698298579493134e-04,
    S4 = 2.75573137070700676789e-06, S5 = -2.50507602534068634195e-08, S6 = 1.58969099521155010221e-10;
  const C1 = 4.16666666666666019037e-02, C2 = -1.38888888888741095749e-03, C3 = 2.48015872894767294178e-05,
    C4 = -2.75573143513906633035e-07, C5 = 2.08757232129817482790e-09, C6 = -1.13596475577881948265e-11;
  function ksin(x, y, iy) {
    const z = x * x, w = z * z;
    const r = S2 + z * (S3 + z * S4) + z * w * (S5 + z * S6);
    const v = z * x;
    if (iy === 0) return x + v * (S1 + z * r);
    return x - ((z * (0.5 * y - v * r) - y) - v * S1);
  }
  function kcos(x, y) {
    const z = x * x, w = z * z;
    const r = z * (C1 + z * (C2 + z * C3)) + w * w * (C4 + z * (C5 + z * C6));
    const hz = 0.5 * z, ww = 1 - hz;
    return ww + (((1 - ww) - hz) + (z * r - x * y));
  }
  const invpio2 = 6.36619772367581382433e-01,
    pio2_1 = 1.57079632673412561417e+00, pio2_1t = 6.07710050650619224932e-11,
    pio2_2 = 6.07710050630396597660e-11, pio2_2t = 2.02226624879595063154e-21,
    pio2_3 = 2.02226624871116645580e-21, pio2_3t = 8.47842766036889956997e-32;
  const REM = [0, 0, 0];               // [n, y0, y1]，复用避免每次分配
  const TWO_PI_HI = 6.28318530717958623200e+00;
  function remPio2(x) {
    let ax = x < 0 ? -x : x;
    // 超大参数（> 约 1.6e6）：先按 2π 折回来。精度会下降，但纯算术、两端一致；游戏里不会用到这么大的角。
    if (ax > 1.6e6) {
      const k = Math.floor(ax / TWO_PI_HI);
      ax = ax - k * TWO_PI_HI;
      x = x < 0 ? -ax : ax;
    }
    const fn = Math.floor(x * invpio2 + 0.5);
    let r = x - fn * pio2_1;
    let w = fn * pio2_1t;
    // 第二、三轮修正（fdlibm 只在抵消严重时做；这里总是做，结果只会更准）
    let t = r; w = fn * pio2_2; r = t - w; w = fn * pio2_2t - ((t - r) - w);
    t = r; w = fn * pio2_3; r = t - w; w = fn * pio2_3t - ((t - r) - w);
    const y0 = r - w;
    REM[0] = (fn % 4 + 4) % 4; REM[1] = y0; REM[2] = (r - y0) - w;
    return REM;
  }
  const PIO4 = 7.85398163397448278999e-01;
  function sin(x) {
    x = +x;
    if (x !== x || x === Infinity || x === -Infinity) return NaN;
    const ax = x < 0 ? -x : x;
    if (ax <= PIO4) return ax < 3.725290298461914e-9 ? x : ksin(x, 0, 0);
    const [n, y0, y1] = remPio2(x);
    switch (n & 3) {
      case 0: return ksin(y0, y1, 1);
      case 1: return kcos(y0, y1);
      case 2: return -ksin(y0, y1, 1);
      default: return -kcos(y0, y1);
    }
  }
  function cos(x) {
    x = +x;
    if (x !== x || x === Infinity || x === -Infinity) return NaN;
    const ax = x < 0 ? -x : x;
    if (ax <= PIO4) return ax < 3.725290298461914e-9 ? 1 : kcos(x, 0);
    const [n, y0, y1] = remPio2(x);
    switch (n & 3) {
      case 0: return kcos(y0, y1);
      case 1: return -ksin(y0, y1, 1);
      case 2: return -kcos(y0, y1);
      default: return ksin(y0, y1, 1);
    }
  }
  function tan(x) { return sin(x) / cos(x); }

  // ---------- atan / atan2（s_atan.c / e_atan2.c） ----------
  const atanhi = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800e+00];
  const atanlo = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
  const aT = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01,
    -1.11111104054623557880e-01, 9.09088713343650656196e-02, -7.69187620504482999495e-02,
    6.66107313738753120669e-02, -5.83357013379057348645e-02, 4.97687799461593236017e-02,
    -3.65315727442169155270e-02, 1.62858201153657823623e-02];
  function atan(x) {
    x = +x;
    if (x !== x) return NaN;
    const neg = x < 0 || (x === 0 && 1 / x < 0);
    let ax = neg ? -x : x;
    if (ax >= 7.378697629483821e19) return neg ? -(atanhi[3] + atanlo[3]) : atanhi[3] + atanlo[3];
    let id;
    if (ax < 0.4375) {
      if (ax < 3.725290298461914e-9) return x;
      id = -1;
    } else if (ax < 1.1875) {
      if (ax < 0.6875) { id = 0; ax = (2 * ax - 1) / (2 + ax); }
      else { id = 1; ax = (ax - 1) / (ax + 1); }
    } else if (ax < 2.4375) { id = 2; ax = (ax - 1.5) / (1 + 1.5 * ax); }
    else { id = 3; ax = -1 / ax; }
    const z = ax * ax, w = z * z;
    const s1 = z * (aT[0] + w * (aT[2] + w * (aT[4] + w * (aT[6] + w * (aT[8] + w * aT[10])))));
    const s2 = w * (aT[1] + w * (aT[3] + w * (aT[5] + w * (aT[7] + w * aT[9]))));
    let res;
    if (id < 0) res = ax - ax * (s1 + s2);
    else res = atanhi[id] - ((ax * (s1 + s2) - atanlo[id]) - ax);
    return neg ? -res : res;
  }
  const PI = 3.14159265358979311600e+00, PI_LO = 1.22464679914735317720e-16, PIO2 = 1.57079632679489655800e+00;
  function atan2(y, x) {
    y = +y; x = +x;
    if (x !== x || y !== y) return NaN;
    if (x === 1) return atan(y);
    const yNeg = y < 0 || (y === 0 && 1 / y < 0);
    const xNeg = x < 0 || (x === 0 && 1 / x < 0);
    if (y === 0) return xNeg ? (yNeg ? -PI : PI) : y;
    if (x === 0) return yNeg ? -PIO2 : PIO2;
    if (x === Infinity || x === -Infinity) {
      if (y === Infinity || y === -Infinity) {
        const q = xNeg ? 3 * PIO2 / 2 : PIO2 / 2;    // ±3π/4 或 ±π/4
        return yNeg ? -q : q;
      }
      return xNeg ? (yNeg ? -PI : PI) : (yNeg ? -0 : 0);
    }
    if (y === Infinity || y === -Infinity) return yNeg ? -PIO2 : PIO2;
    let z = atan((yNeg ? -y : y) / (xNeg ? -x : x));
    if (xNeg) z = PI - (z - PI_LO);
    return yNeg ? -z : z;
  }
  function acos(x) {
    x = +x;
    if (!(x >= -1 && x <= 1)) return NaN;
    return atan2(Math.sqrt((1 - x) * (1 + x)), x);
  }
  function asin(x) {
    x = +x;
    if (!(x >= -1 && x <= 1)) return NaN;
    return atan2(x, Math.sqrt((1 - x) * (1 + x)));
  }

  // ---------- exp（e_exp.c） ----------
  const o_threshold = 7.09782712893383973096e+02, u_threshold = -7.45133219101941108420e+02;
  const ln2HI = 6.93147180369123816490e-01, ln2LO = 1.90821492927058770002e-10, invln2 = 1.44269504088896338700e+00;
  const P1 = 1.66666666666666019037e-01, P2 = -2.77777777770155933842e-03, P3 = 6.61375632143793436117e-05,
    P4 = -1.65339022054652515390e-06, P5 = 4.13813679705723846039e-08;
  function exp(x) {
    x = +x;
    if (x !== x) return NaN;
    if (x > o_threshold) return Infinity;
    if (x < u_threshold) return 0;
    const ax = x < 0 ? -x : x;
    let k = 0, hiv = 0, lov = 0;
    if (ax > 0.34657359027997264) {               // 0.5·ln2
      if (ax < 1.0397207708399179) {              // 1.5·ln2
        if (x >= 0) { hiv = x - ln2HI; lov = ln2LO; k = 1; }
        else { hiv = x + ln2HI; lov = -ln2LO; k = -1; }
      } else {
        k = Math.trunc(invln2 * x + (x >= 0 ? 0.5 : -0.5));
        hiv = x - k * ln2HI; lov = k * ln2LO;
      }
      x = hiv - lov;
    } else if (ax < 3.725290298461914e-9) {
      return 1 + x;
    }
    const t = x * x;
    const c = x - t * (P1 + t * (P2 + t * (P3 + t * (P4 + t * P5))));
    if (k === 0) return 1 - ((x * c) / (c - 2) - x);
    const y = 1 - ((lov - (x * c) / (2 - c)) - hiv);
    if (k >= -1021) return y * pow2(k);
    return y * pow2(k + 1000) * pow2(-1000);
  }

  // ---------- log（e_log.c） ----------
  const ln2_hi = 6.93147180369123816490e-01, ln2_lo = 1.90821492927058770002e-10, two54 = 1.80143985094819840000e+16;
  const Lg1 = 6.666666666666735130e-01, Lg2 = 3.999999999940941908e-01, Lg3 = 2.857142874366239149e-01,
    Lg4 = 2.222219843214978396e-01, Lg5 = 1.818357216161805012e-01, Lg6 = 1.531383769920937332e-01,
    Lg7 = 1.479819860511658591e-01;
  function log(x) {
    x = +x;
    if (x !== x || x < 0) return NaN;
    if (x === 0) return -Infinity;
    if (x === Infinity) return Infinity;
    let k = 0;
    let hx = hi(x);
    if (hx < 0x00100000) { k -= 54; x *= two54; hx = hi(x); }
    k += (hx >> 20) - 1023;
    hx &= 0x000fffff;
    let i = (hx + 0x95f64) & 0x100000;
    x = withHi(x, hx | (i ^ 0x3ff00000));
    k += i >> 20;
    const f = x - 1;
    if ((0x000fffff & (2 + hx)) < 3) {
      if (f === 0) return k === 0 ? 0 : k * ln2_hi + k * ln2_lo;
      const R = f * f * (0.5 - 0.33333333333333333 * f);
      return k === 0 ? f - R : k * ln2_hi - ((R - k * ln2_lo) - f);
    }
    const s = f / (2 + f), dk = k, z = s * s;
    i = hx - 0x6147a;
    const w = z * z;
    const j = 0x6b851 - hx;
    const t1 = w * (Lg2 + w * (Lg4 + w * Lg6));
    const t2 = z * (Lg1 + w * (Lg3 + w * (Lg5 + w * Lg7)));
    i |= j;
    const R = t2 + t1;
    if (i > 0) {
      const hfsq = 0.5 * f * f;
      return k === 0 ? f - (hfsq - s * (hfsq + R)) : dk * ln2_hi - ((hfsq - (s * (hfsq + R) + dk * ln2_lo)) - f);
    }
    return k === 0 ? f - s * (f - R) : dk * ln2_hi - ((s * (f - R) - dk * ln2_lo) - f);
  }

  // ---------- pow / hypot ----------
  const nativePow = Math.pow;
  function pow(x, y) {
    x = +x; y = +y;
    // 非有限值 / 0 的特殊情况由规范逐条规定（结果是 0、±∞、NaN、1 这类精确值），原生实现可直接用
    if (y === 0) return 1;
    if (x !== x || y !== y || !isFinite(x) || !isFinite(y) || x === 0) return nativePow(x, y);
    if (y === 1) return x;
    if (y === 2) return x * x;
    if (y === -1) return 1 / x;
    if (y === 0.5 && x > 0) return Math.sqrt(x);
    const ay = y < 0 ? -y : y;
    if (ay <= 4096 && Math.floor(ay) === ay) {    // 整数指数：二进制快速幂，纯乘法
      let r = 1, b = x, e = ay;
      while (e > 0) { if (e & 1) r *= b; b *= b; e = Math.floor(e / 2); }
      return y < 0 ? 1 / r : r;
    }
    if (x < 0) {
      if (Math.floor(y) !== y) return NaN;
      // 大的整数指数：符号按奇偶决定
      const odd = Math.floor(y / 2) * 2 !== y;
      const r = exp(y * log(-x));
      return odd ? -r : r;
    }
    return exp(y * log(x));
  }
  function hypot(...args) {
    let sum = 0, inf = false, nan = false;
    for (let i = 0; i < args.length; i++) {
      const v = +args[i];
      if (v === Infinity || v === -Infinity) inf = true;
      else if (v !== v) nan = true;
      else sum += v * v;
    }
    if (inf) return Infinity;
    if (nan) return NaN;
    return Math.sqrt(sum);
  }

  return { sin, cos, tan, atan, atan2, acos, asin, exp, log, pow, hypot };
})();

/* 在 fn 执行期间把 Math 的超越函数换成确定性版本（可嵌套） */
const DET_MATH_NATIVE = {};
for (const k of Object.keys(DET_MATH)) DET_MATH_NATIVE[k] = Math[k];
let detMathDepth = 0;
function withDetMath(fn) {
  if (detMathDepth++ === 0) for (const k in DET_MATH) Math[k] = DET_MATH[k];
  try { return fn(); }
  finally { if (--detMathDepth === 0) for (const k in DET_MATH_NATIVE) Math[k] = DET_MATH_NATIVE[k]; }
}
if (typeof module !== 'undefined') module.exports = { DET_MATH, withDetMath };

