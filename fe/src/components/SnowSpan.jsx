import { useEffect, useRef } from "react";

const HEAD = 110; // khoảng trống phía trên span để nặn người tuyết
const STEP = 2; // độ rộng mỗi cột tuyết (px)
const MAX_PILE = 14; // tuyết đọng dày tối đa
const MAX_R = 22; // bán kính tối đa của cục tuyết

export default function SnowSpan({ children, intensity = 1 }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = 0;
    let pile = new Float32Array(0);
    let flakes = [];
    let balls = [];
    let held = null;
    let raf;
    let last = performance.now();

    const resize = () => {
      width = wrap.offsetWidth;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = width * dpr;
      canvas.height = HEAD * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${HEAD}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const next = new Float32Array(Math.ceil(width / STEP));
      next.forEach((_, i) => (next[i] = pile[i] ?? (reduced ? 8 : 0)));
      pile = next;
    };

    const bin = (x) =>
      Math.max(0, Math.min(pile.length - 1, Math.floor(x / STEP)));

    const addSnow = (x, amount) => {
      for (let d = -3; d <= 3; d++) {
        const i = bin(x) + d;
        if (i < 0 || i >= pile.length) continue;
        pile[i] = Math.min(MAX_PILE, pile[i] + amount * (1 - Math.abs(d) / 4));
      }
    };

    // Cục tuyết đang cầm sẽ "ăn" tuyết dưới nó và to dần
    const scoop = (ball) => {
      if (ball.y + ball.r < HEAD - 16) return;
      for (let i = bin(ball.x - ball.r); i <= bin(ball.x + ball.r); i++) {
        if (ball.r >= MAX_R) break;
        const taken = Math.min(pile[i], 2.5);
        pile[i] -= taken;
        ball.r = Math.min(MAX_R, Math.sqrt(ball.r ** 2 + taken * STEP * 0.7));
      }
    };

    const update = (dt) => {
      if (!reduced && Math.random() < (width / 3000) * intensity * dt * 60) {
        flakes.push({
          x: Math.random() * width,
          y: 0,
          r: 0.6 + Math.random() * 1.4,
          v: 20 + Math.random() * 25,
          p: Math.random() * 6,
        });
      }

      flakes = flakes.filter((f) => {
        f.y += f.v * dt;
        f.p += dt * 2;
        f.x += Math.sin(f.p) * 0.3;
        if (f.y >= HEAD - pile[bin(f.x)]) {
          addSnow(f.x, f.r * 0.6);
          return false;
        }
        return true;
      });

      // Xử lý cục ở dưới trước để cục phía trên xếp chồng lên
      [...balls]
        .sort((a, b) => b.y - a.y)
        .forEach((b) => {
          b.on = null;
          if (b === held) return;
          let floor = HEAD - b.r;
          balls.forEach((o) => {
            if (o === b || o === held || o.y <= b.y) return;
            if (Math.abs(o.x - b.x) < o.r * 0.9) {
              const top = o.y - (o.r + b.r) * 0.82;
              if (top < floor) {
                floor = top;
                b.on = o;
              }
            }
          });
          b.vy += 500 * dt;
          b.y += b.vy * dt;
          if (b.y >= floor) {
            b.y = floor;
            b.vy = 0;
            if (b.on) b.x += (b.on.x - b.x) * 0.2; // hút vào giữa
          } else {
            b.on = null;
          }
        });
    };

    const circle = (x, y, r, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    };

    const line = (x1, y1, x2, y2, color, w) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    };

    const drawDetails = (head) => {
      const { x, y, r, on: body } = head;
      circle(x - r * 0.35, y - r * 0.2, r * 0.11, "#1f2937");
      circle(x + r * 0.35, y - r * 0.2, r * 0.11, "#1f2937");
      line(x, y + r * 0.1, x + r * 0.75, y + r * 0.22, "#f97316", r * 0.2); // mũi
      line(
        x - r * 0.6,
        y + r * 0.85,
        x + r * 0.6,
        y + r * 0.85,
        "#dc2626",
        r * 0.28,
      ); // khăn
      circle(body.x, body.y - body.r * 0.25, body.r * 0.09, "#1f2937");
      circle(body.x, body.y + body.r * 0.2, body.r * 0.09, "#1f2937");
      line(
        body.x - body.r * 0.9,
        body.y,
        body.x - body.r * 1.7,
        body.y - body.r * 0.6,
        "#78350f",
        2,
      );
      line(
        body.x + body.r * 0.9,
        body.y,
        body.x + body.r * 1.7,
        body.y - body.r * 0.6,
        "#78350f",
        2,
      );
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, HEAD + 6);
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#b6c9e0";
      ctx.lineWidth = 1;

      // Lớp tuyết phủ trên span
      ctx.beginPath();
      ctx.moveTo(0, HEAD + 3);
      pile.forEach((h, i) => {
        const edge = Math.min(1, i / 4, (pile.length - 1 - i) / 4);
        ctx.lineTo(i * STEP, HEAD - h * edge);
      });
      ctx.lineTo(width, HEAD + 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      flakes.forEach((f) => {
        circle(f.x, f.y, f.r, "#90CDF4");
      });

      balls.forEach((b) => {
        circle(b.x, b.y, b.r, "#fff");
        ctx.strokeStyle = "#b6c9e0";
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Đầu = cục nằm trên cục khác và không bị cục nào đè lên
      balls
        .filter((b) => b.on && !balls.some((o) => o.on === b))
        .forEach(drawDetails);
    };

    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      draw();
      raf = requestAnimationFrame(loop);
    };

    const point = (e) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const move = (e) => {
      if (!held) return;
      const p = point(e);
      held.x = Math.max(held.r, Math.min(width - held.r, p.x));
      held.y = Math.max(held.r, Math.min(HEAD - held.r, p.y));
      scoop(held);
    };

    const down = (e) => {
      const p = point(e);
      held =
        [...balls]
          .reverse()
          .find((b) => Math.hypot(b.x - p.x, b.y - p.y) <= b.r + 4) ?? null;
      if (!held && p.y >= HEAD - MAX_PILE - 8 && pile[bin(p.x)] > 1) {
        held = { x: p.x, y: HEAD - 5, r: 5, vy: 0, on: null };
        balls.push(held);
      }
      if (held) {
        canvas.setPointerCapture(e.pointerId);
        move(e);
      }
    };

    const up = () => {
      if (held) held.vy = 0;
      held = null;
    };

    const preventScrollWhileDragging = (e) => {
      if (held) e.preventDefault();
    };

    // Nhấp đúp để phá người tuyết
    const reset = () => (balls = []);

    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const body = { x: width * 0.2, y: HEAD - 16, r: 16, vy: 0, on: null };
    balls = [
      body,
      {
        x: body.x,
        y: body.y - (body.r + 11) * 0.82,
        r: 11,
        vy: 0,
        on: body,
      },
    ];

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("touchmove", preventScrollWhileDragging, {
      passive: false,
    });
    canvas.addEventListener("dblclick", reset);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("touchmove", preventScrollWhileDragging);
      canvas.removeEventListener("dblclick", reset);
    };
  }, [intensity]);

  return (
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        display: "block",
        width: "100%",
        marginTop: HEAD,
      }}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          left: 0,
          top: -HEAD,
          touchAction: "pan-y",
          cursor: "grab",
        }}
      />
    </div>
  );
}

/* Cách dùng:

import SnowSpan from "./SnowSpan";

<SnowSpan intensity={1.2}>
  <span
    style={{
      display: "inline-block",
      width: 420,
      padding: "24px 20px",
      borderRadius: 16,
      background: "#1e293b",
      color: "#f8fafc",
    }}
  >
    Chúc mừng năm mới!
  </span>
</SnowSpan>
*/
