// Homepage behaviour: house galleries, mobile menu, mobile bottom bar. Content works without this script.
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Galleries (effect 4) ---------- */
document.querySelectorAll<HTMLElement>("[data-gallery]").forEach((root) => {
  const frames = root.querySelector<HTMLElement>(".gallery__frames");
  const imgs = Array.from(root.querySelectorAll<HTMLImageElement>(".gallery__img"));
  const current = root.querySelector<HTMLElement>("[data-current]");
  if (!frames || imgs.length < 2) return;
  let index = 0;

  const prepare = (i: number) => imgs[(i + imgs.length) % imgs.length].classList.add("is-ready");
  const show = (next: number) => {
    const target = (next + imgs.length) % imgs.length;
    if (target === index) return;
    const prev = imgs[index];
    const img = imgs[target];
    img.classList.add("is-ready");
    // let display:block apply before the opacity transition starts
    requestAnimationFrame(() => {
      img.classList.add("is-active");
      prev.classList.remove("is-active");
    });
    index = target;
    if (current) current.textContent = String(target + 1);
    prepare(target + 1);
  };

  root.querySelector("[data-prev]")?.addEventListener("click", () => show(index - 1));
  root.querySelector("[data-next]")?.addEventListener("click", () => show(index + 1));
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); show(index - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); show(index + 1); }
  });
  // load the next frame once the visitor shows interest in this gallery
  const warm = () => prepare(index + 1);
  root.addEventListener("pointerenter", warm, { once: true });
  root.addEventListener("focusin", warm, { once: true });

  let startX = 0, startY = 0, tracking = false;
  frames.addEventListener("pointerdown", (e) => { tracking = true; startX = e.clientX; startY = e.clientY; warm(); });
  frames.addEventListener("pointerup", (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(dx < 0 ? index + 1 : index - 1);
  });
  frames.addEventListener("pointercancel", () => { tracking = false; });
});

/* ---------- Mobile menu (<details>) ---------- */
const menu = document.querySelector<HTMLDetailsElement>("[data-mnav]");
if (menu) {
  const summary = menu.querySelector("summary");
  const sync = () => summary?.setAttribute("aria-label", menu.open ? "Закрити меню" : "Відкрити меню");
  menu.addEventListener("toggle", sync);
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { menu.open = false; }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.open) { menu.open = false; summary?.focus(); }
  });
  sync();
}

/* ---------- Mobile bottom bar (effect 5) ---------- */
const bar = document.querySelector<HTMLElement>("[data-mbar]");
const hero = document.getElementById("hero");
const inv = document.getElementById("investytsii");
if (bar && hero && "IntersectionObserver" in window) {
  const wa = bar.querySelector<HTMLAnchorElement>("[data-mbar-wa]");
  const label = bar.querySelector<HTMLElement>(".mbar__wa-label");
  const setShown = (shown: boolean) => {
    bar.classList.toggle("is-shown", shown);
    if (shown) bar.removeAttribute("inert"); else bar.setAttribute("inert", "");
  };
  setShown(false);
  new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting), { threshold: 0, rootMargin: "-80px 0px 0px 0px" }).observe(hero);

  if (wa && label && inv) {
    let bali = false;
    const swap = (toBali: boolean) => {
      if (toBali === bali) return;
      bali = toBali;
      const apply = () => {
        wa.href = (toBali ? wa.dataset.bali : wa.dataset.ua) ?? wa.href;
        label.textContent = toBali ? "WhatsApp Балі" : "WhatsApp";
        label.classList.remove("is-swapping");
      };
      if (reduce) { apply(); return; }
      label.classList.add("is-swapping");
      window.setTimeout(apply, 200);
    };
    new IntersectionObserver(([entry]) => swap(entry.isIntersecting), { rootMargin: "-40% 0px -40% 0px" }).observe(inv);
  }
} else if (bar) {
  bar.classList.add("is-shown");
}
