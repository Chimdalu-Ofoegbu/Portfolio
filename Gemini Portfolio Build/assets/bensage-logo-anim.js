/* Bensage header logo, Dot drag (13c). Live SVG, no background, colours from the page palette. Built 2026-12-13 from video/src/logo. */
"use strict";
(() => {
  // src/logo/dotDragCore.ts
  var PATHS = {
    B: "M47.0356 0.25C52.275 0.25 56.3107 1.38284 59.1429 3.64853C61.975 5.91422 63.4618 9.10034 63.4618 13.0653C63.4618 16.039 62.683 18.4463 61.1961 20.358C59.6385 22.2696 57.4436 23.6149 54.6115 24.3229C61.8334 25.739 65.5151 29.6331 65.5151 36.147C65.5151 40.3951 63.9574 43.7937 60.8421 46.201C57.7268 48.6082 53.337 49.8119 47.5312 49.8119H0V0.25H47.0356ZM6.15984 21.774H47.3188C50.4341 21.774 52.9122 21.066 54.6823 19.6499C56.3815 18.2339 57.302 16.3222 57.302 13.7733C57.302 11.2952 56.3815 9.38355 54.6823 7.9675C52.983 6.55144 50.5049 5.84341 47.3188 5.84341H6.15984V21.774ZM6.15984 44.2185H47.5312C51.2838 44.2185 54.1867 43.5105 56.1691 42.0236C58.1516 40.6075 59.2137 38.5543 59.2137 35.9346C59.2137 33.1733 58.1516 31.0492 56.1691 29.5623C54.1159 28.0755 51.213 27.2966 47.5312 27.2966H6.15984V44.2185Z",
    E1: "M70.4102 0.25H101.988V5.91422H76.57V21.774H97.74V27.4382H76.57V44.1477H102.909V49.8119H70.4102V0.25Z",
    N: "M105.473 49.8119V0.25H111.137L137.759 38.4835V0.25H143.777V49.8119H138.113L111.491 11.5784V49.8119H105.473Z",
    S: "M153.755 33.4773C153.964 36.8137 155.284 39.4551 157.717 41.4013C160.08 43.3476 163.139 44.3207 166.892 44.3207C170.229 44.3207 172.87 43.6256 174.955 42.166C177.041 40.7063 178.083 38.6905 178.083 36.0491C178.083 34.1724 177.458 32.6432 176.346 31.5311C175.233 30.4189 173.774 29.6543 171.967 29.0982C170.159 28.5422 167.796 28.0556 164.738 27.4995C159.872 26.6654 155.979 25.3447 153.13 23.3985C150.21 21.5217 148.82 18.4633 148.82 14.1538C148.82 11.4429 149.515 9.0101 150.905 6.92483C152.295 4.83955 154.242 3.17134 156.744 1.98968C159.246 0.877535 162.166 0.251953 165.433 0.251953C168.839 0.251953 171.897 0.877534 174.538 2.1287C177.18 3.37986 179.265 5.1871 180.794 7.41139C182.323 9.63568 183.157 12.2075 183.366 15.1269H177.388C176.971 12.3465 175.72 10.0527 173.565 8.31501C171.341 6.64679 168.63 5.74317 165.433 5.74317C162.166 5.74317 159.594 6.50777 157.717 7.89796C155.771 9.28814 154.867 11.3039 154.867 13.8062C154.867 15.683 155.423 17.1427 156.535 18.1853C157.648 19.2279 159.038 19.9925 160.845 20.5486C162.583 21.1047 165.016 21.5913 168.074 22.0778C172.94 22.9119 176.832 24.3021 179.752 26.2484C182.671 28.1946 184.131 31.253 184.131 35.4931C184.131 38.2734 183.366 40.7758 181.906 42.9306C180.447 45.1548 178.431 46.8231 175.79 48.0047C173.148 49.2559 170.159 49.812 166.823 49.812C163 49.812 159.663 49.1864 156.883 47.7962C154.033 46.406 151.809 44.5293 150.28 42.0269C148.75 39.5246 147.916 36.6747 147.777 33.4773H153.755Z",
    A: "M166.293 49.8119L185.197 0.25H192.49L211.324 49.8119H204.739L199.499 36.4302H177.905L172.665 49.8119H166.293ZM179.745 30.8368H197.659L188.667 6.97626L179.745 30.8368Z",
    G: "M191.662 12.0851C193.542 8.32634 196.257 5.47246 199.806 3.38426C203.287 1.29606 207.394 0.251953 212.057 0.251953C217.417 0.251953 221.941 1.71369 225.561 4.63718C229.181 7.56066 231.478 11.5282 232.452 16.5399H226.466C225.491 13.1988 223.751 10.5537 221.245 8.67437C218.67 6.79498 215.538 5.82049 211.918 5.82049C208.577 5.82049 205.584 6.65578 203.008 8.25673C200.433 9.92729 198.484 12.1547 197.092 15.0782C195.7 18.0017 195.004 21.3428 195.004 25.032C195.004 28.7907 195.7 32.0622 197.092 34.9857C198.484 37.9092 200.433 40.2062 203.008 41.8072C205.514 43.4777 208.438 44.2434 211.779 44.2434C214.702 44.2434 217.347 43.6866 219.714 42.5728C222.081 41.4591 223.89 39.7886 225.213 37.7004C226.535 35.6122 227.232 33.1063 227.232 30.2525V28.5819H212.614V23.0134H233.148V49.3943H228.136L227.51 41.668C226.118 43.8954 224.099 45.7748 221.454 47.3757C218.74 49.0463 215.468 49.812 211.709 49.812C207.254 49.812 203.287 48.7678 199.806 46.6796C196.326 44.5914 193.611 41.7376 191.662 37.9788C189.713 34.22 188.809 29.9044 188.809 25.032C188.809 20.1595 189.713 15.8439 191.662 12.0851Z",
    E2: "M221.223 0.25H252.801V5.91422H227.383V21.774H248.553V27.4382H227.383V44.1477H253.721V49.8119H221.223V0.25Z"
  };
  var ORDER = ["B", "E1", "N", "E2", "G", "A", "S"];
  var SG = ["E2", "G", "A", "S"];
  var BEN = ["B", "E1", "N"];
  var PO = ["S", "A", "G", "E2"];
  var IS = { S: 1, A: 1, G: 1, E2: 1 };
  var SPREAD = { S: 8, A: 28.8, G: 54.3, E2: 69.2 };
  var BOX = {
    B: [0, 65.5],
    E1: [70.4, 102.9],
    N: [105.5, 143.8],
    S: [147.8, 184.1],
    A: [166.3, 211.3],
    G: [188.8, 233.1],
    E2: [221.2, 253.7]
  };
  var CX = {};
  var HW = {};
  for (const k in BOX) {
    CX[k] = (BOX[k][0] + BOX[k][1]) / 2;
    HW[k] = (BOX[k][1] - BOX[k][0]) / 2;
  }
  var cl = (x) => x < 0 ? 0 : x > 1 ? 1 : x;
  var seg = (t, a, d) => cl((t - a) / d);
  var f2 = (v) => (+v).toFixed(2);
  var oExpo = (x) => x >= 1 ? 1 : 1 - Math.pow(2, -10 * x);
  var ioCub = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  var oBack = (x, s) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);
  var oQuad = (x) => 1 - (1 - x) * (1 - x);
  var bez = (p0, p1, p2, s) => (1 - s) * (1 - s) * p0 + 2 * (1 - s) * s * p1 + s * s * p2;
  var hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  var mix = (a, b, k) => {
    const A = hx(a), B = hx(b);
    return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(",") + ")";
  };
  var base = (c) => {
    const o = {};
    ORDER.forEach((id) => o[id] = { dx: 0, dy: 0, sx: 1, sy: 1, rot: 0, py: 25.5, fc: c.fill, sc: c.line, sw: IS[id] ? 0.5 : 0 });
    return o;
  };
  var gh = (id, s, fill, op) => '<use href="#bsl-p-' + id + '" transform="translate(' + f2(s.dx || 0) + " " + f2(s.dy || 0) + ") translate(" + CX[id] + " 25.5) rotate(" + f2(s.rot || 0) + ") translate(" + -CX[id] + ' -25.5)" fill="' + fill + '" fill-opacity="' + f2(op) + '" stroke="none"/>';
  var ln = (x1, y1, x2, y2, col, w, op) => '<line x1="' + f2(x1) + '" y1="' + f2(y1) + '" x2="' + f2(x2) + '" y2="' + f2(y2) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" opacity="' + f2(op) + '"/>';
  var sq = (x, y, w, h, col) => '<rect x="' + f2(x - w / 2) + '" y="' + f2(y - h / 2) + '" width="' + f2(w) + '" height="' + f2(h) + '" fill="' + col + '"/>';
  var spark = (x0, u, c) => {
    if (u <= 0 || u >= 0.35) return "";
    const p = oExpo(u / 0.35);
    let s = "";
    [[-0.8, -0.6], [-0.3, -1], [0.3, -1]].forEach((v) => {
      s += ln(x0 + v[0] * (1.5 + 3 * p), -1 + v[1] * (1.5 + 3 * p), x0 + v[0] * (3 + 6 * p), -1 + v[1] * (3 + 6 * p), c.acc, 0.7, 1 - u / 0.35);
    });
    return s;
  };
  var knock = (u) => u > 0 && u < 0.3 ? -0.7 * Math.exp(-u * 12) * Math.sin(u * 50) : 0;
  var riseOne = (q, t, a, d) => {
    const e = oExpo(seg(t, a, d)), s = Math.sin(Math.PI * seg(t, a + 0.55 * d, 0.5 * d)) * 0.09;
    q.dy = 56 * (1 - e);
    q.py = 50;
    q.sy = (1 + 0.22 * (1 - e)) * (1 - s);
    q.sx = (1 - 0.12 * (1 - e)) * (1 + 0.7 * s);
  };
  var PU = 0.4;
  var DV = 0.09;
  var HK = 0.05;
  var T1 = DV + HK;
  var TK = 0.16;
  var POP = 0.8;
  var A0 = 0.38;
  var LY = 50.6;
  var LX0 = -4;
  var LX1 = 336;
  var LOOP = 2.8;
  var T2 = () => T1 + PU;
  var AJ = (j) => A0 + T2() * j;
  var TP = (j) => AJ(j) + T1 + POP * PU;
  var LJ = (j) => AJ(j) + T2() + 0.15;
  var IL = () => LJ(3) + 0.45;
  var LT = (j) => 0.2 + 0.42 * j;
  var spot = (id) => CX[id] + SPREAD[id];
  var popFx = (sp, hw, u, c) => {
    if (u <= 0 || u >= 0.25) return "";
    const p = oExpo(u / 0.25), op = 1 - u / 0.25;
    let s = "";
    [-1, 1].forEach((k) => {
      s += ln(sp + k * (hw + 1 + 3 * p), LY - 1 - 2 * p, sp + k * (hw + 2.5 + 6 * p), LY - 2.5 - 5 * p, c.acc, 0.6, op);
      s += ln(sp + k * (hw - 3 + 2 * p), LY - 2 - 4 * p, sp + k * (hw - 2 + 3.5 * p), LY - 4.5 - 8 * p, c.acc, 0.6, op);
    });
    return s;
  };
  function letterState(j, t) {
    const id = PO[j], v = t - AJ(j);
    if (v < T1) return { dx: SPREAD[id], yT: 53.2, sy: 1, ph: 0 };
    const s = cl((v - T1) / PU), u = t - TP(j);
    let yT;
    if (s < 0.08) yT = 53.2 - 2.6 * (s / 0.08) * (s / 0.08);
    else if (s < POP) {
      const q = (s - 0.08) / (POP - 0.08);
      yT = 50.6 - 42.6 * (0.5 * q + 0.5 * q * q);
    } else yT = 8 - 10.7 * oExpo((s - POP) / (1 - POP));
    const sy = u < 0 ? 1 + 0.28 * Math.sin(Math.PI / 2 * cl((s - 0.08) / (POP - 0.08))) : 1 + 0.28 * Math.exp(-u * 16) * Math.cos(u * 44);
    if (v < T2()) return { dx: SPREAD[id], yT, sy, ph: 1 };
    const w = v - T2();
    return { dx: SPREAD[id] * (1 - ioCub(seg(w, 0, TK))), yT: 0.25 - 2.95 * (1 - oBack(seg(w, 0.6 * TK, 0.14), 1.6)), sy, ph: 2 };
  }
  function lineAmp(j, t) {
    const v = t - AJ(j);
    if (v < DV) return 0;
    if (v < T1) return 1.6 * Math.sin(Math.PI / 2 * (v - DV) / HK);
    const u = t - TP(j);
    if (u < 0) return 1.6 - 3.8 * oQuad(cl((v - T1) / PU / 0.2));
    return -2.2 * Math.exp(-u * 13) * Math.cos(u * 45);
  }
  function dotState(t) {
    if (t < 0.28) return null;
    let j = -1;
    for (let k = 0; k < 4; k++) if (t >= AJ(k)) j = k;
    if (j < 0) {
      const p = oBack(seg(t, 0.28, 0.15), 1.8);
      return { x: 150, y: -9, w: 2.6 * p, h: 2.6 * p, j };
    }
    const sp = spot(PO[j]), v = t - AJ(j);
    if (v < DV) {
      const m2 = v / DV, mi = m2 * m2, x0 = j ? spot(PO[j - 1]) : 150, y0 = j ? -12 : -9;
      return { x: bez(x0, sp, sp, mi), y: bez(y0, y0 - 6, LY - 1.1, mi), w: 2.6 * (1 - 0.22 * m2), h: 2.6 * (1 + 0.4 * m2), j };
    }
    if (v < T1) {
      const g = Math.sin(Math.PI / 2 * (v - DV) / HK), w = 2.6 * (1 + 0.5 * g), h = 2.6 * (1 - 0.4 * g);
      return { x: sp, y: LY + 1.6 * g - h / 2 + 0.2, w, h, j };
    }
    if (v < T2()) {
      const s = (v - T1) / PU, b = oQuad(cl(s / 0.15)), u = t - TP(j), dc = u < 0 ? 1 : Math.exp(-u * 20), yf = letterState(j, t).yT - 1.3 - (0.5 + 7.5 * s * s);
      return { x: sp, y: 51.62 + (yf - 51.62) * b, w: 3.9 + (2.6 * (1 - 0.1 * dc) - 3.9) * b, h: 1.56 + (2.6 * (1 + 0.15 * dc) - 1.56) * b, j };
    }
    const m = ioCub(seg(v - T2(), 0, 0.22));
    return { x: sp + (CX.E2 - sp) * m, y: -12 + 3 * m, w: 2.6, h: 2.6, j: 4 };
  }
  function lineFn(t) {
    const am = [];
    PO.forEach((id, j) => {
      const A = lineAmp(j, t);
      if (Math.abs(A) > 0.01) am.push([spot(id), HW[id] + 6, A]);
    });
    return (x) => {
      let y = LY;
      for (const a of am) {
        const d = Math.abs(x - a[0]);
        if (d < a[1]) y += a[2] * (0.5 + 0.5 * Math.cos(Math.PI * d / a[1]));
      }
      return y;
    };
  }
  function pts(Y, x0, x1) {
    const n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / 1.5));
    let d = "";
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      d += (i ? "L" : "") + f2(x) + " " + f2(Y(x));
    }
    return d;
  }
  function introDrag(t, o, c) {
    let fxB = "", fxF = "", ox = 0;
    const Y = lineFn(t);
    BEN.forEach((id, i) => riseOne(o[id], t, 0.1 + 0.05 * i, 0.45));
    PO.forEach((id, j) => {
      const q = o[id], L = letterState(j, t), v = t - AJ(j), up = t - TP(j), ul = t - LJ(j);
      q.dx = L.dx;
      q.dy = L.yT - 0.25;
      q.sy = L.sy;
      q.sx = 1 / Math.sqrt(L.sy);
      q.py = 0.25;
      const fl = v < DV ? 0 : ul < 0 ? 1 : 1 - seg(ul, 0, 0.35);
      q.sc = mix(c.line, c.acc, fl);
      q.sw = 0.5 + 0.4 * fl;
      if (up > 0 && up < 0.09 || L.ph === 2 && v - T2() < TK)
        [0.02, 0.04].forEach((d, n) => {
          const g = letterState(j, t - d);
          fxB += gh(id, { dx: g.dx, dy: g.yT - 0.25 }, c.acc, 0.3 - 0.13 * n);
        });
      fxF += popFx(spot(id), HW[id], up, c) + spark(BOX[id][0], ul, c);
      ox += knock(ul);
    });
    const a = oExpo(seg(t, 0, 0.25)), r = ioCub(seg(t, TP(3) + 0.1, 0.3)), x0 = LX0 + (LX1 - LX0) * r, x1 = LX0 + (LX1 - LX0) * a;
    const line = x1 - x0 > 0.3 ? '<path d="M' + pts(Y, x0, x1) + '" fill="none" stroke="' + c.acc + '" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>' : "";
    const dp = dotState(t);
    if (dp && dp.j >= 0 && dp.j < 4) {
      const v = t - AJ(dp.j);
      if (v >= T1 && v < T2()) fxB += ln(dp.x, dp.y + dp.h / 2, dp.x, letterState(dp.j, t).yT, c.acc, 0.45, 1);
    }
    fxF = line + fxF + (dp ? sq(dp.x, dp.y, dp.w, dp.h, c.acc) : "");
    return {
      fxB,
      fxF,
      ox,
      z: null,
      gs: 1 + 0.03 * Math.sin(Math.PI * seg(t, LJ(3) + 0.03, 0.35)),
      clipD: "M-300 -60L600 -60L600 " + LY + "L" + pts(Y, LX1, LX0) + "L-300 " + LY + "Z"
    };
  }
  function loopPart(u, o, c) {
    const z = ["E2", "G", "A", "S"];
    let fxB = "", fxF = "";
    SG.forEach((id, j) => {
      const v = u - LT(j);
      if (v < 0 || v > 0.45) return;
      const q = o[id], fl = Math.sin(Math.PI * cl(v / 0.45));
      q.dy = v < 0.16 ? -5 * oQuad(v / 0.16) : -5 * (1 - oBack((v - 0.16) / 0.29, 1.6));
      q.rot = -6 * fl;
      q.sc = mix(c.line, c.acc, fl);
      q.sw = 0.5 + 0.4 * fl;
      fxB += gh(id, { dx: 1.8, dy: 1.8, rot: q.rot }, c.shadow, fl * 0.9);
    });
    SG.forEach((id, j) => {
      if (u >= LT(j) + 0.08) {
        z.splice(z.indexOf(id), 1);
        z.push(id);
      }
    });
    let cx = CX.E2, cy = -9;
    [[LT(1) - 0.2, CX.E2, CX.G, 0.18], [LT(2) - 0.2, CX.G, CX.A, 0.18], [LT(3) - 0.2, CX.A, CX.S, 0.18], [2.1, CX.S, CX.E2, 0.35]].forEach((h) => {
      if (u >= h[0]) {
        const m = seg(u, h[0], h[3]);
        cx = h[1] + (h[2] - h[1]) * ioCub(m);
        cy = -9 - 4 * Math.sin(Math.PI * m);
      }
    });
    cy += Math.min(0, ...SG.map((id) => o[id].dy));
    SG.forEach((id) => {
      const q = o[id];
      if (q.dy < -0.3 && Math.abs(cx - CX[id]) < 1) {
        const th = q.rot * Math.PI / 180;
        fxF += ln(cx, cy + 1.3, CX[id] + 25.25 * Math.sin(th), 25.5 - 25.25 * Math.cos(th) + q.dy, c.acc, 0.45, 1);
      }
    });
    fxF += sq(cx, cy, 2.6, 2.6, c.acc);
    return { z, fxB, fxF, ox: 0, gs: 1, clipD: null };
  }
  function frameState(tt, c) {
    const o = base(c);
    const r = tt < IL() ? introDrag(tt, o, c) : loopPart((tt - IL()) % LOOP, o, c);
    return { o, zOrder: BEN.concat(r.z || SG), fxB: r.fxB || "", fxF: r.fxF || "", ox: r.ox || 0, gs: r.gs || 1, clipD: r.clipD };
  }

  // src/logo/web.ts
  var VB = { x: -6, y: -18, w: 351, h: 75 };
  var UNIT = 169.314 / 253.971;
  var SHADOW = { mono: "#000000", green: "#08200F", cream: "#F6DCD1", navy: "#1D283C" };
  var NS = "http://www.w3.org/2000/svg";
  function toHex(v, fallback) {
    v = (v || "").trim();
    let m = /^#([0-9a-f]{3})$/i.exec(v);
    if (m) return "#" + m[1].split("").map((c) => c + c).join("");
    if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/i.exec(v);
    if (m) return "#" + [m[1], m[2], m[3]].map((n) => (+n).toString(16).padStart(2, "0")).join("");
    return fallback;
  }
  function darken(hex, k) {
    const n = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k)));
    return "#" + n.map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  function readColours() {
    const root = document.documentElement, cs = getComputedStyle(root);
    const v = (name) => cs.getPropertyValue(name);
    const pal = root.getAttribute("data-palette") || "green";
    return {
      fill: toHex(v("--color-accent"), "#94D96C"),
      line: toHex(v("--color-logo-shade"), "#2E501A"),
      acc: toHex(v("--color-lime"), "#BFF000"),
      shadow: SHADOW[pal] || darken(toHex(v("--color-bg-deep"), "#103D20"), 0.45)
    };
  }
  var el = (tag, attrs, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  };
  function mount(wrap) {
    if (getComputedStyle(wrap).position === "static") wrap.style.position = "relative";
    const svg = el("svg", {
      class: "brand-logo-anim",
      "aria-hidden": "true",
      focusable: "false",
      viewBox: `${VB.x} ${VB.y} ${VB.w} ${VB.h}`
    });
    Object.assign(svg.style, {
      position: "absolute",
      left: VB.x * UNIT + "px",
      top: VB.y * UNIT + "px",
      width: VB.w * UNIT + "px",
      height: VB.h * UNIT + "px",
      overflow: "visible",
      pointerEvents: "none"
    });
    const defs = el("defs", {}, svg);
    ORDER.forEach((id) => el("path", { id: "bsl-p-" + id, d: PATHS[id] }, defs));
    const clipPath = el("path", { d: "" }, el("clipPath", { id: "bsl-rise" }, defs));
    const logo = el("g", {}, svg);
    const clipper = el("g", {}, logo);
    const fxB = el("g", {}, clipper);
    const glyphs = el("g", {}, clipper);
    const fxF = el("g", {}, logo);
    const G = {};
    ORDER.forEach((id) => {
      const g = el("g", {}, glyphs);
      G[id] = { g, f: el("path", { d: PATHS[id] }, g), s: el("path", { d: PATHS[id], fill: "none", "stroke-linejoin": "round" }, g) };
    });
    wrap.appendChild(svg);
    const still = wrap.querySelector(".brand-logo-svg");
    let colours = readColours(), zCur = "";
    const draw = (t) => {
      const r = frameState(t, colours);
      logo.setAttribute("transform", `translate(${r.ox.toFixed(2)} 0) translate(127 25.5) scale(${r.gs.toFixed(4)}) translate(-127 -25.5)`);
      if (r.clipD) {
        clipPath.setAttribute("d", r.clipD);
        clipper.setAttribute("clip-path", "url(#bsl-rise)");
      } else clipper.removeAttribute("clip-path");
      const z = r.zOrder.join();
      if (z !== zCur) {
        zCur = z;
        r.zOrder.forEach((id) => glyphs.appendChild(G[id].g));
      }
      ORDER.forEach((id) => {
        const q = r.o[id], e = G[id], px = CX[id];
        e.g.setAttribute("transform", `translate(${q.dx.toFixed(2)} ${q.dy.toFixed(2)}) translate(${px} ${q.py}) rotate(${q.rot.toFixed(2)}) scale(${q.sx.toFixed(4)} ${q.sy.toFixed(4)}) translate(${-px} ${-q.py})`);
        e.f.setAttribute("fill", q.fc);
        e.s.setAttribute("stroke", q.sc);
        e.s.setAttribute("stroke-width", q.sw.toFixed(3));
      });
      fxB.innerHTML = r.fxB;
      fxF.innerHTML = r.fxF;
      if (still) still.style.opacity = "0";
    };
    return { draw, recolour: () => {
      colours = readColours();
    } };
  }
  (function() {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let logo = null;
    let t = 0, last = 0, raf = 0, onScreen = true, playing = false;
    const END = IL() + LOOP;
    const tick = (now) => {
      const dt = last ? Math.min(0.1, (now - last) / 1e3) : 0;
      last = now;
      t += dt;
      if (t >= END) t -= LOOP;
      logo.draw(t);
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!raf && playing && onScreen && logo) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    const halt = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };
    function init() {
      if (logo) return true;
      const wrap = document.querySelector(".site-header .brand-logo-wrap") || document.querySelector(".brand-logo-wrap");
      if (!wrap) return false;
      logo = mount(wrap);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((es) => {
          onScreen = es[0].isIntersecting;
          onScreen ? run() : halt();
        }).observe(wrap);
      }
      return true;
    }
    const api = {
      /** Play from the start of the intro (call when the header is revealed if autoplay is off). */
      play() {
        if (reduce || !init()) return;
        logo.recolour();
        t = 0;
        playing = true;
        halt();
        logo.draw(0);
        run();
      },
      pause() {
        playing = false;
        halt();
      },
      resume() {
        if (reduce || !logo) return;
        playing = true;
        run();
      },
      /** Draw one moment (seconds on the intro+loop timeline) without playing. For checks. */
      seek(s) {
        if (!init()) return;
        playing = false;
        halt();
        t = s;
        logo.draw(s);
      },
      introSeconds: IL(),
      loopSeconds: LOOP
    };
    window.BensageLogo = api;
    const HOLD = "intro-pre";
    const auto = () => {
      const wrap = document.querySelector(".site-header .brand-logo-wrap") || document.querySelector(".brand-logo-wrap");
      if (!wrap || wrap.getAttribute("data-logo-autoplay") === "false") return;
      const body = document.body;
      let held = body.classList.contains(HOLD);
      if (!held) api.play();
      new MutationObserver(() => {
        const h = body.classList.contains(HOLD);
        if (h === held) return;
        held = h;
        if (h) api.pause();
        else api.play();
      }).observe(body, { attributes: true, attributeFilter: ["class"] });
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", auto);
    else auto();
  })();
})();
