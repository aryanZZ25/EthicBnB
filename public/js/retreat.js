"use strict";

const retreatMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
const retreatPointer = window.matchMedia("(pointer: fine) and (hover: hover)");
if (/Chrom(e|ium)\//.test(navigator.userAgent) && CSS.supports("backdrop-filter", 'url("#liquid-refraction") blur(1px)')) {
  document.documentElement.classList.add("has-refraction");
}

let glintFrame = 0;
document.addEventListener("pointermove", (event) => {
  if (!retreatMotion.matches || !retreatPointer.matches || event.pointerType === "touch") return;
  const surface = event.target.closest("[data-glint]");
  if (!surface) return;
  cancelAnimationFrame(glintFrame);
  glintFrame = requestAnimationFrame(() => {
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty("--glint-x", (event.clientX - bounds.left) / bounds.width * 100 + "%");
    surface.style.setProperty("--glint-y", (event.clientY - bounds.top) / bounds.height * 100 + "%");
  });
}, { passive: true });

if (window.gsap && window.ScrollTrigger) {
  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();
  media.add("(prefers-reduced-motion: no-preference)", () => {
    if (!window.location.hash && scrollY < 32) {
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      intro.from(".retreat-line > *", { yPercent: 105, duration: 1, stagger: .12 });
      intro.from(".retreat-hero .eb-hero-search", { y: 22, duration: .72 }, .45);
    }
  });
  media.add("(min-width: 59rem) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
    if (!Lenis) return;
    const lenis = new Lenis({ smoothWheel: true, lerp: .12, stopInertiaOnNavigate: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  });
}

const photoDialog = document.querySelector("#retreat-photo-dialog");
if (photoDialog?.showModal) {
  const photo = photoDialog.querySelector("img");
  const title = photoDialog.querySelector("figcaption");
  const details = photoDialog.querySelector(".retreat-photo-link");
  for (const link of document.querySelectorAll("[data-retreat-photo]")) {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      photo.src = link.dataset.retreatPhoto;
      photo.alt = link.dataset.retreatTitle;
      title.textContent = link.dataset.retreatTitle;
      details.href = link.href;
      photoDialog.showModal();
      photoDialog.addEventListener("close", () => link.focus({ preventScroll: true }), { once: true });
    });
  }
}
