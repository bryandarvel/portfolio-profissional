import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate } from "motion";

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressBar = document.querySelector(".scroll-progress span");

  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => gsap.set(progressBar, { scaleX: self.progress }),
  });

  if (!reduceMotion) {
    const intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from(".site-header", { y: -24, autoAlpha: 0, duration: 0.7 })
      .from(".hero-eyebrow", { y: 18, autoAlpha: 0, duration: 0.55 }, "-=0.35")
      .from(".hero-line", { yPercent: 115, duration: 1.05, stagger: 0.09 }, "-=0.28")
      .from(
        [".hero-summary", ".hero-actions", ".availability"],
        { y: 24, autoAlpha: 0, duration: 0.72, stagger: 0.08 },
        "-=0.62",
      )
      .from(".orbital-stage", { x: 35, scale: 0.94, autoAlpha: 0, duration: 1 }, "-=0.86")
      .from(".floating-label", { scale: 0.8, autoAlpha: 0, stagger: 0.12, duration: 0.5 }, "-=0.4");

    gsap.utils.toArray("[data-reveal]").forEach((element) => {
      gsap.from(element, {
        y: 44,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: element,
          start: "top 86%",
          once: true,
        },
      });
    });

    gsap.to(".orbital-stage", {
      yPercent: -7,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: 0.8,
      },
    });

    gsap.from(".project-flow li", {
      x: -18,
      autoAlpha: 0,
      duration: 0.62,
      stagger: 0.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: ".project-flow",
        start: "top 74%",
        once: true,
      },
    });

    gsap.to(".project-backdrop span", {
      xPercent: -8,
      ease: "none",
      scrollTrigger: {
        trigger: ".project-section",
        start: "top bottom",
        end: "bottom top",
        scrub: 1,
      },
    });
  }

  const interactiveElements = document.querySelectorAll(
    ".button, .social-link, .skill-card, .journey-card, .nav-contact",
  );

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    interactiveElements.forEach((element) => {
      element.addEventListener("pointerenter", () => {
        animate(element, { y: -3 }, { duration: 0.18, ease: "easeOut" });
      });
      element.addEventListener("pointerleave", () => {
        animate(element, { y: 0 }, { duration: 0.24, ease: "easeOut" });
      });
      element.addEventListener("pointerdown", () => {
        animate(element, { scale: 0.985 }, { duration: 0.08 });
      });
      element.addEventListener("pointerup", () => {
        animate(element, { scale: 1 }, { duration: 0.16, ease: "easeOut" });
      });
    });
  }

  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
}
