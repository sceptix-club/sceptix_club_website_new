import gsap from 'gsap';

/**
 * Initialises and runs the Sceptix hero entrance animation.
 * Handles the three-phase sequence: logo spin → zoom-bar takeover → logo-turn reveal.
 */
export function initHeroAnimation() {
  const wrap = document.getElementById('sceptix-logo-wrap') as HTMLElement | null;
  const logo = document.getElementById('sceptix-logo') as HTMLElement | null;
  const zoomBar = document.getElementById('sceptix-zoom-bar') as HTMLElement | null;
  const wordmark = document.getElementById('sceptix-wordmark') as HTMLElement | null;
  const liberateSection = document.getElementById('liberate-section') as HTMLElement | null;
  const liberateText = document.getElementById('liberate-text') as HTMLElement | null;
  const liberateLogoInner = (document.getElementById('liberate-logo-inner') || document.getElementById('liberate-logo-wrap')) as HTMLElement | null;
  const stage = document.getElementById('sceptix-stage') as HTMLElement | null;
  const scene = document.getElementById('sceptix-scene') as HTMLElement | null;

  if (!wrap || !logo || !zoomBar || !liberateSection || !liberateText || !liberateLogoInner || !stage || !wordmark || !scene) return;

  // ── Clean 1:1 responsive scaling ──────────────────────────────────────
  const SCALE_FACTOR = 1;
  const INITIAL_SCALE = 1;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    gsap.set(wrap, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: INITIAL_SCALE });
    gsap.set(liberateSection, { opacity: 1 });
    gsap.set(liberateText, { opacity: 1, y: 0 });
    gsap.set(liberateLogoInner, { opacity: 1, rotation: 0 });
    gsap.set([stage, scene, document.body], { backgroundColor: '#ffffff' });
    return;
  }

  // ── Constants ──────────────────────────────────────────────────────────
  const ROTATION = 75;
  const PHASE1_DUR = 1.40;
  const PHASE2_DUR = 0.55;
  const PHASE2_START = PHASE1_DUR;
  const REVEAL_START = PHASE2_START + PHASE2_DUR;

  // ── Helpers ────────────────────────────────────────────────────────────
  function computeScales() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const diagonal = Math.hypot(vw, vh);
    // Visual base layout size (unscaled)
    const layoutBase = (wrap!.offsetWidth || 600) / SCALE_FACTOR;

    // Scale the logo until its diagonal bar spans ~85% of viewport diagonal.
    const mid = Math.max(2.5, Math.min(6.5, (diagonal * 0.85) / (layoutBase * 0.63)));

    // White box scale needed to cover all viewport corners from the bar size at mid
    const finalBarScale = Math.max(25, Math.ceil((diagonal / (layoutBase * 0.11 * mid)) * 1.8));

    return { mid, finalBarScale };
  }

  function positionZoomBar() {
    const wW = wrap!.offsetWidth;
    const wH = wrap!.offsetHeight;
    if (!wW || !wH) return;

    const barCenterPxX = 0.51 * wW;
    const barCenterPxY = 0.50 * wH;
    const barW = wW * 0.63;
    const barH = wH * 0.11;

    gsap.set(zoomBar!, {
      width: barW,
      height: barH,
      left: barCenterPxX,
      top: barCenterPxY,
      xPercent: -50,
      yPercent: -50,
      rotation: -30,
      scale: 1,
      opacity: 0,
      transformOrigin: '50% 50%',
    });
  }

  function computeTargetY() {
    const stageH = stage!.offsetHeight || window.innerHeight;
    const wrapRect = wrap!.getBoundingClientRect();
    const stageRect = stage!.getBoundingClientRect();
    const currentCenterY = wrapRect.top + wrapRect.height / 2 - stageRect.top;
    const targetCenterY = stageH / 2;
    return targetCenterY - currentCenterY;
  }

  // ── Scroll lock ────────────────────────────────────────────────────────
  function lockScroll() {
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
  }
  function unlockScroll() {
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
  }

  // ── State ──────────────────────────────────────────────────────────────
  let MID_SCALE: number;
  let FINAL_BAR_SCALE: number;
  ({ mid: MID_SCALE, finalBarScale: FINAL_BAR_SCALE } = computeScales());

  let timeline: gsap.core.Timeline | null = null;
  let hasTriggered = false;
  let isCompleted = false;
  let isAnimating = false;

  // ── Initial setup ──────────────────────────────────────────────────────
  gsap.set(wrap, {
    xPercent: -50,
    yPercent: -50,
    x: 0,
    y: 0,
    rotation: 0,
    scale: INITIAL_SCALE,
    opacity: 1,
    transformOrigin: '50% 50%',
  });
  gsap.set(logo, { opacity: 1 });
  positionZoomBar();
  gsap.set([stage, scene], { backgroundColor: '#000000' });
  gsap.set(liberateSection, { opacity: 0 });
  gsap.set(liberateText, { opacity: 0, x: -20, clipPath: 'inset(0 100% 0 0)' });
  gsap.set(liberateLogoInner, { opacity: 0, rotation: -75, scale: 0.88 });
  gsap.set(wordmark, { opacity: 1, y: 0 });

  lockScroll();

  // ── Timeline builder ──────────────────────────────────────────────────
  function buildTimeline() {
    const sc = computeScales();
    MID_SCALE = sc.mid;
    FINAL_BAR_SCALE = sc.finalBarScale;
    positionZoomBar();

    const tl = gsap.timeline({
      paused: true,
      onStart: () => {
        isAnimating = true;
      },
      onComplete: () => {
        isAnimating = false;
        isCompleted = true;
        liberateSection!.classList.add('revealed');
        gsap.set([stage, scene, document.body, document.documentElement], { backgroundColor: '#ffffff' });
        gsap.set(wrap!, { opacity: 0 });
        unlockScroll();
      },
    });

    tl.set(wrap!, { rotation: 0, scale: INITIAL_SCALE, x: 0, y: 0, opacity: 1 }, 0);
    tl.set(logo!, { opacity: 1 }, 0);
    tl.set(zoomBar!, { opacity: 0, scale: 1 }, 0);
    tl.set([stage, scene], { backgroundColor: '#000000' }, 0);
    tl.set(liberateSection!, { opacity: 0 }, 0);
    tl.set(liberateText!, { opacity: 0, x: -20, clipPath: 'inset(0 100% 0 0)' }, 0);
    tl.set(liberateLogoInner!, { opacity: 0, rotation: -75, scale: 0.88 }, 0);

    // Phase 1: Rotation 0 -> 75deg
    tl.to(wrap!, { rotation: ROTATION, duration: PHASE1_DUR, ease: 'power1.inOut' }, 0);

    // Phase 1: Scale INITIAL_SCALE -> MID_SCALE / SCALE_FACTOR (staying vector-sharp)
    tl.to(wrap!, { scale: MID_SCALE / SCALE_FACTOR, duration: PHASE1_DUR, ease: 'power2.in' }, 0);

    // Wordmark fades out early as logo expands
    tl.to(
      wordmark!,
      { opacity: 0, y: -20, duration: PHASE1_DUR * 0.5, ease: 'power1.out' },
      PHASE1_DUR * 0.1,
    );

    // Phase 2 handoff: white box appears seamlessly over the now-giant diagonal bar
    tl.set(zoomBar!, { opacity: 1 }, PHASE2_START);

    // Phase 2: white box scales from bar size to full screen coverage
    tl.to(
      zoomBar!,
      { scale: FINAL_BAR_SCALE, duration: PHASE2_DUR, ease: 'power2.in' },
      PHASE2_START,
    );

    // Glide wrapper dynamically toward center as the box expands
    const targetY = computeTargetY();
    tl.to(
      wrap!,
      { y: targetY, duration: PHASE2_DUR, ease: 'power2.in' },
      PHASE2_START,
    );

    // Fade SVG quickly once the white box is covering it
    tl.to(
      logo!,
      { opacity: 0, duration: 0.20, ease: 'power1.in' },
      PHASE2_START + 0.05,
    );

    // Background transitions to solid white
    tl.to(
      [stage, scene, document.body],
      { backgroundColor: '#ffffff', duration: PHASE2_DUR * 0.30, ease: 'none' },
      PHASE2_START + PHASE2_DUR * 0.70,
    );

    // Dump wrapper once screen is solid white
    tl.set(wrap!, { opacity: 0 }, PHASE2_START + PHASE2_DUR);

    // ── Phase 3: Logo turns inside its locked container on the right + becomes solid (#ababab) ──
    tl.set(liberateSection!, { opacity: 1 }, REVEAL_START);

    // Large decorative watermark: turns smoothly from -75° to 0° inside the right container,
    // scaling up to 1 and fading up to full opacity with its solid grey fill #ababab
    tl.fromTo(
      liberateLogoInner!,
      {
        opacity: 0,
        rotation: -75,
        scale: 0.88,
        transformOrigin: '50% 50%',
      },
      {
        opacity: 1,
        rotation: 0,
        scale: 1,
        duration: 1.35,
        ease: 'power3.out',
      },
      REVEAL_START,
    );

    // "Liberate the mind" text: appears from left to right with clip-path wipe and subtle slide
    tl.fromTo(
      liberateText!,
      {
        opacity: 0,
        x: -20,
        clipPath: 'inset(0 100% 0 0)',
      },
      {
        opacity: 1,
        x: 0,
        clipPath: 'inset(0 0% 0 0)',
        duration: 1.05,
        ease: 'power2.out',
      },
      REVEAL_START + 0.15,
    );

    return tl;
  }

  timeline = buildTimeline();

  // ── Event handlers ─────────────────────────────────────────────────────
  function trigger() {
    if (hasTriggered || !timeline) return;
    hasTriggered = true;
    timeline.play(0);
  }

  function resetAndReplay() {
    if (!timeline) return;
    timeline.kill();
    timeline = buildTimeline();
    hasTriggered = false;
    isCompleted = false;
    isAnimating = false;
    liberateSection!.classList.remove('revealed');
    gsap.set(wordmark!, { opacity: 1, y: 0 });
    gsap.set([stage, scene, document.body], { backgroundColor: '#000000' });
    gsap.set(wrap!, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: INITIAL_SCALE, opacity: 1 });
    gsap.set(logo!, { opacity: 1 });
    positionZoomBar();
    gsap.set(liberateSection!, { opacity: 0 });
    gsap.set(liberateText!, { opacity: 0, x: -20, clipPath: 'inset(0 100% 0 0)' });
    gsap.set(liberateLogoInner!, { opacity: 0, rotation: -75, scale: 0.88 });
    lockScroll();
    window.scrollTo({ top: 0, behavior: 'instant' as any });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScrollAttempt as any);
    hasTriggered = true; 
    timeline.play(0);
  }

  function onWheel(e: WheelEvent) {
    if (isCompleted) {
      cleanup();
      unlockScroll();
      return;
    }
    if (hasTriggered && isAnimating) {
      e.preventDefault();
      return;
    }
    const isDown = e.deltaY > 0;
    if (!hasTriggered && (isDown || e.deltaY !== 0)) {
      e.preventDefault();
      trigger();
    }
  }

  function onTouchMove(e: TouchEvent) {
    if (isCompleted) {
      cleanup();
      return;
    }
    if (hasTriggered && isAnimating) {
      e.preventDefault();
      return;
    }
    if (!hasTriggered) {
      e.preventDefault();
      trigger();
    }
  }

  function onKeyDown(e: KeyboardEvent) {
    const scrollKeys = ['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'];
    if (scrollKeys.includes(e.key)) {
      if (isCompleted) {
        cleanup();
        return;
      }
      if (!hasTriggered) {
        e.preventDefault();
        trigger();
      } else if (isAnimating) {
        e.preventDefault();
      }
    }
  }

  function onScrollAttempt() {
    if (!hasTriggered && !isCompleted) trigger();
  }

  function cleanup() {
    window.removeEventListener('wheel', onWheel as any);
    window.removeEventListener('touchmove', onTouchMove as any);
    window.removeEventListener('keydown', onKeyDown as any);
    window.removeEventListener('scroll', onScrollAttempt as any);
  }

  // ── Bind events ────────────────────────────────────────────────────────
  window.addEventListener('resize', () => {
    if (!hasTriggered && timeline) {
      timeline.kill();
      timeline = buildTimeline();
      gsap.set(wrap!, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: INITIAL_SCALE, opacity: 1 });
      gsap.set(logo!, { opacity: 1 });
      positionZoomBar();
    }
  });

  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('scroll', onScrollAttempt as any);

  stage.addEventListener('click', () => {
    if (!isCompleted) {
      if (!hasTriggered) trigger();
      return;
    }
    resetAndReplay();
  });
}
