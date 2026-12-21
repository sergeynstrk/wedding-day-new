(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ns = "http://www.w3.org/2000/svg";

  // Координаты окон в исходных иллюстрациях. Рамы остаются видны между стёклами.
  const mansions = [
    { selector: ".venue-location-secondary", height: 358,
      windows: [74, 187, 305, 420, 535, 652, 766], top: 186, width: 24, heightPane: 54 },
    { selector: ".venue-location-main", height: 349,
      windows: [68, 122, 175, 229, 305, 529, 608, 662, 720, 775], top: 265, width: 13, heightPane: 37 }
  ];
  function lightHouse({ selector, height, windows, top, width, heightPane }) {
    const image = document.querySelector(selector + " .venue-illustration");
    if (!image) return;
    const drawing = document.createElementNS(ns, "svg");
    drawing.setAttribute("aria-hidden", "true");
    drawing.setAttribute("viewBox", `0 0 840 ${height}`);
    drawing.classList.add("venue-life");
    drawing.innerHTML = windows.map((x, i) => {
      const panes = heightPane > 40 ? 4 : 3;
      const dy = heightPane / panes;
      return `<g class="window-light" transform="translate(${x} ${top})" style="--delay:${(i * 7 % 11) * 110}ms">
        ${Array.from({length: panes}, (_, n) =>
          `<path d="M-1 ${n * dy}h-${width / 2 - 1}v${dy - 2}H-1Z M1 ${n * dy}h${width / 2 - 1}v${dy - 2}H1Z"/>`).join("")}
      </g>`;
    }).join("");
    image.append(drawing);
  }
  mansions.forEach(lightHouse);
  if (window.IntersectionObserver) {
    const visible = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle("is-near", entry.isIntersecting);
    });
    document.querySelectorAll(".venue-illustration").forEach(el => visible.observe(el));
  }

  // Снимаем копию до инициализации маршрута, чтобы миниатюры не наследовали текущую позу.
  const original = document.querySelector("#weddingCoupleWalker svg");
  const form = document.getElementById("weddingRsvpForm");
  const guide = form?.querySelector(".guest-guide");
  const farewell = document.getElementById("guestFarewell");
  if (!original || !guide || !farewell) return;
  function peek(parent) {
    const portrait = original.cloneNode(true);
    portrait.setAttribute("viewBox", "0 3 76 42");
    portrait.removeAttribute("width");
    portrait.removeAttribute("height");
    portrait.querySelectorAll(".couple-heart,.walker-leg,.walker-rest-hands,ellipse").forEach(el => el.remove());
    parent.prepend(portrait);
    for (const side of ["left", "right"]) {
      const hand = document.createElement("i");
      hand.className = "guest-hand guest-hand-" + side;
      hand.setAttribute("aria-hidden", "true");
      parent.append(hand);
    }
  }
  peek(guide);
  peek(farewell);
  if (window.IntersectionObserver) {
    const enter = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      guide.classList.add("is-peeking");
      setTimeout(() => guide.classList.remove("is-peeking"), 750);
      enter.disconnect();
    });
    enter.observe(guide);
  }

  let gesture;
  function respond(kind) {
    if (reduced.matches) return;
    clearTimeout(gesture);
    guide.dataset.response = kind;
    gesture = setTimeout(() => delete guide.dataset.response, 1050);
  }
  form.addEventListener("focusin", event => {
    if (event.target.matches("input,textarea")) respond("look");
  });
  form.addEventListener("input", event => {
    const field = event.target;
    if (field.name === "attendance") respond(field.value === "yes" ? "joy" : "look");
    else if (!guide.dataset.response) respond("look");
  });
  form.addEventListener("rsvp-advanced", () => {
    if (form.querySelector('[name=attendance]:checked')?.value === "yes") {
      respond("joy");
    }
  });

  let confetti;
  const stop = () => {
    confetti?.reset();
    clearTimeout(gesture);
    delete guide.dataset.response;
  };
  document.getElementById("successModal").addEventListener("close", stop);
  reduced.addEventListener("change", stop);
  farewell.addEventListener("celebrate", () => {
    if (reduced.matches || !window.confetti?.create) return;
    // Диалог находится в верхнем слое браузера, поэтому рисуем на его собственном холсте.
    const canvas = farewell.querySelector("canvas");
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    confetti ??= window.confetti.create(canvas, { disableForReducedMotion: true });
    confetti({ particleCount: 32, startVelocity: 14, spread: 112, ticks: 80, gravity: .58,
      scalar: .65, origin: { x: .5, y: .7 }, colors: ["#86253a", "#dc9961", "#7e9f95", "#db7086"] });
  });
})();
