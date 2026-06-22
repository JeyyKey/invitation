/* =====================================================================
   DEBUT INVITATION - JAVASCRIPT

   QUICK EDIT GUIDE
   - EVENT_DATE controls the countdown.
   - RSVP_EMAIL controls where the RSVP button sends guests.
   - RSVP_SUBJECT and RSVP_BODY control the pre-filled email text.
   ===================================================================== */

const EVENT_DATE = "2026-12-18T18:00:00";
const RSVP_EMAIL = "name@email.com";
const RSVP_SUBJECT = "RSVP for the Debut Celebration";
const RSVP_BODY = "Hello! I would like to RSVP for the debut celebration.";
const MUSIC_FILE = "Brian Crain - Butterfly Waltz.mp3"; // Replace audio file here
const TRANSITION_DURATION = 1600; // EDIT transition duration here
const OPENING_DURATION = 4300; // EDIT opening animation duration here
const OPENING_MUSIC_START_DELAY = 1650; // EDIT when music starts after opening text appears
const MUSIC_PARTICLE_SPEED = 700; // EDIT music ambience speed here

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const pages = Array.from(document.querySelectorAll(".page"));
const dots = Array.from(document.querySelectorAll(".dot"));
const nextButtons = Array.from(document.querySelectorAll("[data-next]"));
const prevButtons = Array.from(document.querySelectorAll("[data-prev]"));
const petalsContainer = document.getElementById("petalsContainer");
const confettiContainer = document.getElementById("confettiContainer");
const musicParticles = document.getElementById("musicParticles");
const rsvpPopup = document.getElementById("rsvpPopup");
const musicToggle = document.getElementById("musicToggle");
const bgMusic = document.getElementById("bgMusic");
const waltzDancers = document.getElementById("waltzDancers");
const rsvpBtn = document.getElementById("rsvpBtn");
const restartBtn = document.getElementById("restartBtn");
let currentPageNumber = 1;
let transitionTimer;
let initialOpeningTimer;
let initialOpeningPlayed = false;
let musicParticleTimer;
let autoplayTried = false;
let musicStartAllowed = false;

const countdownEls = {
  days: document.getElementById("cdDays"),
  hours: document.getElementById("cdHours"),
  mins: document.getElementById("cdMins"),
  secs: document.getElementById("cdSecs"),
};

if (prefersReducedMotion) {
  document.body.classList.add("no-motion");
}

document.documentElement.style.setProperty("--page-transition-duration", `${TRANSITION_DURATION}ms`);
setDefaultPausedState();

if (bgMusic) {
  bgMusic.src = MUSIC_FILE;
  bgMusic.load();
}

function setDefaultPausedState() {
  document.body.classList.add("paused");
  document.body.classList.remove("playing");
  musicToggle?.classList.add("paused");
  musicToggle?.classList.remove("playing");
  waltzDancers?.classList.add("paused");
  waltzDancers?.classList.remove("playing");
  stopMusicAmbience();
}

function setDefaultPlayingState() {
  document.body.classList.add("playing");
  document.body.classList.remove("paused");
  musicToggle?.classList.add("playing");
  musicToggle?.classList.remove("paused");
  waltzDancers?.classList.add("playing");
  waltzDancers?.classList.remove("paused");
  startMusicAmbience();
}

async function playMusicByDefault() {
  if (!bgMusic || autoplayTried || !musicStartAllowed) return;

  autoplayTried = true;
  setDefaultPlayingState();

  try {
    await bgMusic.play();
    setMusicButtonPlaying(true);
  } catch {
    setDefaultPlayingState();
  }
}

function retryMusicAfterInteraction(event) {
  if (event?.target?.closest?.("#musicToggle")) return;
  if (!bgMusic || !bgMusic.paused || !musicStartAllowed) return;

  bgMusic.play()
    .then(() => setMusicButtonPlaying(true))
    .catch(() => setDefaultPlayingState());
}

function startMusicAfterOpeningText() {
  musicStartAllowed = true;
  playMusicByDefault();
}

function playInitialOpening() {
  if (prefersReducedMotion || initialOpeningPlayed) return;

  initialOpeningPlayed = true;
  window.clearTimeout(initialOpeningTimer);
  document.body.classList.add("invitation-opening", "is-transitioning");

  initialOpeningTimer = window.setTimeout(() => {
    document.body.classList.remove("invitation-opening", "is-transitioning");
  }, OPENING_DURATION);
}

requestAnimationFrame(playInitialOpening);
window.setTimeout(
  startMusicAfterOpeningText,
  prefersReducedMotion ? 0 : OPENING_MUSIC_START_DELAY
);

