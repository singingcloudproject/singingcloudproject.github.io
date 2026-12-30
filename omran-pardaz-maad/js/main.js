(function () {
  const config = window.SITE_CONFIG || {};
  const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

  function toFaDigits(value) {
    return String(value).replace(/\d/g, function (digit) {
      return FA_DIGITS[digit];
    });
  }

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatPhone(value) {
    const digits = digitsOnly(value);
    return digits ? toFaDigits(digits) : "";
  }

  function toWhatsAppNumber(value) {
    let digits = digitsOnly(value);
    if (digits.startsWith("0")) digits = "98" + digits.slice(1);
    else if (digits && !digits.startsWith("98")) digits = "98" + digits;
    return digits;
  }

  function isBlankPlaceholder(value) {
    const text = String(value || "").trim();
    return !text || /^\[.+\]$/.test(text);
  }

  function bindText() {
    document.querySelectorAll("[data-bind]").forEach(function (node) {
      const key = node.getAttribute("data-bind");
      if (config[key] != null && config[key] !== "") {
        node.textContent = toFaDigits(config[key]);
      }
    });

    document.querySelectorAll("[data-city-contact]").forEach(function (node) {
      const city = config.city || "";
      const province = config.province || "";
      node.textContent = province ? city + " (" + province + ")" : city;
    });

    document.querySelectorAll("[data-optional]").forEach(function (node) {
      node.hidden = isBlankPlaceholder(config[node.getAttribute("data-optional")]);
    });

    document.querySelectorAll("[data-phone-text]").forEach(function (node) {
      node.textContent = formatPhone(config.phone);
    });

    const tel = digitsOnly(config.phone);
    document.querySelectorAll("[data-phone-link]").forEach(function (node) {
      if (tel) node.setAttribute("href", "tel:" + tel);
    });

    document.querySelectorAll("[data-whatsapp-text]").forEach(function (node) {
      node.textContent = formatPhone(config.whatsapp);
    });

    const wa = toWhatsAppNumber(config.whatsapp);
    document.querySelectorAll("[data-whatsapp-link]").forEach(function (node) {
      if (wa) {
        node.setAttribute("href", "https://wa.me/" + wa);
        node.setAttribute("target", "_blank");
      }
    });

    const yearNode = document.querySelector("[data-year]");
    if (yearNode) yearNode.textContent = toFaDigits(new Date().getFullYear());
  }

  function setupNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setOpen(false);
    });
  }

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16 }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  function setupLightbox() {
    const lightbox = document.getElementById("lightbox");
    const image = document.getElementById("lightbox-image");
    const caption = document.getElementById("lightbox-caption");
    const buttons = Array.from(document.querySelectorAll(".gallery-open"));
    if (!lightbox || !image || !buttons.length) return;

    let index = 0;
    let touchX = 0;
    const closeButton = lightbox.querySelector(".lightbox-close");
    const prevButton = lightbox.querySelector("[data-lightbox-prev]");
    const nextButton = lightbox.querySelector("[data-lightbox-next]");

    function show(nextIndex) {
      index = (nextIndex + buttons.length) % buttons.length;
      const button = buttons[index];
      image.src = button.getAttribute("data-full");
      image.alt = button.getAttribute("data-alt") || "";
      caption.textContent = button.getAttribute("data-alt") || "";
    }

    function open(nextIndex) {
      show(nextIndex);
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      closeButton.focus();
    }

    function close() {
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      buttons[index].focus();
    }

    buttons.forEach(function (button, buttonIndex) {
      button.addEventListener("click", function () {
        open(buttonIndex);
      });
    });

    lightbox.querySelectorAll("[data-lightbox-close]").forEach(function (node) {
      node.addEventListener("click", close);
    });
    prevButton.addEventListener("click", function () {
      show(index - 1);
    });
    nextButton.addEventListener("click", function () {
      show(index + 1);
    });

    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") show(index + 1);
      if (event.key === "ArrowRight") show(index - 1);
      if (event.key === "Tab") {
        const focusable = [closeButton, prevButton, nextButton];
        const current = focusable.indexOf(document.activeElement);
        event.preventDefault();
        if (event.shiftKey) {
          focusable[(current - 1 + focusable.length) % focusable.length].focus();
        } else {
          focusable[(current + 1) % focusable.length].focus();
        }
      }
    });

    lightbox.addEventListener(
      "touchstart",
      function (event) {
        touchX = event.changedTouches[0].clientX;
      },
      { passive: true }
    );
    lightbox.addEventListener(
      "touchend",
      function (event) {
        const delta = event.changedTouches[0].clientX - touchX;
        if (Math.abs(delta) < 40) return;
        if (delta > 0) show(index - 1);
        else show(index + 1);
      },
      { passive: true }
    );
  }

  bindText();
  setupNav();
  setupReveal();
  setupLightbox();
})();
