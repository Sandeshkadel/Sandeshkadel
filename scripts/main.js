(() => {
  'use strict';

  const canvas = document.getElementById('matrix-canvas');
  if (!canvas) return;

  const context = canvas.getContext('2d', { alpha: true });
  if (!context) return;

  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = motionPreference.matches;
  const glyphs = '01010110100111001010';
  const streams = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let previousFrame = 0;
  let animationFrame = 0;

  function createStreams() {
    const gap = width < 620 ? 23 : 30;
    const count = Math.ceil(width / gap);
    streams.length = 0;

    for (let index = 0; index < count; index += 1) {
      const seed = (index * 9301 + 49297) % 233280;
      const random = seed / 233280;
      streams.push({
        x: index * gap + 5,
        y: random * height,
        speed: 20 + random * 48,
        length: 5 + Math.floor(random * 11),
        alpha: 0.08 + random * 0.13,
        phase: Math.floor(random * glyphs.length)
      });
    }
  }

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    createStreams();
    draw(0, true);
  }

  function draw(deltaSeconds, staticFrame = false) {
    context.clearRect(0, 0, width, height);
    context.font = '600 13px ui-monospace, SFMono-Regular, Consolas, monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';

    for (const stream of streams) {
      if (!staticFrame && !reducedMotion) stream.y += stream.speed * deltaSeconds;
      if (stream.y - stream.length * 17 > height + 24) stream.y = -stream.length * 17 - Math.random() * 80;

      for (let index = 0; index < stream.length; index += 1) {
        const y = stream.y - index * 17;
        if (y < -18 || y > height + 18) continue;
        const fade = 1 - index / (stream.length + 1);
        const bit = glyphs[(stream.phase + index) % glyphs.length];
        context.globalAlpha = stream.alpha * fade;
        context.fillStyle = index === 0 ? '#a9d2fa' : '#6388ae';
        context.fillText(bit, stream.x, y);
      }
    }
    context.globalAlpha = 1;
  }

  function animate(timestamp) {
    const delta = Math.min(0.05, (timestamp - (previousFrame || timestamp)) / 1000);
    previousFrame = timestamp;
    draw(delta);
    if (!reducedMotion) animationFrame = window.requestAnimationFrame(animate);
  }

  function start() {
    window.cancelAnimationFrame(animationFrame);
    previousFrame = 0;
    if (reducedMotion) {
      draw(0, true);
      return;
    }
    animationFrame = window.requestAnimationFrame(animate);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resize();
      start();
    }, 100);
  }, { passive: true });

  if (motionPreference.addEventListener) {
    motionPreference.addEventListener('change', event => {
      if (event.matches) {
        window.cancelAnimationFrame(animationFrame);
        draw(0, true);
      } else {
        start();
      }
    });
  }

  resize();
  start();
})();
