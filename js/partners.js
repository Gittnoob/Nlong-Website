const track = document.querySelector("#partner-track");
const controls = document.querySelector(".partner-controls");
const range = controls.querySelector("span");
const count = track.children.length;

function updateRange() {
  const width = track.firstElementChild.getBoundingClientRect().width;
  if (!width) return;
  const first = 2 * Math.round(track.scrollLeft / width);
  const last = Math.min(count, first + 2 * Math.round(track.clientWidth / width));
  const label = `${first + 1}–${last} of ${count}`;
  if (range.textContent !== label) range.textContent = label;
  controls.hidden = track.scrollWidth <= track.clientWidth;
}

function move(direction) {
  const end = track.scrollWidth - track.clientWidth;
  let left = track.scrollLeft + direction * track.clientWidth;
  if (direction > 0 && track.scrollLeft >= end - 1) left = 0;
  if (direction < 0 && track.scrollLeft <= 1) left = end;
  track.scrollTo({
    left,
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
  });
}

controls.querySelectorAll("button").forEach((button, index) => {
  button.addEventListener("click", () => move(index ? 1 : -1));
});
track.addEventListener("scroll", updateRange);
new ResizeObserver(updateRange).observe(track);
updateRange();