["click", "touchstart", "keydown"].forEach((eventName) => {
  document.addEventListener(eventName, retryMusicAfterInteraction);
});

function goToPage(pageNumber, options = {}) {
  const nextPageNumber = Number(pageNumber);
  const activePage = document.querySelector(".page--active");

  if (!nextPageNumber || nextPageNumber === currentPageNumber) return;

  window.clearTimeout(transitionTimer);
  const directionClass = nextPageNumber > currentPageNumber ? "transition-forward" : "transition-back";

  document.body.classList.remove("transition-forward", "transition-back");
  document.body.classList.add("is-transitioning", directionClass);

  if (options.opening) {
    document.body.classList.add("invitation-opening");
  }

  activePage?.classList.add("page--leaving");

  pages.forEach((page) => {
    const isActive = page.dataset.page === String(nextPageNumber);
    page.classList.toggle("page--active", isActive);
    page.setAttribute("aria-hidden", String(!isActive));
  });

  dots.forEach((dot) => {
    const isActive = dot.dataset.goto === String(nextPageNumber);
    dot.classList.toggle("dot--active", isActive);
    dot.setAttribute("aria-current", isActive ? "page" : "false");
  });

  currentPageNumber = nextPageNumber;

  const transitionDuration = options.opening ? OPENING_DURATION : TRANSITION_DURATION;

  transitionTimer = window.setTimeout(() => {
    pages.forEach((page) => page.classList.remove("page--leaving"));
    document.body.classList.remove(
      "is-transitioning",
      "invitation-opening",
      "transition-forward",
      "transition-back"
    );
  }, prefersReducedMotion ? 220 : transitionDuration);
}

nextButtons.forEach((button) => {
  button.addEventListener("click", () => goToPage(button.dataset.next));
});

prevButtons.forEach((button) => {
  button.addEventListener("click", () => goToPage(button.dataset.prev));
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => goToPage(dot.dataset.goto));
});

restartBtn?.addEventListener("click", () => goToPage(1));

function padTime(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const targetDate = new Date(EVENT_DATE).getTime();
  const now = Date.now();
  const distance = Math.max(targetDate - now, 0);

  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((distance / (1000 * 60)) % 60);
  const secs = Math.floor((distance / 1000) % 60);

  countdownEls.days.textContent = padTime(days);
  countdownEls.hours.textContent = padTime(hours);
  countdownEls.mins.textContent = padTime(mins);
  countdownEls.secs.textContent = padTime(secs);
}

updateCountdown();
setInterval(updateCountdown, 1000);

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createPetal() {
  if (!petalsContainer || prefersReducedMotion) return;
  if (!document.body.classList.contains("playing") && !document.body.classList.contains("is-transitioning")) return;

  const petal = document.createElement("span");
  const size = randomBetween(8, 18);
  const duration = randomBetween(7, 13);
  const drift = randomBetween(-120, 120);
  const rotateEnd = randomBetween(260, 720);
  const colors = ["#f8d7da", "#d8a7b1", "#fff8f0", "#b7c4a8"];

  petal.className = "petal";
  petal.style.left = `${randomBetween(-5, 100)}vw`;
  petal.style.width = `${size}px`;
  petal.style.height = `${size * 1.25}px`;
  petal.style.opacity = randomBetween(0.45, 0.9);
  petal.style.background = colors[Math.floor(Math.random() * colors.length)];
  petal.style.animationDuration = `${duration}s`;
  petal.style.setProperty("--drift", `${drift}px`);
  petal.style.setProperty("--rotate-end", `${rotateEnd}deg`);

  petalsContainer.appendChild(petal);
  petal.addEventListener("animationend", () => petal.remove());
}

if (!prefersReducedMotion) {
  setInterval(createPetal, 650);
  Array.from({ length: 10 }).forEach((_, index) => {
    setTimeout(createPetal, index * 180);
  });
}

function createMusicSparkle() {
  if (!musicParticles || prefersReducedMotion || !document.body.classList.contains("playing")) return;

  const sparkle = document.createElement("span");
  const size = randomBetween(5, 11);

  sparkle.className = "music-sparkle";
  sparkle.style.left = `${randomBetween(8, 92)}vw`;
  sparkle.style.width = `${size}px`;
  sparkle.style.height = `${size}px`;
  sparkle.style.opacity = randomBetween(0.4, 0.85);
  sparkle.style.animationDuration = `${randomBetween(4.8, 8.5)}s`;
  sparkle.style.setProperty("--drift", `${randomBetween(-90, 90)}px`);

  musicParticles.appendChild(sparkle);
  sparkle.addEventListener("animationend", () => sparkle.remove());
}

