(function () {
  var rail = document.getElementById("rail");
  var menu = rail.querySelector(".menu-btn");
  var body = document.getElementById("rail-body");

  menu.addEventListener("click", function () {
    var open = rail.classList.toggle("is-open");
    menu.setAttribute("aria-expanded", open ? "true" : "false");
  });

  body.addEventListener("click", function (event) {
    if (event.target.closest("a") && rail.classList.contains("is-open")) {
      rail.classList.remove("is-open");
      menu.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && rail.classList.contains("is-open")) {
      rail.classList.remove("is-open");
      menu.setAttribute("aria-expanded", "false");
      menu.focus();
    }
  });

  document.querySelectorAll(".role-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      var role = button.closest(".role");
      var open = role.classList.toggle("is-open");
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  var links = Array.prototype.slice.call(document.querySelectorAll(".rail-nav a"));
  var sections = links
    .map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    })
    .filter(Boolean);

  if (sections.length) {
    var setActive = function () {
      var id = sections[0].id;
      sections.forEach(function (section) {
        if (section.getBoundingClientRect().top < 160) id = section.id;
      });
      links.forEach(function (link) {
        link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
      });
    };
    window.addEventListener("scroll", setActive, { passive: true });
    setActive();
  }
})();
