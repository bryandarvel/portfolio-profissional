import "./styles.css";

const body = document.body;
const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const navLinks = [...document.querySelectorAll(".nav-list a[href^='#']")];
const sections = [...document.querySelectorAll("main section[id]")];

const setMenuState = (open) => {
  body.classList.toggle("nav-open", open);
  menuToggle?.setAttribute("aria-expanded", String(open));
  menuToggle?.setAttribute("aria-label", open ? "Fechar menu de navegação" : "Abrir menu de navegação");
};

menuToggle?.addEventListener("click", () => {
  setMenuState(!body.classList.contains("nav-open"));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuState(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuState(false);
});

const updateHeader = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const activeSectionObserver = new IntersectionObserver(
  (entries) => {
    const visibleEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!visibleEntry) return;

    navLinks.forEach((link) => {
      const isCurrent = link.getAttribute("href") === `#${visibleEntry.target.id}`;
      if (isCurrent) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  },
  { rootMargin: "-28% 0px -58%", threshold: [0.01, 0.25, 0.6] },
);

sections.forEach((section) => activeSectionObserver.observe(section));

document.querySelector("[data-year]").textContent = new Date().getFullYear();

const loadEnhancements = async () => {
  const [{ initHeroScene, initOrbitalCoreScene }, { initAnimations }] = await Promise.all([
    import("./scene.js"),
    import("./animations.js"),
  ]);

  initHeroScene();
  initOrbitalCoreScene();
  initAnimations();
};

loadEnhancements().catch(() => {
  document.documentElement.classList.add("enhancements-unavailable");
});
