// 첫 화면의 그림. 점 4,700개가 화면을 내리는 만큼 다음 장면의 자리로 옮겨 간다.
// 장면에 나오는 수(32개, 17단계, 9곳, 7개)는 링크드인에 공개한 그림 세 장에서 가져왔다. 글자는 copy.js 의 film 에 있다.
const N = 4700;
const INK = "#17181a", PALE = "#cfcfca", YELLOW = "#ffb800", MID = "#8d8f92", SUB = "#5b5d61";
const COLORS = [PALE, INK, YELLOW, MID];
const TAU = Math.PI * 2;
export const HOLD = 0.5; // 장면마다 멈춰 있는 구간의 비율

const GROUPS = [10, 5, 9, 4, 4]; // 과제 32개의 갈래
const STAGES = [[2, 7, 0, 1, 0], [1, 1, 3, 0, 8, 1], [0, 0, 0, 0, 3, 1]]; // 업무 17단계마다의 과제 수. 전 단계 공통 4개는 따로 둔다
const LINKED = 5; // 끊긴 아홉 곳 가운데 AI로 먼저 이은 곳
const LIMITS = [0, 0, 0, 1, 1, 1, 2]; // 에이전트의 권한. 자동 실행, 승인 후 실행, 알림만

// 사람 모양 안에 드는 점의 자리. 머리는 원, 어깨는 반타원이다.
const GRAIN = 0.058;
const BODY = [];
for (let y = -8; y <= 8; y++) for (let x = -8; x <= 8; x++) {
  const [u, v] = [x * GRAIN, y * GRAIN];
  if (Math.hypot(u, v + 0.2) < 0.16 || (v > 0.02 && v < 0.36 && Math.hypot(u / 0.3, (v - 0.36) / 0.33) < 1)) BODY.push([u, v]);
}

const clamp = (t) => Math.max(0, Math.min(1, t));
const ease = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };
const mix = (a, b, t) => a + (b - a) * t;
let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = () => Float32Array.from({ length: N }, random);
const [late, startX, startY] = [noise(), noise(), noise()];

