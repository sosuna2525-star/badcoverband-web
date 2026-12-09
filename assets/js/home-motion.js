const film = document.querySelector("[data-film]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = film.closest(".hero");
const motionDurationMs = 5000;

let heroVisible = !("IntersectionObserver" in window);
let motionTimer;
let motionFinished = false;

function updateMotion() {
  const shouldPlay = !motionPreference.matches && heroVisible && !motionFinished;
  document.body.classList.toggle("motion-enabled", shouldPlay);
  if (!shouldPlay) {
    film.pause();
    return;
  }

  if (motionTimer === undefined) {
    motionTimer = window.setTimeout(() => {
      motionFinished = true;
      updateMotion();
    }, motionDurationMs);
  }
  if (!film.hasAttribute("src")) film.src = film.dataset.src;
  film.play().catch(() => {
    // The original photo remains available when autoplay is blocked.
  });
}

motionPreference.addEventListener("change", updateMotion);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    updateMotion();
  });
  observer.observe(hero);
}

updateMotion();


const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");
menuToggle.hidden = false;

function closeMenu() {
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
});
mainNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("click", (event) => {
  if (!menuToggle.contains(event.target) && !mainNav.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    if (menuToggle.getClientRects().length) menuToggle.focus();
  }
});
window.matchMedia("(max-width: 760px)").addEventListener("change", closeMenu);
