import { useEffect, useRef, useState } from 'react';
import { heroSlides } from '../data/sahanData';

const RESUME_DELAY_MS = 1800;
const AUTO_ADVANCE_MS = 6300;
const MAX_TILT_X = 22;
const MAX_HOVER_X = 6;
const MAX_HOVER_Y = 8;

const frameUrl = (folder, idx) => `${folder}/frame_${String(idx).padStart(2, '0')}.webp`;

export function HeroShowcase({ lang }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [switching, setSwitching] = useState(false);

  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const shadowRef = useRef(null);
  const progressRef = useRef(null);
  const cacheRef = useRef(new Map());
  const activeSlideRef = useRef(heroSlides[0]);

  const stateRef = useRef({
    frame: 0,
    dir: 1,
    velocity: 0,
    isDragging: false,
    isHovering: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    pauseUntil: 0,
    autoElapsed: 0,
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    scale: 1,
    targetScale: 1,
    lastDrawnKey: ''
  });

  const getCache = (slide) => {
    let entry = cacheRef.current.get(slide.id);
    if (!entry) {
      entry = {
        images: new Array(slide.frameCount).fill(null),
        loaded: new Array(slide.frameCount).fill(false)
      };
      cacheRef.current.set(slide.id, entry);
    }
    return entry;
  };

  const drawFrame = (slide, rawFrame) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const entry = getCache(slide);
    const total = slide.frameCount;
    const clamped =
      slide.mode === 'loop'
        ? ((rawFrame % total) + total) % total
        : Math.max(0, Math.min(total - 1, rawFrame));

    const idx = Math.floor(clamped);
    const nextIdx =
      slide.mode === 'loop' ? (idx + 1) % total : Math.min(total - 1, idx + 1);
    const frac = clamped - idx;

    const findLoaded = (target) => {
      if (entry.loaded[target] && entry.images[target]) return target;
      for (let d = 1; d < total; d++) {
        const prev = slide.mode === 'loop' ? (target - d + total) % total : target - d;
        if (prev >= 0 && entry.loaded[prev] && entry.images[prev]) return prev;
        const next = slide.mode === 'loop' ? (target + d) % total : target + d;
        if (next < total && entry.loaded[next] && entry.images[next]) return next;
      }
      return -1;
    };

    const drawIdx = findLoaded(idx);
    if (drawIdx === -1) return;

    const imgA = entry.images[drawIdx];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const isSeam =
      slide.mode === 'loop' && drawIdx === total - 1 && entry.loaded[0] && entry.images[0];
    if (isSeam && frac > 0.05) {
      ctx.globalAlpha = 1 - frac;
      ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = frac;
      ctx.drawImage(entry.images[0], 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    } else if (
      frac > 0.12 &&
      drawIdx === idx &&
      entry.loaded[nextIdx] &&
      entry.images[nextIdx] &&
      nextIdx !== idx
    ) {
      ctx.globalAlpha = 1;
      ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = frac * 0.65;
      ctx.drawImage(entry.images[nextIdx], 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = 1;
      ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
    }

    stateRef.current.lastDrawnKey = `${slide.id}:${drawIdx}`;
  };

  // Preload active slide frames first, then gently warm up the next slides in background
  useEffect(() => {
    const slide = heroSlides[activeIdx];
    activeSlideRef.current = slide;

    // Reset motion state cleanly for the newly selected gear
    const s = stateRef.current;
    s.frame = 0;
    s.dir = 1;
    s.velocity = 0;
    s.pauseUntil = 0;
    s.autoElapsed = 0;
    s.targetTiltX = 0;
    s.targetTiltY = 0;
    s.lastDrawnKey = '';
    if (progressRef.current) {
      progressRef.current.style.transform = 'scaleX(0)';
    }

    setSwitching(true);
    const fadeTimer = window.setTimeout(() => setSwitching(false), 180);

    let cancelled = false;
    const entry = getCache(slide);

    const loadIndex = (targetSlide, idx) => {
      const targetEntry = getCache(targetSlide);
      if (targetEntry.loaded[idx] || targetEntry.images[idx]) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = frameUrl(targetSlide.folder, idx);
      targetEntry.images[idx] = img;
      img.onload = () => {
        targetEntry.loaded[idx] = true;
        if (!cancelled && activeSlideRef.current.id === targetSlide.id && !s.lastDrawnKey.startsWith(targetSlide.id)) {
          drawFrame(targetSlide, s.frame);
        }
      };
    };

    // Draw immediately if frame 0 is already cached
    if (entry.loaded[0] && entry.images[0]) {
      drawFrame(slide, 0);
    } else {
      loadIndex(slide, 0);
    }

    // Coarse stride for fast rough scrubbing right away
    const coarseTimer = window.setTimeout(() => {
      if (cancelled) return;
      for (let i = 4; i < slide.frameCount; i += 4) loadIndex(slide, i);
    }, 30);

    // Fill all remaining frames of active slide
    const fillTimer = window.setTimeout(() => {
      if (cancelled) return;
      for (let i = 0; i < slide.frameCount; i++) loadIndex(slide, i);
    }, 150);

    // Warm frame 0 of the other slides so switching feels instantaneous
    const warmTimer = window.setTimeout(() => {
      if (cancelled) return;
      heroSlides.forEach((other) => {
        if (other.id !== slide.id) loadIndex(other, 0);
      });
    }, 600);

    return () => {
      cancelled = true;
      window.clearTimeout(fadeTimer);
      window.clearTimeout(coarseTimer);
      window.clearTimeout(fillTimer);
      window.clearTimeout(warmTimer);
    };
  }, [activeIdx]);

  // Main animation loop: smooth auto-orbit / pingpong, momentum inertia, and damped 3D tilt
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let prevTime = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const s = stateRef.current;
      const slide = activeSlideRef.current;
      const total = slide.frameCount;

      if (!s.isDragging) {
        if (Math.abs(s.velocity) > 0.08) {
          let nextFrame = s.frame + s.velocity * dt;
          if (slide.mode === 'loop') {
            nextFrame = ((nextFrame % total) + total) % total;
          } else if (nextFrame >= total - 1) {
            nextFrame = total - 1;
            s.velocity = -Math.abs(s.velocity) * 0.45;
            s.dir = -1;
          } else if (nextFrame <= 0) {
            nextFrame = 0;
            s.velocity = Math.abs(s.velocity) * 0.45;
            s.dir = 1;
          }
          s.frame = nextFrame;
          s.velocity *= Math.pow(0.06, dt);
        } else {
          s.velocity = 0;
          if (!prefersReduced && now >= s.pauseUntil) {
            if (slide.mode === 'loop') {
              s.frame = (s.frame + slide.autoFps * dt) % total;
            } else {
              let nextFrame = s.frame + s.dir * slide.autoFps * dt;
              if (nextFrame >= total - 1) {
                nextFrame = total - 1;
                s.dir = -1;
              } else if (nextFrame <= 0) {
                nextFrame = 0;
                s.dir = 1;
              }
              s.frame = nextFrame;
            }

            if (!s.isHovering) {
              s.autoElapsed += dt * 1000;
              if (progressRef.current) {
                const ratio = Math.min(1, s.autoElapsed / AUTO_ADVANCE_MS);
                progressRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
              }
              if (s.autoElapsed >= AUTO_ADVANCE_MS) {
                s.autoElapsed = 0;
                setActiveIdx((prev) => (prev + 1) % heroSlides.length);
              }
            }
          }
        }

        if (!s.isHovering) {
          s.targetTiltX = 0;
          s.targetTiltY = 0;
        }
        s.targetScale = s.isHovering ? 1.025 : 1;
      }

      const lerp = 1 - Math.exp(-10 * dt);
      s.tiltX += (s.targetTiltX - s.tiltX) * lerp;
      s.tiltY += (s.targetTiltY - s.tiltY) * lerp;
      s.scale += (s.targetScale - s.scale) * lerp;

      drawFrame(slide, s.frame);

      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1100px) rotateX(${s.tiltX.toFixed(2)}deg) rotateY(${s.tiltY.toFixed(2)}deg) scale(${s.scale.toFixed(3)})`;
      }
      if (shadowRef.current) {
        const sx = (-s.tiltY * 1.4).toFixed(1);
        const ss = (1 - Math.abs(s.tiltX) * 0.004 + (s.scale - 1) * 0.4).toFixed(3);
        shadowRef.current.style.transform = `translateX(${sx}px) scaleX(${ss})`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    const s = stateRef.current;
    s.isDragging = true;
    s.pointerId = e.pointerId;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMoveTime = performance.now();
    s.velocity = 0;
    s.targetScale = 1.04;
    setIsDragging(true);
    setHasInteracted(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore unsupported capture
    }
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    const slide = activeSlideRef.current;
    const el = stageRef.current;

    if (s.isDragging && (s.pointerId === null || e.pointerId === s.pointerId)) {
      const now = performance.now();
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      const dt = Math.max(0.008, (now - s.lastMoveTime) / 1000);

      const deltaFrames = -(dx / slide.dragPixelsPerTurn) * slide.frameCount;
      let nextFrame = s.frame + deltaFrames;
      if (slide.mode === 'loop') {
        nextFrame = ((nextFrame % slide.frameCount) + slide.frameCount) % slide.frameCount;
      } else {
        nextFrame = Math.max(0, Math.min(slide.frameCount - 1, nextFrame));
      }
      s.frame = nextFrame;

      const instantVel = deltaFrames / dt;
      s.velocity = s.velocity * 0.4 + instantVel * 0.6;

      s.targetTiltX = Math.max(-MAX_TILT_X, Math.min(MAX_TILT_X, s.targetTiltX - dy * 0.24));
      s.targetTiltY = Math.max(
        -slide.maxYawDrag,
        Math.min(slide.maxYawDrag, s.targetTiltY + dx * 0.14)
      );

      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.lastMoveTime = now;
      return;
    }

    if (el && e.pointerType === 'mouse') {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      s.isHovering = true;
      s.targetTiltX = (0.5 - py) * 2 * MAX_HOVER_X;
      s.targetTiltY = (px - 0.5) * 2 * MAX_HOVER_Y;
    }
  };

  const endDrag = (e) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    s.pauseUntil = performance.now() + RESUME_DELAY_MS;
    s.targetTiltX = 0;
    s.targetTiltY = 0;
    s.velocity = Math.max(-90, Math.min(90, s.velocity));
    setIsDragging(false);
    if (e && s.pointerId !== null) {
      try {
        e.currentTarget.releasePointerCapture(s.pointerId);
      } catch {
        // Ignore
      }
    }
    s.pointerId = null;
  };

  const handlePointerLeave = (e) => {
    stateRef.current.isHovering = false;
    if (stateRef.current.isDragging) endDrag(e);
  };

  const handleKeyDown = (e) => {
    const s = stateRef.current;
    const slide = activeSlideRef.current;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      s.frame =
        slide.mode === 'loop'
          ? (((s.frame - 2) % slide.frameCount) + slide.frameCount) % slide.frameCount
          : Math.max(0, s.frame - 2);
      s.pauseUntil = performance.now() + RESUME_DELAY_MS;
      setHasInteracted(true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      s.frame =
        slide.mode === 'loop'
          ? (s.frame + 2) % slide.frameCount
          : Math.min(slide.frameCount - 1, s.frame + 2);
      s.pauseUntil = performance.now() + RESUME_DELAY_MS;
      setHasInteracted(true);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      s.targetTiltX = Math.min(MAX_TILT_X, s.targetTiltX + 5);
      setHasInteracted(true);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      s.targetTiltX = Math.max(-MAX_TILT_X, s.targetTiltX - 5);
      setHasInteracted(true);
    }
  };

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % heroSlides.length);

  const hintText =
    lang === 'so' ? 'Gacanta ama cursor ku wareeji 360°' : 'Drag to rotate 360°';

  const activeSlide = heroSlides[activeIdx];

  return (
    <div className="hero-3d-stage hero-turntable-stage">
      <div className="hero-turntable-viewport">
        <button
          type="button"
          className="hero-turntable-arrow is-prev"
          onClick={goPrev}
          aria-label={lang === 'so' ? 'Kamaraddii hore' : 'Previous gear'}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        <div
          ref={stageRef}
          className={`hero-visual hero-enter-visual hero-video-card hero-turntable-hitbox ${isDragging ? 'is-dragging' : ''} ${switching ? 'is-switching' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label={`${activeSlide.title[lang]} — ${hintText}`}
          aria-valuemin={0}
          aria-valuemax={360}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={handlePointerLeave}
          onKeyDown={handleKeyDown}
          onDragStart={(e) => e.preventDefault()}
        >
          <div ref={cardRef} className="hero-turntable-rig">
            <canvas
              ref={canvasRef}
              width={680}
              height={476}
              className="hero-turntable-canvas"
              aria-hidden="true"
            />
          </div>

          <div ref={shadowRef} className="hero-turntable-shadow" aria-hidden="true" />
        </div>

        <button
          type="button"
          className="hero-turntable-arrow is-next"
          onClick={goNext}
          aria-label={lang === 'so' ? 'Kamaradda xigta' : 'Next gear'}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      <div className="hero-turntable-switcher" role="tablist" aria-label="Camera gear showcase">
        {heroSlides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIdx}
            className={`hero-turntable-tab ${idx === activeIdx ? 'is-active' : ''}`}
            onClick={() => setActiveIdx(idx)}
          >
            {slide.label[lang]}
            {idx === activeIdx && (
              <span
                ref={progressRef}
                className="hero-turntable-tab-progress"
                aria-hidden="true"
              />
            )}
          </button>
        ))}
      </div>

      <div
        className={`hero-turntable-hint ${hasInteracted ? 'is-subtle' : ''} ${isDragging ? 'is-hidden' : ''}`}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-3.3-6.95" />
          <polyline points="21 3 21 9 15 9" />
        </svg>
        <span>{hintText}</span>
      </div>
    </div>
  );
}
