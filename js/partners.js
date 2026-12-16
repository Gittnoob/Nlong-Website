const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const rows = document.querySelectorAll(".partner-row");

function syncPartnerRows() {
  for (const row of rows) {
    const list = row.querySelector("ul");
    const copy = row.querySelector("[aria-hidden]");
    if (motion.matches) {
      copy?.remove();
      row.classList.remove("is-moving");
    } else if (!copy) {
      const repeat = list.cloneNode(true);
      repeat.setAttribute("aria-hidden", "true");
      row.append(repeat);
      row.scrollLeft = 0;
      row.classList.add("is-moving");
    }
  }
}

motion.addEventListener("change", syncPartnerRows);
syncPartnerRows();
