(() => {
  'use strict';

  const matrixCanvas = document.getElementById('matrix-canvas');
  const portraitCanvas = document.getElementById('portrait-canvas');
  const portraitImage = document.getElementById('portrait-source');
  const portraitPanel = document.getElementById('portrait-panel');
  if (!matrixCanvas || !portraitCanvas || !portraitImage || !portraitPanel) return;

  const matrix = matrixCanvas.getContext('2d', { alpha: true });
  const portrait = portraitCanvas.getContext('2d', { alpha: true });
  if (!matrix || !portrait) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const glyphs = '01010110100111001010';
  const streams = [];
  let width = 0;
  let height = 0;
  let ratio = 1;
  let lastFrame = 0;
  let frameId = 0;
  let introStart = 0;
  let panelWidth = 1;
  let panelHeight = 1;
  let portraitRect = { x: 0, y: 0, width: 1, height: 1 };
  let particles = [];
  let revealCanvas = document.createElement('canvas');
  let revealContext = revealCanvas.getContext('2d', { alpha: true });
  let pointer = { x: 0, y: 0, active: false, strength: 0 };
  let imageReady = false;

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const smooth = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
  const seeded = index => {
    const x = Math.sin(index * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  };

  function resizeMatrix() {
    width = window.innerWidth;
    height = window.innerHeight;
    ratio = Math.min(window.devicePixelRatio || 1, 1.8);
    matrixCanvas.width = Math.round(width * ratio);
    matrixCanvas.height = Math.round(height * ratio);
    matrixCanvas.style.width = `${width}px`;
    matrixCanvas.style.height = `${height}px`;
    matrix.setTransform(ratio, 0, 0, ratio, 0, 0);

    const gap = width < 620 ? 22 : 28;
    streams.length = 0;
    const count = Math.ceil(width / gap) + 1;
    for (let index = 0; index < count; index += 1) {
      const random = seeded(index + 7);
      streams.push({
        x: index * gap + 5,
        y: random * height,
        speed: 24 + random * 54,
        length: 7 + Math.floor(random * 13),
        alpha: .16 + random * .18,
        phase: Math.floor(random * glyphs.length),
        interval: 0
      });
    }
  }

  function drawMatrix(delta, staticFrame = false) {
    matrix.clearRect(0, 0, width, height);
    matrix.textAlign = 'center';
    matrix.textBaseline = 'middle';
    matrix.font = '600 13px ui-monospace, SFMono-Regular, Consolas, monospace';

    for (const stream of streams) {
      if (!staticFrame && !reduceMotion.matches) stream.y += stream.speed * delta;
      if (stream.y - stream.length * 17 > height + 40) stream.y = -stream.length * 17 - seeded(stream.phase + Math.floor(stream.y)) * 150;
      for (let index = 0; index < stream.length; index += 1) {
        const y = stream.y - index * 17;
        if (y < -18 || y > height + 18) continue;
        const fade = 1 - index / (stream.length + 1);
        matrix.globalAlpha = stream.alpha * fade;
        matrix.fillStyle = index === 0 ? '#9dc7f5' : '#587da8';
        matrix.fillText(glyphs[(stream.phase + index) % glyphs.length], stream.x, y);
      }
    }
    matrix.globalAlpha = 1;
  }

  function getPortraitRect() {
    const bounds = portraitCanvas.getBoundingClientRect();
    const naturalWidth = portraitImage.naturalWidth || 400;
    const naturalHeight = portraitImage.naturalHeight || 534;
    const scale = Math.min(bounds.width / naturalWidth, bounds.height / naturalHeight);
    const drawWidth = naturalWidth * scale;
    const drawHeight = naturalHeight * scale;
    return {
      x: (bounds.width - drawWidth) / 2,
      y: bounds.height - drawHeight,
      width: drawWidth,
      height: drawHeight
    };
  }

  function buildParticles() {
    const sourceWidth = portraitImage.naturalWidth;
    const sourceHeight = portraitImage.naturalHeight;
    const sampleScale = Math.min(1, 270 / sourceWidth, 360 / sourceHeight);
    const sampleWidth = Math.max(1, Math.round(sourceWidth * sampleScale));
    const sampleHeight = Math.max(1, Math.round(sourceHeight * sampleScale));
    const sample = document.createElement('canvas');
    sample.width = sampleWidth;
    sample.height = sampleHeight;
    const sampleContext = sample.getContext('2d', { willReadFrequently: true });
    sampleContext.clearRect(0, 0, sampleWidth, sampleHeight);
    sampleContext.drawImage(portraitImage, 0, 0, sampleWidth, sampleHeight);
    const pixels = sampleContext.getImageData(0, 0, sampleWidth, sampleHeight).data;
    const step = sampleWidth > 225 ? 4 : 3;
    const points = [];
    let index = 0;

    for (let y = 1; y < sampleHeight; y += step) {
      for (let x = 1; x < sampleWidth; x += step) {
        const offset = (y * sampleWidth + x) * 4;
        const alpha = pixels[offset + 3] / 255;
        if (alpha < .16) continue;
        const luminance = (pixels[offset] * .2126 + pixels[offset + 1] * .7152 + pixels[offset + 2] * .0722) / 255;
        const detail = .28 + luminance * .72;
        points.push({
          u: x / sampleWidth,
          v: y / sampleHeight,
          alpha: alpha * detail,
          bit: glyphs[Math.floor(seeded(index + 81) * 2)],
          startX: (seeded(index + 17) - .5) * Math.max(360, panelWidth * .9),
          startY: -80 - seeded(index + 57) * (panelHeight + 220),
          phase: seeded(index + 193) * Math.PI * 2,
          size: 4.2 + seeded(index + 331) * 1.2
        });
        index += 1;
      }
    }
    particles = points;
  }

  function resizePortrait() {
    const bounds = portraitCanvas.getBoundingClientRect();
    panelWidth = Math.max(1, bounds.width);
    panelHeight = Math.max(1, bounds.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.8);
    portraitCanvas.width = Math.round(panelWidth * dpr);
    portraitCanvas.height = Math.round(panelHeight * dpr);
    revealCanvas.width = portraitCanvas.width;
    revealCanvas.height = portraitCanvas.height;
    portrait.setTransform(dpr, 0, 0, dpr, 0, 0);
    revealContext.setTransform(dpr, 0, 0, dpr, 0, 0);
    portraitRect = getPortraitRect();
    if (imageReady) buildParticles();
    drawPortrait(1, true);
  }

  function drawPortrait(progress, staticFrame = false) {
    portrait.clearRect(0, 0, panelWidth, panelHeight);
    const rect = portraitRect;
    const settle = smooth((progress - .08) / .92);
    const photoOpacity = smooth((progress - .26) / .62);

    // The portrait fades in beneath the glyph field as the binary particles assemble.
    if (imageReady && photoOpacity > 0) {
      portrait.save();
      portrait.globalAlpha = photoOpacity;
      portrait.filter = 'grayscale(1) contrast(1.15) brightness(1.08)';
      portrait.drawImage(portraitImage, rect.x, rect.y, rect.width, rect.height);
      portrait.filter = 'none';
      portrait.restore();
    }

    if (imageReady && particles.length) {
      const pointLimit = Math.ceil(particles.length * clamp(.2 + progress * 1.15));
      portrait.save();
      portrait.textAlign = 'center';
      portrait.textBaseline = 'middle';
      for (let index = 0; index < pointLimit; index += 1) {
        const point = particles[index];
        const targetX = rect.x + point.u * rect.width;
        const targetY = rect.y + point.v * rect.height;
        const drift = 1 - settle;
        const x = targetX + point.startX * drift + Math.sin(point.phase + progress * 8) * (staticFrame ? 0 : 1.7);
        const y = targetY + point.startY * drift + Math.cos(point.phase + progress * 6) * (staticFrame ? 0 : 1.2);
        const visibility = clamp((progress * 1.6) - seeded(index + 711) * .25);
        portrait.globalAlpha = point.alpha * visibility * (.30 + photoOpacity * .52);
        portrait.fillStyle = index % 11 === 0 ? '#d5ef8a' : '#a9c6e6';
        portrait.font = `600 ${point.size}px ui-monospace, SFMono-Regular, Consolas, monospace`;
        portrait.fillText(point.bit, x, y);
      }
      portrait.restore();

    }

    // A soft circular mask reveals the original colour image only around the pointer.
    if (imageReady && pointer.strength > .01) {
      revealContext.clearRect(0, 0, panelWidth, panelHeight);
      revealContext.drawImage(portraitImage, rect.x, rect.y, rect.width, rect.height);
      const radius = Math.min(132, Math.max(78, panelWidth * .17));
      const gradient = revealContext.createRadialGradient(pointer.x, pointer.y, 1, pointer.x, pointer.y, radius);
      gradient.addColorStop(0, `rgba(255,255,255,${.98 * pointer.strength})`);
      gradient.addColorStop(.62, `rgba(255,255,255,${.84 * pointer.strength})`);
      gradient.addColorStop(1, 'rgba(255,255,255,0)');
      revealContext.globalCompositeOperation = 'destination-in';
      revealContext.fillStyle = gradient;
      revealContext.fillRect(0, 0, panelWidth, panelHeight);
      revealContext.globalCompositeOperation = 'source-over';
      portrait.drawImage(revealCanvas, 0, 0, panelWidth, panelHeight);
      portrait.save();
      portrait.globalAlpha = .46 * pointer.strength;
      portrait.strokeStyle = '#c9ee51';
      portrait.lineWidth = 1;
      portrait.beginPath();
      portrait.arc(pointer.x, pointer.y, radius, 0, Math.PI * 2);
      portrait.stroke();
      portrait.restore();
    }
    portrait.globalAlpha = 1;
  }

  function pointerPosition(event) {
    const bounds = portraitCanvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    pointer.active = true;
    pointer.strength = 1;
  }

  portraitCanvas.addEventListener('pointermove', pointerPosition, { passive: false });
  portraitCanvas.addEventListener('pointerdown', pointerPosition, { passive: false });
  portraitCanvas.addEventListener('pointerleave', () => { pointer.active = false; }, { passive: true });
  portraitCanvas.addEventListener('pointerup', () => { pointer.active = false; }, { passive: true });
  portraitCanvas.addEventListener('pointercancel', () => { pointer.active = false; }, { passive: true });

  function animate(timestamp) {
    const delta = Math.min(.05, (timestamp - (lastFrame || timestamp)) / 1000);
    lastFrame = timestamp;
    if (!introStart) introStart = timestamp;
    drawMatrix(delta);
    const progress = clamp((timestamp - introStart) / 2650);
    if (pointer.active) pointer.strength = Math.min(1, pointer.strength + delta * 5);
    else pointer.strength = Math.max(0, pointer.strength - delta * 2.4);
    drawPortrait(progress);
    frameId = window.requestAnimationFrame(animate);
  }

  function start() {
    window.cancelAnimationFrame(frameId);
    lastFrame = 0;
    if (reduceMotion.matches) {
      drawMatrix(0, true);
      drawPortrait(1, true);
      return;
    }
    frameId = window.requestAnimationFrame(animate);
  }

  function imageLoaded() {
    imageReady = true;
    portraitPanel.classList.add('is-enhanced');
    resizePortrait();
    introStart = 0;
    start();
  }

  if (portraitImage.complete && portraitImage.naturalWidth > 0) imageLoaded();
  else {
    portraitImage.addEventListener('load', imageLoaded, { once: true });
    portraitImage.addEventListener('error', () => {
      portraitPanel.classList.remove('is-enhanced');
    }, { once: true });
  }

  resizeMatrix();
  if (!imageReady) {
    const firstDraw = () => { resizePortrait(); start(); };
    requestAnimationFrame(firstDraw);
  }

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeMatrix();
      resizePortrait();
      start();
    }, 120);
  }, { passive: true });

  if (reduceMotion.addEventListener) {
    reduceMotion.addEventListener('change', () => start());
  }
})();
