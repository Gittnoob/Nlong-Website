import chinese from "./zh.js?v=2";

const storageKey = "nlong.language";
let current = "en";
let message = "";

export function setMessage(element, english) {
  message = english;
  element.textContent = current === "zh" ? chinese[english] : english;
}

export function initLanguage() {
  const buttons = document.querySelectorAll("[data-language]");
  const hero = document.querySelector("[data-mobile-hero]");
  const status = document.querySelector("[data-form-status]");
  const render = [];

  // Bind only site copy. Never replace form values, gallery counters or DOM elements.
  function bind(original, write) {
    const key = original.trim().replace(/\s+/g, " ");
    if (!Object.hasOwn(chinese, key)) return;
    const translated = original.replace(original.trim(), chinese[key]);
    render.push(zh => write(zh ? translated : original));
  }

  const walker = document.createTreeWalker(document, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement || node.parentElement.closest("script, style, [data-language]")) continue;
    bind(node.data, value => { node.data = value; });
  }
  for (const attr of ["alt", "aria-label", "placeholder", "title", "content"]) {
    document.querySelectorAll("[" + attr + "]").forEach(element => {
      bind(element.getAttribute(attr), value => element.setAttribute(attr, value));
    });
  }

  function select(language) {
    current = language === "zh" ? "zh" : "en";
    const zh = current === "zh";
    document.documentElement.lang = zh ? "zh-Hans" : "en";
    render.forEach(update => update(zh));
    buttons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.language === current)));
    if (status && message) setMessage(status, message);
    // The English desktop artwork contains embedded lettering.
    if (hero) hero.media = zh ? "all" : "(max-width: 760px)";
    try { localStorage.setItem(storageKey, current); } catch { /* URL links still work. */ }
    document.querySelectorAll('a[href*=".html"]').forEach(link => {
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      url.searchParams.set("lang", current);
      link.href = url.href;
    });
  }

  const url = new URL(location.href);
  let preferred = url.searchParams.get("lang");
  if (!preferred) {
    try { preferred = localStorage.getItem(storageKey); } catch { /* Default to English. */ }
  }
  select(preferred);
  buttons.forEach(button => button.addEventListener("click", () => {
    select(button.dataset.language);
    const page = new URL(location.href);
    page.searchParams.set("lang", current);
    history.replaceState(history.state, "", page);
  }));
}
