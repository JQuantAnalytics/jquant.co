(() => {
  const THEME_KEY = "jquant-theme";
  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileNav = document.getElementById("mobileNav");
  const themeColorMeta = document.getElementById("themeColorMeta");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const desktopQuery = window.matchMedia("(min-width: 860px)");
  const systemDarkQuery = window.matchMedia("(prefers-color-scheme: dark)");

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

  const getStoredTheme = () => {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === "light" || value === "dark" ? value : null;
    } catch (error) {
      return null;
    }
  };

  const storeTheme = (theme) => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* ignore quota / private mode */
    }
  };

  const systemTheme = () => (systemDarkQuery.matches ? "dark" : "light");

  const syncThemeControls = (theme) => {
    const nextLabel = theme === "dark" ? "Switch to light appearance" : "Switch to dark appearance";
    document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
      button.setAttribute("aria-label", nextLabel);
      button.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#0F141C" : "#E8EEF4");
    }
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme = theme;
    syncThemeControls(theme);
  };

  const initialTheme = getStoredTheme() || systemTheme();
  applyTheme(initialTheme);

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "dark" ? "light" : "dark";
      storeTheme(next);
      applyTheme(next);
    });
  });

  const onSystemThemeChange = () => {
    if (getStoredTheme()) return;
    applyTheme(systemTheme());
  };

  if (typeof systemDarkQuery.addEventListener === "function") {
    systemDarkQuery.addEventListener("change", onSystemThemeChange);
  } else if (typeof systemDarkQuery.addListener === "function") {
    systemDarkQuery.addListener(onSystemThemeChange);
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
