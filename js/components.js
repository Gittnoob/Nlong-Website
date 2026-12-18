import { initLanguage, setMessage } from "./language.js?v=2";

const PRODUCT_HOVER_DELAY_MS = 1500;

const NAV_TEMPLATE = `
  <header class="site-nav" data-nav-root>
    <div class="shell site-nav-bar">
      <a class="site-mark" href="index.html" aria-label="Nlong Foods home">
        <img src="assets/logos/nlong-dragon.png?v=2" alt="Nlong Foods logo">
        <span class="site-mark-copy">
          <strong>Nlong Foods</strong>
        </span>
      </a>
      <div class="language-switch" role="group" aria-label="Language">
        <button type="button" lang="zh-Hans" data-language="zh">中文</button>
        <span aria-hidden="true">/</span>
        <button type="button" lang="en" data-language="en">English</button>
      </div>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav-links" data-nav-toggle>
        <span></span>
        <span></span>
        <span></span>
        <span class="sr-only">Toggle navigation</span>
      </button>
      <nav class="nav-links" id="site-nav-links" aria-label="Primary">
        <a href="about.html">About Us</a>
        <a href="products.html">Products</a>
        <a href="services.html">Services</a>
        <a class="btn btn-primary nav-action" href="contact.html">Contact Us</a>
      </nav>
    </div>
  </header>
`;

const FOOTER_TEMPLATE = `
  <footer class="site-footer">
    <div class="shell">
      <div class="footer-grid">
        <section>
          <h3>Nlong Foods</h3>
          <p>Premium frozen Asian foods for retail, restaurant, and wholesale programs.</p>
        </section>
        <section>
          <h4>Sitemap</h4>
          <p><a href="index.html">Home</a><br><a href="about.html">About Us</a><br><a href="products.html">Products</a><br><a href="services.html">Services</a><br><a href="contact.html">Contact Us</a></p>
        </section>
        <section>
          <h4>US Office</h4>
          <p>Seattle, Washington<br>Sales routing for wholesale and grocery partners<br><a href="mailto:sales@venoafoods.com">sales@venoafoods.com</a></p>
        </section>
        <section>
          <h4>Global HQ</h4>
          <p>Export manufacturing operations across Asia<br>HACCP managed lines and private-label programs<br><a href="privacy.html">Privacy Policy</a></p>
        </section>
      </div>
      <div class="footer-bottom">© 2026 Nlong Foods. Built for wholesale growth in the United States.</div>
    </div>
  </footer>
`;

function mountSharedUi() {
  const navMount = document.querySelector("[data-site-nav]");
  const footerMount = document.querySelector("[data-site-footer]");

  if (navMount) navMount.innerHTML = NAV_TEMPLATE;
  if (footerMount) footerMount.innerHTML = FOOTER_TEMPLATE;
}

function initNav() {
  const nav = document.querySelector("[data-nav-root]");
  const toggle = document.querySelector("[data-nav-toggle]");
  if (!nav || !toggle) return;

  const currentPage = document.body.dataset.page ||
    window.location.pathname.split("/").filter(Boolean).pop()?.replace(/\.html$/, "") || "index";
  nav.querySelectorAll(".nav-links a:not(.nav-action)").forEach((link) => {
    const linkPage = new URL(link.href, window.location.href).pathname.split("/").pop().replace(/\.html$/, "");
    if (linkPage === currentPage) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  const syncSolid = () => {
    nav.classList.toggle("is-solid", window.scrollY > 12);
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  const closeNav = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };
  nav.querySelectorAll(".nav-links a").forEach((link) => link.addEventListener("click", closeNav));
  nav.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      closeNav();
      toggle.focus();
    }
  });
  window.matchMedia("(max-width: 1180px)").addEventListener("change", closeNav);

  syncSolid();
  window.addEventListener("scroll", syncSolid, { passive: true });
}

function initContactForm() {
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const topic = form.querySelector("#inquiryType");
  const status = form.querySelector("[data-form-status]");
  const submit = form.querySelector("button[type=submit]");
  const requested = new URLSearchParams(location.search).get("topic");
  if ([...topic.options].some(option => option.value === requested)) {
    topic.value = requested;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    setMessage(status, "Sending your message…");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });
      if (!response.ok) throw new Error("Submission failed");
      form.reset();
      setMessage(status, "Thanks for contacting Nlong Foods. We’ll reply by email.");
    } catch {
      setMessage(status, "We couldn’t send your message. Please try again or email sales@venoafoods.com.");
    } finally {
      submit.disabled = false;
    }
  });
}

function initProductGalleries() {
  document.querySelectorAll("[data-product-gallery]").forEach((card) => {
    const slides = [...card.querySelectorAll("[data-product-slide]")];
    const counter = card.querySelector("[data-image-count]");
    const picture = card.querySelector(".product-gallery");
    if (slides.length < 2) return;
    let current = 0;
    let request = 0;
    let hoverTimer;

    const cancelHover = () => {
      clearTimeout(hoverTimer);
      hoverTimer = undefined;
    };

    const show = async (index) => {
      current = (index + slides.length) % slides.length;
      const target = current;
      const latestRequest = ++request;
      try {
        await slides[target].decode();
      } catch {
        return;
      }
      if (latestRequest !== request) return;
      slides.forEach((slide, i) => {
        slide.classList.toggle("is-active", i === target);
        slide.style.transform = `translateX(${(i - target) * 100}%)`;
        slide.setAttribute("aria-hidden", String(i !== target));
      });
      counter.textContent = `${current + 1} / ${slides.length}`;
    };

    picture.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse") return;
      cancelHover();
      hoverTimer = setTimeout(() => {
        if (!card.hidden) show(1);
      }, PRODUCT_HOVER_DELAY_MS);
    });
    picture.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse") return;
      cancelHover();
      show(0);
    });
    const manualAdvance = (direction) => {
      cancelHover();
      show(current + direction);
    };
    card.querySelector("[data-image-prev]").addEventListener("click", () => manualAdvance(-1));
    card.querySelector("[data-image-next]").addEventListener("click", () => manualAdvance(1));
    card.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      manualAdvance(event.key === "ArrowRight" ? 1 : -1);
    });
    show(0);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  mountSharedUi();
  initLanguage();
  initNav();
  initContactForm();
  initProductGalleries();
});

