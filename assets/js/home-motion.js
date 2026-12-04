const film = document.querySelector("[data-film]");
const toggle = document.querySelector("[data-motion]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = film.closest(".hero");
const clipLength = 12;

let motionEnabled = !motionPreference.matches;
let heroVisible = true;

function updateMotion() {
  document.body.classList.toggle("motion-enabled", motionEnabled);
  toggle.textContent = motionEnabled ? "Posa en pausa" : "Activa el moviment";
  if (!motionEnabled || !heroVisible) {
    film.pause();
    return;
  }

  if (!film.hasAttribute("src")) film.src = film.dataset.src;
  film.play().catch(() => {
    // The original photo remains available when autoplay is blocked.
  });
}

film.addEventListener("timeupdate", () => {
  if (film.currentTime >= clipLength) film.currentTime = 0;
});
film.addEventListener("ended", () => {
  film.currentTime = 0;
  updateMotion();
});
toggle.addEventListener("click", () => {
  motionEnabled = !motionEnabled;
  updateMotion();
});
motionPreference.addEventListener("change", () => {
  motionEnabled = !motionPreference.matches;
  updateMotion();
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
    updateMotion();
  });
  observer.observe(hero);
}

toggle.hidden = false;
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
