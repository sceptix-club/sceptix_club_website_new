import gsap from 'gsap';

/**
 * Initialises and runs the Sceptix hero entrance animation.
 * Handles the three-phase sequence: logo spin → zoom-bar takeover → tagline reveal.
 */
export function initHeroAnimation() {
  const wrap = document.getElementById('sceptix-logo-wrap') as HTMLElement | null;
  const logo = document.getElementById('sceptix-logo') as HTMLElement | null;
  const zoomBar = document.getElementById('sceptix-zoom-bar') as HTMLElement | null;
  const wordmark = document.getElementById('sceptix-wordmark') as HTMLElement | null;
  const liberate = document.getElementById('liberate-text') as HTMLElement | null;
  const stage = document.getElementById('sceptix-stage') as HTMLElement | null;
  const scene = document.getElementById('sceptix-scene') as HTMLElement | null;

  if (!wrap || !logo || !zoomBar || !liberate || !stage || !wordmark || !scene) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduceMotion) {
    gsap.set(wrap, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: 1 });
    gsap.set(liberate, { opacity: 1, clipPath: 'inset(0 0% 0 0)' });
    gsap.set([stage, scene, document.body], { backgroundColor: '#ffffff' });
    return;
  }

  // ── Constants ──────────────────────────────────────────────────────────
  const ROTATION = 75;
  const PHASE1_DUR = 1.40;
  const PHASE2_DUR = 0.55;
  const TEXT_DUR = 0.70;
  const PHASE2_START = PHASE1_DUR;
  const TEXT_START = PHASE2_START + PHASE2_DUR;

  // ── Helpers ────────────────────────────────────────────────────────────
  function computeScales() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const diagonal = Math.hypot(vw, vh);
    const layoutBase = wrap!.offsetWidth || 200;

    // Scale the logo until its diagonal bar spans ~85% of viewport diagonal.
    // At scale `mid`, bar length = layoutBase * 0.63 * mid.
    const mid = Math.max(2.5, Math.min(6.5, (diagonal * 0.85) / (layoutBase * 0.63)));

    // White box scale needed to cover all viewport corners from the bar size at mid
    const finalBarScale = Math.max(18, Math.ceil((diagonal / (layoutBase * 0.11 * mid)) * 1.6));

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
    scale: 1,
    opacity: 1,
    transformOrigin: '50% 50%',
  });
  gsap.set(logo, { opacity: 1 });
  positionZoomBar();
  gsap.set([stage, scene], { backgroundColor: '#000000' });
  gsap.set(liberate, {
    xPercent: -50,
    yPercent: -50,
    x: 0,
    y: 0,
    opacity: 0,
    clipPath: 'inset(0 100% 0 0)',
  });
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
        liberate!.classList.add('revealed');
        gsap.set([stage, scene, document.body, document.documentElement], { backgroundColor: '#ffffff' });
        gsap.set(wrap!, { opacity: 0 });
        unlockScroll();
      },
    });

    tl.set(wrap!, { rotation: 0, scale: 1, x: 0, y: 0, opacity: 1 }, 0);
    tl.set(logo!, { opacity: 1 }, 0);
    tl.set(zoomBar!, { opacity: 0, scale: 1 }, 0);
    tl.set([stage, scene], { backgroundColor: '#000000' }, 0);
    tl.set(liberate!, { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, 0);

    // Phase 1: Rotation 0 -> 75deg
    tl.to(wrap!, { rotation: ROTATION, duration: PHASE1_DUR, ease: 'power1.inOut' }, 0);

    // Phase 1: Scale 1 -> MID_SCALE
    tl.to(wrap!, { scale: MID_SCALE, duration: PHASE1_DUR, ease: 'power2.in' }, 0);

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

    // Phase 3: "Liberate the mind" reveals
    tl.to(
      liberate!,
      {
        opacity: 1,
        clipPath: 'inset(0 0% 0 0)',
        duration: TEXT_DUR,
        ease: 'power2.out',
      },
      TEXT_START + 0.06,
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
    liberate!.classList.remove('revealed');
    gsap.set(wordmark!, { opacity: 1, y: 0 });
    gsap.set([stage, scene, document.body], { backgroundColor: '#000000' });
    gsap.set(wrap!, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
    gsap.set(logo!, { opacity: 1 });
    positionZoomBar();
    gsap.set(liberate!, { xPercent: -50, yPercent: -50, x: 0, y: 0, opacity: 0, clipPath: 'inset(0 100% 0 0)' });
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
      gsap.set(wrap!, { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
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
