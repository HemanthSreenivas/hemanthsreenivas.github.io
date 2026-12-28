const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const hero = document.querySelector(".hero");
const art = hero?.querySelector(".hero-art");
const reveals = document.querySelectorAll("[data-reveal]");
let frame = 0;
let observer;

function paintHero() {
  frame = 0;
  const bounds = hero.getBoundingClientRect();
  const passed = Math.max(0, -bounds.top + hero.offsetTop);
  const progress = Math.min(1, passed / (bounds.height * .82));
  art.style.setProperty("--photo-shift", progress * -50 + "px");
  art.style.setProperty("--photo-scale", 1 + progress * .1);
  art.style.setProperty("--initials-shift", progress * 67 + "px");
  art.style.setProperty("--panel-shift", progress * 30 + "px");
}

function queueHero() {
  if (!frame) frame = window.requestAnimationFrame(paintHero);
}

function configureMotion() {
  observer?.disconnect();
  if (art) {
    window.removeEventListener("scroll", queueHero);
    window.removeEventListener("resize", queueHero);
    window.cancelAnimationFrame(frame);
    frame = 0;
  }
  if (motionPreference.matches) {
    art?.removeAttribute("style");
    reveals.forEach(item => item.classList.remove("in-view"));
    return;
  }
  if (art) {
    window.addEventListener("scroll", queueHero, { passive: true });
    window.addEventListener("resize", queueHero, { passive: true });
    queueHero();
  }
  if (!("IntersectionObserver" in window)) return;
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: .14 });
  reveals.forEach(item => {
    if (item.getBoundingClientRect().top >= window.innerHeight) observer.observe(item);
  });
}

configureMotion();
motionPreference.addEventListener("change", configureMotion);