export function startFilm({ film, canvas, captions, steps, words }) {
  const g = canvas.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const last = captions.length - 1;
  let W, H, D, Z, scenes = [], small;
  let now = 0, intro = calm ? 1 : 0, px = 0, py = 0, tx = 0, ty = 0, shown = -1;

  const font = (o) => `${o.w || 600} ${o.z || (small ? 12 : 15)}px Pretendard, sans-serif`;
  const width = (t, o = {}) => { g.font = font(o); return g.measureText(t).width; };
  const text = (t, x, y, o = {}) => {
    g.font = font(o);
    g.textAlign = o.a || "left";
    if (o.halo) { g.strokeStyle = "#fff"; g.lineWidth = 5; g.lineJoin = "round"; g.strokeText(t, x, y); }
    g.fillStyle = o.c || INK;
    g.fillText(t, x, y);
  };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const lengths = (pts) => pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  // 꺾은선의 처음부터 k 만큼만 긋는다.
  const line = (pts, c, w, k = 1) => {
    const s = lengths(pts);
    let left = s.reduce((a, b) => a + b, 0) * k;
    g.strokeStyle = c; g.lineWidth = w; g.lineJoin = "round";
    g.beginPath(); g.moveTo(...pts[0]);
    for (let i = 0; i < s.length && left > 0; i++) {
      const f = Math.min(1, left / s[i]);
      g.lineTo(mix(pts[i][0], pts[i + 1][0], f), mix(pts[i][1], pts[i + 1][1], f));
      left -= s[i];
    }
    g.stroke();
  };
  const along = (pts, k) => {
    const s = lengths(pts);
    let left = s.reduce((a, b) => a + b, 0) * k;
    for (let i = 0; i < s.length; i++) {
      if (left <= s[i]) return [mix(pts[i][0], pts[i + 1][0], left / (s[i] || 1)), mix(pts[i][1], pts[i + 1][1], left / (s[i] || 1))];
      left -= s[i];
    }
    return pts[pts.length - 1];
  };

  function layout() {
    D = Math.min(devicePixelRatio || 1, 2);
    const vw = canvas.clientWidth, vh = canvas.clientHeight;
    canvas.width = vw * D; canvas.height = vh * D;
    // 큰 모니터에서는 그림과 글자를 함께 키운다.
    Z = vw > vh ? (vh < 540 ? vh / 540 : Math.max(1, Math.min(vw / 1536, vh / 860))) : 1;
    W = vw / Z; H = vh / Z;
    small = W <= 760;
    // 그림이 들어갈 자리. 넓은 화면은 오른쪽, 좁거나 세로로 긴 화면은 글 아래. Home.css 의 조건과 같다.
    const below = small || W <= H, side = small ? 20 : captions[0].offsetLeft / Z;
    const top = below ? Math.max(...captions.map((e) => e.offsetTop + e.offsetHeight)) + 24 : Math.max(92, H * 0.14, 56 / Z + 28);
    const G = below ? { x: side, y: top, w: W - side * 2, h: Math.max(200, H - top - (small ? 50 : 90)) } : { x: W * 0.4, y: top, w: W * 0.565, h: H - top - H * 0.1 };

    // 네 층으로 쌓은 판. 점의 크기가 물결처럼 바뀐다.
    const cols = small ? 36 : 62, rows = small ? 8 : 14, plane = cols * rows;
    const wave = (s) => {
      const l = Math.floor(s / plane), k = s % plane, x = (k % cols) / cols, y = Math.floor(k / cols) / rows;
      const v = Math.sin(x * 9 + y * 2.2 - now * 1.1 + l * 1.7) * Math.sin(x * 3.1 - y * 3 + now * 0.6 + l * 2.3);
      return v > 0 ? v * v : 0;
    };
    const stack = (names, nodesOf, under, extra) => {
      const label = small ? 17 : 26, step = G.h / 4, ph = step - label - (small ? 5 : 12), skew = G.w * (small ? 0.12 : 0.17), pw = G.w - skew;
      const at = (u, v, l) => {
        const depth = small ? 0 : 1.5 - l;
        return [G.x + u * pw + v * skew + px * depth * 9, G.y + l * step + v * ph + py * depth * 7];
      };
      const nodes = nodesOf();
      return {
        n: plane * 4 + nodes.length,
        at: (s) => {
          if (s >= plane * 4) return at(...nodes[s - plane * 4]);
          const k = s % plane;
          return at(((k % cols) + 0.5) / cols, (Math.floor(k / cols) + 0.5) / rows, Math.floor(s / plane));
        },
        r: (s) => (s < plane * 4 ? (small ? 0.95 : 1.35) + (small ? 1.3 : 2.5) * wave(s) : nodes[s - plane * 4][3] * (small ? 0.62 : 1)),
        c: (s) => (s < plane * 4 ? 0 : nodes[s - plane * 4][4]),
        under: (u) => under(at, u),
        over: () => {
          names.forEach(([name, note], l) => {
            const [x, y] = at(0, 1, l), Y = y + (small ? 13 : 20), z = small ? 12.5 : 16;
            text(name, x + 2, Y, { halo: 1, z });
            if (note && !small) text(note, x + 2 + width(name, { z }) + 12, Y, { w: 400, c: SUB, halo: 1, z: 15 });
          });
          extra?.(at);
        },
      };
    };
    const seven = [0.1, 0.24, 0.38, 0.52, 0.66, 0.8, 0.92], zig = (i) => (i % 2 ? 0.68 : 0.3);
    const pulse = (pts, k) => { if (!calm) dot(...along(pts, k % 1), small ? 2.4 : 4, INK); };

    // 처음과 마지막 장면: 사람, 에이전트 7개, 데이터, 지침과 모델
    const system = (names) => stack(names,
      () => [...seven.map((u, i) => [u, zig(i), 0, 6, 1]), ...seven.map((u, i) => [u, zig(i), 1, 13, 2]), ...seven.map((u, i) => [u, zig(i), 2, 6, 1]), [0.3, 0.5, 3, 8, 1], [0.7, 0.5, 3, 8, 1]],
      (at) => seven.forEach((u, i) => {
        const p = [3, 2, 1, 0].map((l) => at(u, zig(i), l));
        line(p.slice(0, 2), PALE, small ? 1 : 1.5);
        line(p.slice(1), YELLOW, small ? 1.5 : 2.5);
        if (i < 6) line([at(u, zig(i), 2), at(seven[i + 1], zig(i + 1), 2)], MID, 1);
        pulse(p.slice(1), now * 0.16 + i * 0.37);
        pulse(p.slice(1), now * 0.16 + i * 0.37 + 0.5);
      }));

    // 경영 질문 일곱 개가 B/L 하나로 모인다
    const hub = [0.5, 0.5, 2];
    const questions = stack(words.layers,
      () => [
        ...seven.map((u, i) => [u, zig(i), 0, 8, 1]),
        ...STAGES.flatMap((row, j) => row.map((k, i) => [(i + 0.7) / 6.4, (j + 0.5) / 3, 1, k ? 4 + k * 0.9 : 3.5, 3])),
        ...[0.08, 0.22, 0.36, 0.66, 0.8, 0.93].map((u) => [u, 0.5, 2, 6, 1]), [...hub, 21, 2],
        ...[0.12, 0.3, 0.5, 0.68, 0.88].map((u, i) => [u, i % 2 ? 0.7 : 0.35, 3, 6, 3]),
      ],
      (at, u) => {
        line([at(0.08, 0.5, 2), at(0.93, 0.5, 2)], INK, small ? 1 : 1.5);
        line([at(0.5, 0.35, 3), at(...hub)], YELLOW, small ? 2 : 3);
        seven.forEach((x, i) => {
          const p = [at(x, zig(i), 0), at(x, 0.5, 2), at(...hub)];
          line(p, YELLOW, small ? 1.5 : 2.5, clamp(u * 1.5 - i * 0.07));
          if (u > 0.9) pulse(p, now * 0.2 + i * 0.21);
        });
      },
      (at) => {
        const [x, y] = at(...hub);
        text("B/L", x, y + (small ? 3.5 : 5.5), { a: "center", w: 700, z: small ? 9.5 : 15 });
        const z = small ? 12 : Math.max(13, Math.min(15, G.w / 50));
        (small ? [6] : [0, 1, 2, 3, 4, 5, 6]).forEach((i) => {
          const [qx, qy] = at(seven[i], zig(i), 0), edge = small || i === 0;
          text(words.questions[i], edge ? qx + (small ? 8 : 34) : qx, i % 2 ? qy + 27 : qy - (small ? 9 : 15), { a: edge ? "right" : "center", halo: 1, z });
        });
      });

    // 인터뷰한 사람 30명. 한 사람을 점 여러 개로 그린다.
    const size = Math.min(G.w / 6, G.h / 5), ox = G.x + (G.w - size * 6) / 2, oy = G.y + (G.h - size * 5) / 2, k30 = BODY.length;
    const people = {
      n: 30 * k30, r: () => size * GRAIN * 0.36, c: () => 1,
      at: (s) => {
        const i = Math.floor(s / k30), [x, y] = BODY[s % k30];
        return [ox + ((i % 6) + 0.5 + x) * size, oy + (Math.floor(i / 6) + 0.5 + y) * size + (calm ? 0 : Math.sin(now * 1.3 + i * 2.1) * size * 0.012)];
      },
    };

    // 과제 32개, 다섯 갈래
    const owner = GROUPS.flatMap((k, a) => Array.from({ length: k }, (_, j) => [a, j]));
    const gh = G.h / 5, listed = gh > (small ? 58 : 92), ts = Math.min(G.w / 10.2, (gh - (listed ? (small ? 40 : 72) : 30)) / 0.68), z32 = small ? 13 : 17, dy = listed ? 0.5 : 0.62;
    const tasks = {
      n: 32, at: (s) => [G.x + (owner[s][1] + 0.5) * ts, G.y + gh * (owner[s][0] + dy)], r: () => ts * 0.3, c: () => 1,
      over: () => words.groups.forEach((t, a) => {
        const x = G.x + ts * 0.2, y = G.y + gh * (a + dy) - ts * 0.3 - (small ? 8 : 14);
        text(t, x, y, { z: z32 });
        text(words.count(GROUPS[a]), x + width(t, { z: z32 }) + 10, y, { z: z32, w: 400, c: SUB });
        if (!listed) return;
        // 과제 이름은 너비에 들어가는 만큼 적고 나머지는 수로 적는다.
        const o = { z: small ? 12 : 14.5, w: 400, c: SUB };
        const all = words.items[a], line = (n) => all.slice(0, n).join(", ") + (n < all.length ? words.more(all.length - n) : "");
        let n = all.length;
        while (n > 1 && width(line(n), o) > G.w - ts * 0.2) n--;
        text(line(n), x, G.y + gh * (a + dy) + ts * 0.3 + (small ? 16 : 25), o);
      }),
    };

    // 업무 17단계 위의 과제. source 가 참이면 원인인 B/L 작성만 노랗게 둔다.
    const cells = STAGES.flatMap((row, j) => row.flatMap((k, i) => Array.from({ length: k }, (_, q) => [j, i, q, k])));
    const common = small ? 26 : 44, rh = (G.h - common) / 3, cw = G.w / 6, base = (j) => G.y + rh * (j + 1) - (small ? 22 : 36);
    const tr = Math.min(cw * (small ? 0.17 : 0.13), (rh - (small ? 44 : 74)) / 8.6), commonX = G.x + cw * 2.6, commonY = G.y + G.h - (small ? 6 : 12);
    const crowded = (j, i) => (j === 0 && i === 1) || (j === 1 && i === 4), origin = (j, i) => j === 1 && i === 2;
    const stages = (source) => ({
      n: 32, r: () => tr,
      at: (s) => {
        if (s >= cells.length) return [commonX + (s - cells.length) * tr * 2.6, commonY];
        const [j, i, q, k] = cells[s], two = k > 4;
        return [G.x + cw * (i + 0.5) + (two ? ((q % 2) - 0.5) * tr * 2.2 : 0), base(j) - tr * 1.7 - (two ? Math.floor(q / 2) : q) * tr * 2.2];
      },
      c: (s) => {
        if (s >= cells.length) return source ? 0 : 3;
        const [j, i] = cells[s];
        return source ? (origin(j, i) ? 2 : 0) : crowded(j, i) ? 1 : 3;
      },
      under: () => STAGES.forEach((row, j) => {
        line([[G.x + cw * 0.5, base(j)], [G.x + cw * (row.length - 0.5), base(j)]], PALE, 1.5);
        row.forEach((_, i) => dot(G.x + cw * (i + 0.5), base(j), small ? 2.5 : 3.5, MID));
      }),
      over: (u) => {
        words.stages.forEach(([name, row], j) => {
          text(name, G.x, G.y + rh * j + (small ? 10 : 14), { z: small ? 12 : 14, w: 400, c: SUB });
          row.forEach((t, i) => {
            const hot = source ? origin(j, i) : crowded(j, i);
            if (small && !hot && !(source && j === 1 && i === 4)) return;
            text(hot ? `${t} ${STAGES[j][i]}` : t, G.x + cw * (i + 0.5), base(j) + (small ? 16 : 23), { a: "center", z: small ? 12 : hot ? 16 : 13.5, w: hot ? 700 : 400, c: hot ? INK : SUB });
          });
        });
        text(words.common, commonX - tr - (small ? 8 : 14), commonY + (small ? 4 : 5), { a: "right", z: small ? 12 : 14, w: 400, c: SUB });
        if (!source) return;
        const x1 = G.x + cw * 4.5, x2 = G.x + cw * 2.5, y1 = base(1) - tr * 10.1, y2 = base(1) - tr * 7.9, peak = y1 - (small ? 20 : 44), k = calm ? 1 : clamp(u * 1.3);
        const curve = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * c, w = small ? 1.8 : 2.6, tip = small ? 6 : 9;
        line(Array.from({ length: 31 }, (_, i) => [curve(x1, (x1 + x2) / 2, x2, i / 30), curve(y1, peak, y2, i / 30)]), INK, w, k);
        if (k === 1) line([[x2 - tip * 0.3, y2 - tip * 1.5], [x2, y2], [x2 + tip * 1.5, y2 - tip * 0.7]], INK, w);
      },
    });

    // 데이터가 끊긴 아홉 곳
    const links = 16, head = small ? 18 : 30, gap = small ? 12 : 26, r9 = (G.h - head * 2 - gap) / 9;
    const rowY = (i) => G.y + head + (i >= LINKED ? head + gap : 0) + r9 * (i + 0.5), z9 = small ? 12 : 15;
    const x0 = G.x + Math.max(...words.gaps.map(([a]) => width(a, { z: z9, w: 500 }))) + (small ? 14 : 26);
    const x1 = small ? G.x + G.w - Math.max(...words.gaps.map(([, b]) => width(b, { z: z9, w: 500 }))) - 12 : G.x + G.w * 0.52;
    const noteX = x1 + 16 + Math.max(...words.gaps.map(([, b]) => width(b, { z: z9, w: 500 }))) + 26;
    const end = (s) => s % links === 0 || s % links === links - 1;
    const gaps = {
      n: 9 * links, at: (s) => [mix(x0, x1, (s % links) / (links - 1)), rowY(Math.floor(s / links))],
      r: (s) => (end(s) ? (small ? 5 : 8) : small ? 1.8 : 3), c: (s) => (end(s) ? 1 : 0), hide: (s) => s % links > 5 && s % links < 10,
      over: (u) => {
        text(words.linked[0], G.x, G.y + (small ? 8 : 14), { z: small ? 13 : 17 });
        text(words.linked[1], G.x, rowY(LINKED) - r9 / 2 - (small ? 7 : 14), { z: small ? 13 : 17 });
        words.gaps.forEach(([from, to, note], i) => {
          const y = rowY(i), b = y + (small ? 4 : 5);
          text(from, G.x, b, { z: z9, w: 500 });
          text(to, x1 + (small ? 10 : 16), b, { z: z9, w: 500 });
          if (!small) text(note, noteX, b, { z: 15, w: 400, c: SUB });
          if (i < LINKED) {
            const e = ease((calm ? 1 : u * 1.6) - i * 0.14);
            for (let k = 1; k < links - 1; k++) if (k / (links - 1) <= e) dot(mix(x0, x1, k / (links - 1)), y, small ? 2.6 : 4.6, YELLOW);
            if (!calm && e === 1) dot(mix(x0, x1, (now * 0.35 + i * 0.2) % 1), y, small ? 2.6 : 4, INK);
          } else {
            const z = small ? 3.5 : 5;
            g.fillStyle = INK;
            g.fillRect((x0 + x1) / 2 - z, y - z, z * 2, z * 2);
          }
        });
      },
    };

    // 에이전트 일곱 개의 권한
    const kh = small ? 20 : 34, kr = (G.h - kh) / 7, rowA = (i) => G.y + kh + kr * (i + 0.5), z7 = small ? 12 : 17;
    const a0 = G.x + (small ? 7 : 12), nameX = a0 + (small ? 14 : 24);
    const from = nameX + Math.max(...words.agents.flatMap((t) => (small ? t.split("\n") : [t.replace("\n", " ")]).map((l) => width(l, { z: z7 })))) + (small ? 12 : 22);
    const person = G.x + G.w * 0.64, act = G.x + G.w * 0.95;
    const agents = {
      n: 7, at: (s) => [a0, rowA(s)], r: () => (small ? 7 : 12), c: () => 2,
      under: () => LIMITS.forEach((k, i) => line([[from, rowA(i)], [k === 2 ? person : act, rowA(i)]], PALE, small ? 1.5 : 2)),
      over: () => {
        const tag = { z: small ? 12 : 14, w: 400, c: SUB, halo: 1, a: "center" }, up = small ? 7 : 11, d = small ? 2.8 : 4.6;
        text(words.person, person, G.y + (small ? 10 : 16), { a: "center", z: small ? 13 : 16 });
        text(words.act, act, G.y + (small ? 10 : 16), { a: "center", z: small ? 13 : 16 });
        LIMITS.forEach((k, i) => {
          const y = rowA(i), name = small ? words.agents[i].split("\n") : [words.agents[i].replace("\n", " ")];
          name.forEach((l, n) => text(l, nameX, y + (small ? 4 : 6) + (n - (name.length - 1) / 2) * 14, { z: z7 }));
          const f = calm ? 0.8 : (now * 0.22 + i * 0.13) % 1;
          if (k < 2) dot(act, y, small ? 4 : 6, INK);
          if (k === 0) {
            dot(mix(from, act, f), y, d, YELLOW);
            text(words.limits[0], (from + act) / 2, y - up, tag);
            return;
          }
          // 승인 후 실행은 사람 앞에서 멈췄다가 지나가고, 알림은 사람에게서 끝난다.
          const e = k === 1 ? (f < 0.4 ? (f / 0.4) * 0.999 : f < 0.62 ? 1 : 1 + (f - 0.62) / 0.38) : f < 0.5 ? f / 0.5 : 1;
          dot(e <= 1 ? mix(from, person, e) : mix(person, act, e - 1), y, d, YELLOW);
          const on = k === 1 ? f > 0.4 && f < 0.66 : f > 0.5;
          dot(person, y, (small ? 6 : 10) + (on ? (small ? 1.5 : 3) : 0), INK);
          if (k === 1) text(words.limits[1], (person + act) / 2, y - up, tag);
          else text(words.limits[2], person + (small ? 12 : 20), y + (small ? 4 : 6), { ...tag, a: "left" });
        });
      },
    };
    scenes = [system(words.system.map(([t]) => [t])), people, tasks, stages(false), stages(true), questions, gaps, agents, system(words.system)];
  }

  function draw() {
    const max = film.offsetHeight - H * Z, p = clamp((scrollY - film.offsetTop) / max) * (last + HOLD);
    const a = Math.min(last, Math.floor(p)), m = a >= last ? 0 : clamp((p - a - HOLD) / (1 - HOLD)), still = m === 0;
    const F = scenes[a], B = scenes[Math.min(last, a + 1)], enter = clamp((p - a + 0.12) / 0.4);
    g.setTransform(D * Z, 0, 0, D * Z, 0, 0);
    g.clearRect(0, 0, W, H);
    const out = (still ? 1 : clamp(1 - m * 5)) * (intro < 1 ? clamp(intro * 3 - 2) : 1), into = clamp(m * 5 - 4);
    const paint = (fn, alpha, u) => { if (fn && alpha > 0) { g.globalAlpha = alpha; fn(u); g.globalAlpha = 1; } };
    const lots = [[], [], [], []], put = (c, x, y, r) => lots[c].push(x, y, r);
    if (still && intro >= 1) {
      for (let s = 0; s < F.n; s++) if (!F.hide?.(s)) put(F.c(s), ...F.at(s), F.r(s));
    } else {
      for (let i = 0; i < N; i++) {
        const q = (i * 2053) % N, s = q % F.n, [x0, y0] = F.at(s), r0 = F.r(s);
        if (still) {
          const e = ease(intro * 1.6 - late[i] * 0.6);
          put(F.c(s), mix(startX[i] * W, x0, e), mix(startY[i] * H, y0, e), r0 * (0.4 + 0.6 * e));
          continue;
        }
        const t = q % B.n, [x1, y1] = B.at(t), r1 = B.r(t), e = ease(m * 1.45 - late[i] * 0.45);
        if ((e === 0 && F.hide?.(s)) || (e === 1 && B.hide?.(t))) continue;
        // 옮겨 가는 동안에는 작은 점으로 줄인다. 큰 채로 겹치면 검은 덩어리가 된다.
        const sway = Math.sin(e * Math.PI) * (late[i] - 0.5) * W * 0.1, r = mix(r0, r1, e), h = clamp(Math.min(e * 10, (1 - e) * 45));
        put(e > 0.5 ? B.c(t) : F.c(s), mix(x0, x1, e) + sway * 0.4, mix(y0, y1, e) + sway, r * (1 - h) + Math.min(small ? 1.5 : 2.2, r) * h);
      }
    }
    const fill = (c) => {
      const v = lots[c];
      g.fillStyle = COLORS[c];
      g.beginPath();
      for (let j = 0; j < v.length; j += 3) {
        const r = v[j + 2];
        if (r < 1.5 && (D < 2 || !still)) g.rect(v[j] - r, v[j + 1] - r, r * 2, r * 2);
        else { g.moveTo(v[j] + r, v[j + 1]); g.arc(v[j], v[j + 1], r, 0, TAU); }
      }
      g.fill();
    };
    // 바탕의 옅은 점, 선, 나머지 점, 글자 순서로 겹친다.
    fill(0);
    paint(F.under, out, still ? enter : 1);
    if (!still) paint(B.under, into, into * 0.3);
    [3, 1, 2].forEach(fill);
    paint(F.over, out, still ? enter : 1);
    if (!still) paint(B.over, into, 0);
    captions.forEach((e, i) => { e.style.opacity = i === a ? clamp(1 - m * 3.4) : i === a + 1 ? clamp(m * 3.4 - 2.4) : 0; });
    const step = m > 0.5 ? a + 1 : a;
    if (step !== shown) {
      shown = step;
      steps.forEach((b, i) => (i === step ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
    }
  }

  let frame = 0, first = 0;
  const loop = (t) => {
    frame = 0;
    if (!first) first = t;
    now = (t - first) / 1000;
    if (!calm) { intro = Math.min(1, now / 1.9); px += (tx - px) * 0.06; py += (ty - py) * 0.06; }
    if (film.getBoundingClientRect().bottom <= 0) return;
    draw();
    if (!calm && !document.hidden) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
  const resize = () => { if (Math.abs(canvas.clientWidth - W * Z) > 0.5 || Math.abs(canvas.clientHeight - H * Z) > 1) { layout(); wake(); } };
  const point = (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; };
  const off = new AbortController(), on = { passive: true, signal: off.signal };
  addEventListener("scroll", wake, on);
  addEventListener("resize", resize, on);
  document.addEventListener("visibilitychange", wake, on);
  if (!calm && matchMedia("(hover: hover)").matches) addEventListener("pointermove", point, on);
  layout();
  wake();
  // 글꼴이 오면 글자 너비가 달라지므로 다시 잰다.
  document.fonts.ready.then(() => { if (!off.signal.aborted) { layout(); wake(); } });
  return {
    go: (i) => scrollTo({ top: film.offsetTop + ((i + HOLD * 0.5) / (last + HOLD)) * (film.offsetHeight - H * Z), behavior: calm ? "instant" : "smooth" }),
    stop: () => { off.abort(); cancelAnimationFrame(frame); },
  };
}
