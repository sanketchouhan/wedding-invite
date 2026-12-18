document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initMusicPlayer();
  initFloatingPetals();
  initScrollReveal();
});

/* 1. Live Wedding Countdown */
function initCountdown() {
  const container = document.querySelector("[data-wedding-countdown]");
  if (!container) return;

  const targetIso = container.getAttribute("data-countdown-target");
  const targetTime = new Date(targetIso).getTime();
  if (Number.isNaN(targetTime)) return;

  const valuesWrap = container.querySelector("[data-countdown-values]");
  const finishedMsg = container.querySelector("[data-countdown-finished]");
  const daysEl = container.querySelector('[data-countdown-unit="days"]');
  const hoursEl = container.querySelector('[data-countdown-unit="hours"]');
  const minutesEl = container.querySelector('[data-countdown-unit="minutes"]');
  const secondsEl = container.querySelector('[data-countdown-unit="seconds"]');

  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");

  function update() {
    const diff = targetTime - Date.now();
    if (diff <= 0) {
      if (valuesWrap) valuesWrap.hidden = true;
      if (finishedMsg) finishedMsg.hidden = false;
      return;
    }

    const days = diff / (1000 * 60 * 60 * 24);
    const hours = (diff / (1000 * 60 * 60)) % 24;
    const minutes = (diff / (1000 * 60)) % 60;
    const seconds = (diff / 1000) % 60;

    if (daysEl) daysEl.textContent = pad(days);
    if (hoursEl) hoursEl.textContent = pad(hours);
    if (minutesEl) minutesEl.textContent = pad(minutes);
    if (secondsEl) secondsEl.textContent = pad(seconds);
  }

  update();
  setInterval(update, 1000);
}

/* 2. Background Music Toggle */
function initMusicPlayer() {
  const audio = document.getElementById("bg-music");
  const toggleBtn = document.getElementById("music-toggle");
  const entryGate = document.getElementById("entry-gate");
  if (!audio || !toggleBtn) return;

  audio.volume = 0.35;

  function syncPlaybackState() {
    const isPlaying = !audio.paused;
    toggleBtn.setAttribute("aria-pressed", String(isPlaying));
    toggleBtn.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
  }

  audio.addEventListener("play", syncPlaybackState);
  audio.addEventListener("pause", syncPlaybackState);

  function tryAutoplay() {
    audio.play().catch(() => {
      // Audible autoplay can be blocked until a visitor interacts with the page.
    });
  }

  function startAfterInteraction(event) {
    if (
      (entryGate && entryGate.contains(event.target)) ||
      toggleBtn.contains(event.target) ||
      !audio.paused
    ) return;
    tryAutoplay();
  }

  const interactionEvents = "PointerEvent" in window
    ? ["pointerdown"]
    : ["touchstart", "click"];

  interactionEvents.forEach((eventName) => {
    document.addEventListener(eventName, startAfterInteraction);
  });
  document.addEventListener("keydown", startAfterInteraction);

  audio.addEventListener("playing", () => {
    interactionEvents.forEach((eventName) => {
      document.removeEventListener(eventName, startAfterInteraction);
    });
    document.removeEventListener("keydown", startAfterInteraction);
  });

  tryAutoplay();

  const entryButton = document.getElementById("entry-gate-open");
  if (entryGate && entryButton) {
    entryButton.addEventListener("click", () => {
      if (entryGate.classList.contains("is-opening")) return;

      if (audio.paused) {
        audio.play().catch(() => {
          toggleBtn.setAttribute("aria-label", "Audio unavailable");
        });
      }

      entryGate.classList.add("is-opening");
      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.setTimeout(() => {
        entryGate.remove();
        document.body.classList.remove("has-entry-gate");
        document.getElementById("main").focus();
      }, prefersReducedMotion ? 100 : 1700);
    });
  }

  toggleBtn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
      } catch {
        toggleBtn.setAttribute("aria-label", "Audio unavailable");
        return;
      }
    } else {
      audio.pause();
    }
    syncPlaybackState();
  });
}

/* 3. Ambient Floating Petals */
function initFloatingPetals() {
  const layer = document.getElementById("petals-layer");
  if (!layer) return;

  const petalCount = 18;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("span");
    petal.className = "petal";

    const size = 10 + Math.random() * 10;
    petal.style.width = `${size}px`;
    petal.style.height = `${size * 0.75}px`;
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.setProperty("--drift", `${(Math.random() - 0.5) * 90}px`);
    petal.style.setProperty("--fall-duration", `${6 + Math.random() * 5}s`);
    petal.style.setProperty("--fall-delay", `${Math.random() * 6}s`);

    layer.appendChild(petal);
  }
}

/* 4. Scroll Reveal Animations */
function initScrollReveal() {
  const revealSelectors = [
    ".floral-hero-copy > *",
    ".floral-hero-portrait",
    ".hero-scroll-down",
    ".inv-card__inner > *",
    ".celebrations-shell > .floral-section-label",
    ".celebrations-shell > #celebrations-title",
    ".celebrations-introduction",
    ".floral-event-nav",
    ".ec-layout > .ec-title-section",
    ".ec-layout > .ec-image-panel",
    ".ec-layout > .ec-details-section",
    ".story-intro > *",
    ".story-portrait",
    ".story-milestone > .story-image-frame",
    ".story-milestone > .story-milestone-copy",
    ".story-closing",
    ".note-shell__header > *",
    ".note-shell__quote",
    ".note-shell__family-line",
    ".floral-footer-ornament",
    ".floral-footer-credit",
  ];

  const elements = document.querySelectorAll(revealSelectors.join(","));
  const heroElements = document.querySelectorAll(
    ".floral-hero-copy > *, .floral-hero-portrait, .hero-scroll-down",
  );
  const heroElementSet = new Set(heroElements);
  const siblingOrder = new Map();

  elements.forEach((element) => {
    const parent = element.parentElement;
    const order = siblingOrder.get(parent) || 0;
    siblingOrder.set(parent, order + 1);
    element.classList.add("scroll-reveal");
    element.style.setProperty("--reveal-delay", `${Math.min(order * 90, 360)}ms`);
  });

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      heroElements.forEach((element) => element.classList.add("is-visible"));
    });
  });

  if (!("IntersectionObserver" in window)) {
    elements.forEach((element) => {
      if (!heroElementSet.has(element)) element.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -5% 0px" },
  );

  elements.forEach((element) => {
    if (!heroElementSet.has(element)) observer.observe(element);
  });
}
