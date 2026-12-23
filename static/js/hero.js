/* Hero cell animation for the welcome page (same as the one in app.js). */
function initGlossy3DCellularCanvas() {
  const canvas = document.getElementById('cellular-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const hero = document.getElementById('page-home');
  let width = 0;
  let height = 0;
  let time = 0;
  let animationFrameId = null;
  let isRunning = false;

  // Deliberately designed, percentage-based anchors.  Keeping these immutable
  // prevents a new, random layout or accumulated drift when Home is revisited.
  const cells = [
    { x: 0.50, y: 0.45, r: 130, color1: '#ec4899', color2: '#7c3aed', color3: '#06b6d4', phase: 0.0 },
    { x: 0.32, y: 0.65, r: 90, color1: '#2563eb', color2: '#06b6d4', color3: '#8b5cf6', phase: 1.2 },
    { x: 0.68, y: 0.31, r: 100, color1: '#8b5cf6', color2: '#ec4899', color3: '#2563eb', phase: 2.4 },
    { x: 0.14, y: 0.28, r: 70, color1: '#06b6d4', color2: '#3b82f6', color3: '#10b981', phase: 3.6 },
    { x: 0.86, y: 0.68, r: 75, color1: '#f43f5e', color2: '#7c3aed', color3: '#ddd6fe', phase: 4.8 },
  ];

  function resizeCanvas() {
    const bounds = hero ? hero.getBoundingClientRect() : canvas.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width || window.innerWidth));
    height = Math.max(1, Math.round(bounds.height || window.innerHeight));
    canvas.width = width;
    canvas.height = height;
  }

  function renderAbstractCells(advance = true) {
    if (advance) time += 0.012;
    ctx.clearRect(0, 0, width, height);

    const bgGlow = ctx.createRadialGradient(
      width / 2, height / 2, 80,
      width / 2, height / 2, Math.max(width, height) * 0.65
    );
    bgGlow.addColorStop(0, 'rgba(124, 58, 237, 0.15)');
    bgGlow.addColorStop(0.5, 'rgba(6, 182, 212, 0.08)');
    bgGlow.addColorStop(1, 'rgba(9, 13, 22, 0.95)');
    ctx.fillStyle = bgGlow;
    ctx.fillRect(0, 0, width, height);

    cells.forEach((c) => {
      // Positions are recalculated from immutable anchors on each frame rather
      // than incremented, so they can never wander or wrap off the viewport.
      const x = width * c.x + Math.sin(time + c.phase) * 8;
      const y = height * c.y + Math.cos(time * 0.8 + c.phase) * 6;
      const offsetR = c.r + Math.sin(time * 1.5 + c.phase) * 5;

      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, offsetR, 0, Math.PI * 2);

      const grad = ctx.createRadialGradient(
        x - offsetR * 0.35,
        y - offsetR * 0.35,
        offsetR * 0.1,
        x,
        y,
        offsetR
      );
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      grad.addColorStop(0.3, c.color1);
      grad.addColorStop(0.7, c.color2);
      grad.addColorStop(1, c.color3);

      ctx.fillStyle = grad;
      ctx.shadowColor = c.color1;
      ctx.shadowBlur = 40;
      ctx.fill();

      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.stroke();

      ctx.restore();
    });

    if (isRunning) animationFrameId = requestAnimationFrame(renderAbstractCells);
  }

  function start({ reset = false } = {}) {
    if (isRunning) return;
    if (reset) time = 0;
    resizeCanvas();
    isRunning = true;
    renderAbstractCells(false);
  }

  function stop() {
    isRunning = false;
    if (animationFrameId !== null) cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }

  window.addEventListener('resize', () => {
    if (!isRunning) return;
    resizeCanvas();
    renderAbstractCells(false);
  });

  heroAnimationController = { start, stop };
  start({ reset: true });
}
document.addEventListener('DOMContentLoaded', initGlossy3DCellularCanvas);