function startMusicAmbience() {
  if (prefersReducedMotion || musicParticleTimer) return;

  musicParticleTimer = window.setInterval(createMusicSparkle, MUSIC_PARTICLE_SPEED);
}

function stopMusicAmbience() {
  window.clearInterval(musicParticleTimer);
  musicParticleTimer = undefined;
}

function createConfettiPiece() {
  if (!confettiContainer || prefersReducedMotion) return;

  const piece = document.createElement("span");
  const size = randomBetween(7, 12);
  const duration = randomBetween(2.8, 4.8);
  const drift = randomBetween(-180, 180);
  const rotateEnd = randomBetween(360, 980);
  const colors = ["#d8a7b1", "#f8d7da", "#d4af37", "#b7c4a8", "#ffffff"];

  piece.className = "confetti-piece";
  piece.style.left = `${randomBetween(8, 92)}vw`;
  piece.style.width = `${size}px`;
  piece.style.height = `${randomBetween(8, 18)}px`;
  piece.style.borderRadius = Math.random() > 0.55 ? "50%" : "2px";
  piece.style.background = colors[Math.floor(Math.random() * colors.length)];
  piece.style.animationDuration = `${duration}s`;
  piece.style.setProperty("--drift", `${drift}px`);
  piece.style.setProperty("--rotate-end", `${rotateEnd}deg`);

  confettiContainer.appendChild(piece);
  piece.addEventListener("animationend", () => piece.remove());
}

function launchConfetti(amount = 80) {
  if (prefersReducedMotion) return;

  Array.from({ length: amount }).forEach((_, index) => {
    setTimeout(createConfettiPiece, index * 18);
  });
}

function showRsvpPopup() {
  if (!rsvpPopup) return;

  rsvpPopup.classList.add("is-visible");
  rsvpPopup.setAttribute("aria-hidden", "false");

  window.setTimeout(() => {
    rsvpPopup.classList.remove("is-visible");
    rsvpPopup.setAttribute("aria-hidden", "true");
  }, 2200);
}

function setMusicButtonPlaying(isPlaying) {
  document.body.classList.toggle("playing", isPlaying);
  document.body.classList.toggle("paused", !isPlaying);
  musicToggle?.classList.toggle("playing", isPlaying);
  musicToggle?.classList.toggle("paused", !isPlaying);
  waltzDancers?.classList.toggle("playing", isPlaying);
  waltzDancers?.classList.toggle("paused", !isPlaying);
  musicToggle?.setAttribute(
    "aria-label",
    isPlaying ? "Pause background music" : "Play background music"
  );

  if (musicToggle) {
    musicToggle.title = isPlaying ? "Pause background music" : "Play background music";
  }

  if (isPlaying) {
    startMusicAmbience();
  } else {
    stopMusicAmbience();
  }
}

rsvpBtn?.addEventListener("click", () => {
  const subject = encodeURIComponent(RSVP_SUBJECT);
  const body = encodeURIComponent(RSVP_BODY);

  showRsvpPopup();
  launchConfetti();
  window.location.href = `mailto:${RSVP_EMAIL}?subject=${subject}&body=${body}`;
});

musicToggle?.addEventListener("click", async (event) => {
  event.stopPropagation();

  if (!bgMusic) return;
  if (!musicStartAllowed) return;

  try {
    const isVisuallyPlaying = document.body.classList.contains("playing");

    if (isVisuallyPlaying) {
      bgMusic.pause();
      setMusicButtonPlaying(false);
    } else {
      await bgMusic.play();
      setMusicButtonPlaying(true);
    }
  } catch {
    setMusicButtonPlaying(false);
    musicToggle.setAttribute("aria-label", "Background music unavailable");
    musicToggle.title = "Add a music file in index.html to enable music";
  }
});

bgMusic?.addEventListener("play", () => setMusicButtonPlaying(true));
bgMusic?.addEventListener("pause", () => setMusicButtonPlaying(false));
bgMusic?.addEventListener("ended", () => setMusicButtonPlaying(false));

document.addEventListener("keydown", (event) => {
  const activePage = Number(document.querySelector(".page--active")?.dataset.page || 1);

  if (event.key === "ArrowRight" && activePage < pages.length) {
    goToPage(activePage + 1);
  }

  if (event.key === "ArrowLeft" && activePage > 1) {
    goToPage(activePage - 1);
  }
});
