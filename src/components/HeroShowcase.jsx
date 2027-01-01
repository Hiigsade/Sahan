// Import React hooks for managing component state, references, and lifecycle effects.
import { useEffect, useRef, useState } from "react";

// Import the hero slide data used in the interactive showcase.
import { heroSlides } from "../data/sahanData";

// Timing configuration for resuming automatic animation after user interaction.
const RESUME_DELAY_MS = 1800;

// Duration before automatically switching to the next showcase slide.
const AUTO_ADVANCE_MS = 6300;

// Maximum rotation limits for vertical and horizontal 3D movement.
const MAX_TILT_X = 22;
const MAX_HOVER_X = 6;
const MAX_HOVER_Y = 8;

// Generate the image path for a specific animation frame.
const frameUrl = (folder, idx) =>
  `${folder}/frame_${String(idx).padStart(2, "0")}.webp`;

// Interactive 3D hero showcase with draggable frames and automatic animation.
export function HeroShowcase({ lang }) {
  // Track the currently selected hero slide.
  const [activeIdx, setActiveIdx] = useState(0);

  // Track whether the user is currently dragging the showcase.
  const [isDragging, setIsDragging] = useState(false);

  // Track whether the user has interacted with the showcase.
  const [hasInteracted, setHasInteracted] = useState(false);

  // Control the visual transition when switching between slides.
  const [switching, setSwitching] = useState(false);

  // References to canvas, animation stage, card, shadow, and progress indicator.
  const canvasRef = useRef(null);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const shadowRef = useRef(null);
  const progressRef = useRef(null);

  // Cache loaded slide images to avoid repeatedly loading the same frames.
  const cacheRef = useRef(new Map());

  // Keep a reference to the currently active slide for animation callbacks.
  const activeSlideRef = useRef(heroSlides[0]);

  // Store animation and pointer interaction values without triggering React re-renders.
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
    lastDrawnKey: "",
  });

  // Retrieve an existing slide cache or create a new one.
  const getCache = (slide) => {
    let entry = cacheRef.current.get(slide.id);
    if (!entry) {
      entry = {
        images: new Array(slide.frameCount).fill(null),
        loaded: new Array(slide.frameCount).fill(false),
      };
      cacheRef.current.set(slide.id, entry);
    }
    return entry;
  };

  // Draw the requested animation frame onto the canvas.
  const drawFrame = (slide, rawFrame) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const entry = getCache(slide);
    const total = slide.frameCount;

    // Keep frame indexes within the valid range for loop and ping-pong modes.
    const clamped =
      slide.mode === "loop"
        ? ((rawFrame % total) + total) % total
        : Math.max(0, Math.min(total - 1, rawFrame));

    const idx = Math.floor(clamped);
    const nextIdx =
      slide.mode === "loop" ? (idx + 1) % total : Math.min(total - 1, idx + 1);
    const frac = clamped - idx;

    // Find the nearest available loaded frame when the requested frame is missing.
    const findLoaded = (target) => {
      if (entry.loaded[target] && entry.images[target]) return target;
      for (let d = 1; d < total; d++) {
        const prev =
          slide.mode === "loop" ? (target - d + total) % total : target - d;
        if (prev >= 0 && entry.loaded[prev] && entry.images[prev]) return prev;
        const next = slide.mode === "loop" ? (target + d) % total : target + d;
        if (next < total && entry.loaded[next] && entry.images[next])
          return next;
      }
      return -1;
    };

    const drawIdx = findLoaded(idx);
    if (drawIdx === -1) return;

    const imgA = entry.images[drawIdx];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Blend the last and first frames smoothly when looping back to the beginning.
    const isSeam =
      slide.mode === "loop" &&
      drawIdx === total - 1 &&
      entry.loaded[0] &&
      entry.images[0];
    if (isSeam && frac > 0.05) {
      ctx.globalAlpha = 1 - frac;
      ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = frac;
      ctx.drawImage(entry.images[0], 0, 0, canvas.width, canvas.height);
      ctx.globalAlpha = 1;
    } else if (
      // Blend consecutive frames to create a smoother visual transition.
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
      // Draw a single frame when blending is not required.
      ctx.globalAlpha = 1;
      ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
    }

    // Record the last successfully drawn slide and frame.
    stateRef.current.lastDrawnKey = `${slide.id}:${drawIdx}`;
  };

  // Preload active slide frames first, then gently warm up the next slides in background
  useEffect(() => {
    const slide = heroSlides[activeIdx];
    activeSlideRef.current = slide;

    // Reset animation and interaction values when a new slide is selected.
    const s = stateRef.current;
    s.frame = 0;
    s.dir = 1;
    s.velocity = 0;
    s.pauseUntil = 0;
    s.autoElapsed = 0;
    s.targetTiltX = 0;
    s.targetTiltY = 0;
    s.lastDrawnKey = "";

    // Reset the active slide's progress indicator.
    if (progressRef.current) {
      progressRef.current.style.transform = "scaleX(0)";
    }

    // Apply a short transition while changing slides.
    setSwitching(true);
    const fadeTimer = window.setTimeout(() => setSwitching(false), 180);

    let cancelled = false;
    const entry = getCache(slide);

    // Load an individual image frame and store it in the slide cache.
    const loadIndex = (targetSlide, idx) => {
      const targetEntry = getCache(targetSlide);
      if (targetEntry.loaded[idx] || targetEntry.images[idx]) return;
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl(targetSlide.folder, idx);
      targetEntry.images[idx] = img;

      // Mark the frame as loaded and redraw when it belongs to the active slide.
      img.onload = () => {
        targetEntry.loaded[idx] = true;
        if (
          !cancelled &&
          activeSlideRef.current.id === targetSlide.id &&
          !s.lastDrawnKey.startsWith(targetSlide.id)
        ) {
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

    // Cancel pending loading and transition timers when the active slide changes.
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
    // Respect the user's operating system reduced-motion preference.
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let prevTime = performance.now();

    // Update frame position, rotation, scale, and visual effects on each animation frame.
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      const s = stateRef.current;
      const slide = activeSlideRef.current;
      const total = slide.frameCount;

      // Handle movement and automatic animation when the user is not dragging.
      if (!s.isDragging) {
        // Continue movement using the remaining drag momentum.
        if (Math.abs(s.velocity) > 0.08) {
          let nextFrame = s.frame + s.velocity * dt;
          if (slide.mode === "loop") {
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
          // Start automatic movement after the drag momentum has settled.
          s.velocity = 0;
          if (!prefersReduced && now >= s.pauseUntil) {
            if (slide.mode === "loop") {
              s.frame = (s.frame + slide.autoFps * dt) % total;
            } else {
              // Reverse direction at the beginning and end of ping-pong slides.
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

            // Update the progress indicator and switch slides when its duration ends.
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

        // Return the 3D tilt to its neutral position when the pointer leaves.
        if (!s.isHovering) {
          s.targetTiltX = 0;
          s.targetTiltY = 0;
        }
        s.targetScale = s.isHovering ? 1.025 : 1;
      }

      // Smoothly interpolate rotation and scale values for natural 3D movement.
      const lerp = 1 - Math.exp(-10 * dt);
      s.tiltX += (s.targetTiltX - s.tiltX) * lerp;
      s.tiltY += (s.targetTiltY - s.tiltY) * lerp;
      s.scale += (s.targetScale - s.scale) * lerp;

      // Render the current frame on the canvas.
      drawFrame(slide, s.frame);

      // Apply 3D perspective rotation and scaling to the showcase card.
      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1100px) rotateX(${s.tiltX.toFixed(2)}deg) rotateY(${s.tiltY.toFixed(2)}deg) scale(${s.scale.toFixed(3)})`;
      }

      // Adjust the shadow to follow the card's rotation and scale.
      if (shadowRef.current) {
        const sx = (-s.tiltY * 1.4).toFixed(1);
        const ss = (
          1 -
          Math.abs(s.tiltX) * 0.004 +
          (s.scale - 1) * 0.4
        ).toFixed(3);
        shadowRef.current.style.transform = `translateX(${sx}px) scaleX(${ss})`;
      }

      // Schedule the next animation frame.
      rafId = window.requestAnimationFrame(tick);
    };

    // Start the continuous animation loop.
    rafId = window.requestAnimationFrame(tick);

    // Stop the animation loop when the component is unmounted.
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Handle the beginning of pointer interaction with the showcase.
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

    // Capture pointer events so dragging continues smoothly.
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore unsupported capture
    }
  };

  // Handle pointer movement for frame navigation and 3D rotation.
  const handlePointerMove = (e) => {
    const s = stateRef.current;
    const slide = activeSlideRef.current;
    const el = stageRef.current;

    // Calculate frame movement and momentum while dragging.
    if (s.isDragging && (s.pointerId === null || e.pointerId === s.pointerId)) {
      const now = performance.now();
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      const dt = Math.max(0.008, (now - s.lastMoveTime) / 1000);

      // Convert horizontal pointer movement into animation frame changes.
      const deltaFrames = -(dx / slide.dragPixelsPerTurn) * slide.frameCount;
      let nextFrame = s.frame + deltaFrames;
      if (slide.mode === "loop") {
        nextFrame =
          ((nextFrame % slide.frameCount) + slide.frameCount) %
          slide.frameCount;
      } else {
        nextFrame = Math.max(0, Math.min(slide.frameCount - 1, nextFrame));
      }
      s.frame = nextFrame;

      // Calculate and smooth the dragging velocity.
      const instantVel = deltaFrames / dt;
      s.velocity = s.velocity * 0.4 + instantVel * 0.6;

      // Update 3D tilt based on pointer movement within configured limits.
      s.targetTiltX = Math.max(
        -MAX_TILT_X,
        Math.min(MAX_TILT_X, s.targetTiltX - dy * 0.24),
      );
      s.targetTiltY = Math.max(
        -slide.maxYawDrag,
        Math.min(slide.maxYawDrag, s.targetTiltY + dx * 0.14),
      );

      // Save the latest pointer position and movement time.
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      s.lastMoveTime = now;
      return;
    }

    // Apply subtle 3D tilt when hovering with a mouse pointer.
    if (el && e.pointerType === "mouse") {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      s.isHovering = true;
      s.targetTiltX = (0.5 - py) * 2 * MAX_HOVER_X;
      s.targetTiltY = (px - 0.5) * 2 * MAX_HOVER_Y;
    }
  };

  // Finish dragging and allow the automatic animation to resume.
  const endDrag = (e) => {
    const s = stateRef.current;
    if (!s.isDragging) return;
    s.isDragging = false;
    s.pauseUntil = performance.now() + RESUME_DELAY_MS;
    s.targetTiltX = 0;
    s.targetTiltY = 0;
    s.velocity = Math.max(-90, Math.min(90, s.velocity));
    setIsDragging(false);

    // Release pointer capture after the interaction ends.
    if (e && s.pointerId !== null) {
      try {
        e.currentTarget.releasePointerCapture(s.pointerId);
      } catch {
        // Ignore
      }
    }
    s.pointerId = null;
  };

  // Reset hover state and finish dragging when the pointer leaves the showcase.
  const handlePointerLeave = (e) => {
    stateRef.current.isHovering = false;
    if (stateRef.current.isDragging) endDrag(e);
  };

  // Support keyboard controls for navigating frames and adjusting 3D tilt.
  const handleKeyDown = (e) => {
    const s = stateRef.current;
    const slide = activeSlideRef.current;

    // Move backward through the animation frames.
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      s.frame =
        slide.mode === "loop"
          ? (((s.frame - 2) % slide.frameCount) + slide.frameCount) %
            slide.frameCount
          : Math.max(0, s.frame - 2);
      s.pauseUntil = performance.now() + RESUME_DELAY_MS;
      setHasInteracted(true);

      // Move forward through the animation frames.
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      s.frame =
        slide.mode === "loop"
          ? (s.frame + 2) % slide.frameCount
          : Math.min(slide.frameCount - 1, s.frame + 2);
      s.pauseUntil = performance.now() + RESUME_DELAY_MS;
      setHasInteracted(true);

      // Tilt the showcase upward.
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      s.targetTiltX = Math.min(MAX_TILT_X, s.targetTiltX + 5);
      setHasInteracted(true);

      // Tilt the showcase downward.
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      s.targetTiltX = Math.max(-MAX_TILT_X, s.targetTiltX - 5);
      setHasInteracted(true);
    }
  };

  // Navigate to the previous or next showcase slide.
  const goPrev = () =>
    setActiveIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % heroSlides.length);

  // Display the interaction instruction in the selected language.
  const hintText =
    lang === "so"
      ? "Gacanta ama cursor ku wareeji 360°"
      : "Drag to rotate 360°";

  // Get the currently selected slide data.
  const activeSlide = heroSlides[activeIdx];

  // Render the interactive 3D hero showcase and its navigation controls.
  return (
    <div className="hero-3d-stage hero-turntable-stage">
      <div className="hero-turntable-viewport">
        {/* Button for navigating to the previous showcase slide. */}
        <button
          type="button"
          className="hero-turntable-arrow is-prev"
          onClick={goPrev}
          aria-label={lang === "so" ? "Kamaraddii hore" : "Previous gear"}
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

        {/* Interactive canvas stage supporting dragging, hovering, and keyboard controls. */}
        <div
          ref={stageRef}
          className={`hero-visual hero-enter-visual hero-video-card hero-turntable-hitbox ${isDragging ? "is-dragging" : ""} ${switching ? "is-switching" : ""}`}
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
          {/* 3D card containing the rendered animation canvas. */}
          <div ref={cardRef} className="hero-turntable-rig">
            <canvas
              ref={canvasRef}
              width={680}
              height={476}
              className="hero-turntable-canvas"
              aria-hidden="true"
            />
          </div>

          {/* Decorative shadow that responds to the card's 3D movement. */}
          <div
            ref={shadowRef}
            className="hero-turntable-shadow"
            aria-hidden="true"
          />
        </div>

        {/* Button for navigating to the next showcase slide. */}
        <button
          type="button"
          className="hero-turntable-arrow is-next"
          onClick={goNext}
          aria-label={lang === "so" ? "Kamaradda xigta" : "Next gear"}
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

      {/* Tab navigation for selecting individual camera gear showcase slides. */}
      <div
        className="hero-turntable-switcher"
        role="tablist"
        aria-label="Camera gear showcase"
      >
        {heroSlides.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIdx}
            className={`hero-turntable-tab ${idx === activeIdx ? "is-active" : ""}`}
            onClick={() => setActiveIdx(idx)}
          >
            {slide.label[lang]}

            {/* Show the automatic slide progress indicator on the active tab. */}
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

      {/* Display the rotation instruction and adjust its visibility after interaction. */}
      <div
        className={`hero-turntable-hint ${hasInteracted ? "is-subtle" : ""} ${isDragging ? "is-hidden" : ""}`}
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
