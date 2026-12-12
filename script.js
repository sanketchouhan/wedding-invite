document.addEventListener("DOMContentLoaded", () => {
  initCountdown();
  initMusicPlayer();
  initFloatingPetals();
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
  const label = document.getElementById("music-label");
  if (!audio || !toggleBtn || !label) return;

  audio.volume = 0.35;

  audio.play().then(() => {
    toggleBtn.setAttribute("aria-pressed", "true");
    label.textContent = "Pause music";
  }).catch(() => {
    // Browsers may block audible autoplay until the visitor interacts.
  });

  toggleBtn.addEventListener("click", async () => {
    if (audio.paused) {
      try {
        await audio.play();
        toggleBtn.setAttribute("aria-pressed", "true");
        label.textContent = "Pause music";
      } catch {
        label.textContent = "Audio unavailable";
      }
    } else {
      audio.pause();
      toggleBtn.setAttribute("aria-pressed", "false");
      label.textContent = "Play music";
    }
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
