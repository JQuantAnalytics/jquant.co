(() => {
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktopQuery = window.matchMedia("(min-width: 860px)");

  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };

  setHeaderState();
  window.addEventListener("scroll", setHeaderState, { passive: true });

  const closeMenu = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    mobileNav.hidden = true;
  };

  const openMenu = () => {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    mobileNav.hidden = false;
  };

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      if (expanded) closeMenu();
      else openMenu();
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    const revealEls = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );

    revealEls.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index % 4, 3) * 70}ms`;
      observer.observe(el);
    });
  } else {
    document.querySelectorAll("[data-reveal]").forEach((el) => {
      el.classList.add("is-visible");
    });
  }

  const portrait = document.querySelector(".hero-portrait");
  const heroVisual = document.querySelector(".hero-visual");
  let frame = 0;
  let parallaxBound = false;

  const onMove = (event) => {
    if (frame || !portrait || !heroVisual) return;
    frame = window.requestAnimationFrame(() => {
      const rect = heroVisual.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform = `scale(1.04) translate(${x * -8}px, ${y * -6}px)`;
      frame = 0;
    });
  };

  const onLeave = () => {
    if (!portrait) return;
    portrait.style.transform = "scale(1.02) translate(0, 0)";
  };

  const bindParallax = () => {
    if (reduceMotion || !portrait || !heroVisual) return;
    if (desktopQuery.matches && !parallaxBound) {
      heroVisual.addEventListener("pointermove", onMove);
      heroVisual.addEventListener("pointerleave", onLeave);
      parallaxBound = true;
    } else if (!desktopQuery.matches && parallaxBound) {
      heroVisual.removeEventListener("pointermove", onMove);
      heroVisual.removeEventListener("pointerleave", onLeave);
      portrait.style.transform = "";
      parallaxBound = false;
    }
  };

  bindParallax();
  if (typeof desktopQuery.addEventListener === "function") {
    desktopQuery.addEventListener("change", bindParallax);
  } else if (typeof desktopQuery.addListener === "function") {
    desktopQuery.addListener(bindParallax);
  }
})();
