export function lightTrails(color: string, ms = 650) {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:20;pointer-events:none';
  document.body.appendChild(c);
  const W = (c.width = innerWidth), H = (c.height = innerHeight);
  const g = c.getContext('2d')!;
  const colors = [color, color, color, '#FF2D55', '#00E5FF', '#FFB000'];
  const trails = Array.from({ length: W < 700 ? 35 : 80 }, () => ({
    x: Math.random() * W, y: H * (0.6 + Math.random()),
    len: H * (0.3 + Math.random() * 0.6), w: 2 + Math.random() * 6,
    v: H * (2.8 + Math.random() * 2.8), c: colors[(Math.random() * colors.length) | 0],
  }));
  const t0 = performance.now();
  requestAnimationFrame(function frame(now) {
    const p = (now - t0) / ms;
    if (p >= 1) return c.remove();
    const a = Math.max(0, p < 0.12 ? p / 0.12 : p > 0.65 ? (1 - p) / 0.35 : 1);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);
    g.fillStyle = `rgba(7,7,18,${0.95 * a})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const t of trails) {
      const y = t.y - (t.v * p * ms) / 1000;
      const grad = g.createLinearGradient(0, y, 0, y + t.len);
      grad.addColorStop(0, t.c);
      grad.addColorStop(1, 'transparent');
      g.strokeStyle = grad;
      for (const [width, alpha] of [[t.w * 4, 0.18], [t.w, 1]]) {
        g.lineWidth = width;
        g.globalAlpha = alpha * a;
        g.beginPath();
        g.moveTo(t.x, y);
        g.quadraticCurveTo(t.x + 30, y + t.len / 2, t.x, y + t.len);
        g.stroke();
      }
      g.fillStyle = '#fff';
      g.globalAlpha = a;
      g.beginPath();
      g.arc(t.x, y, t.w * 0.6, 0, Math.PI * 2);
      g.fill();
    }
    requestAnimationFrame(frame);
  });
}
