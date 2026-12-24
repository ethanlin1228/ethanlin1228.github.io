{
  // Cover card: tilts toward the pointer, flips on click.
  const flip = document.getElementById("flip"), slot = flip.parentElement;
  const calm = matchMedia("(prefers-reduced-motion:reduce)");
  flip.addEventListener("click", () => {
    flip.classList.remove("live");
    flip.setAttribute("aria-pressed", flip.getAttribute("aria-pressed") !== "true");
  });
  slot.addEventListener("pointermove", e => {
    if (calm.matches || e.pointerType === "touch") return;
    const r = slot.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    flip.style.setProperty("--ry", x * 22 + "deg");
    flip.style.setProperty("--rx", -y * 16 + "deg");
    flip.style.setProperty("--sx", 50 + x * 100 + "%");
  });
  flip.addEventListener("transitionend", () => { if (slot.matches(":hover")) flip.classList.add("live"); });
  slot.addEventListener("pointerleave", () => {
    flip.classList.remove("live");
    for (const p of ["--ry", "--rx", "--sx"]) flip.style.removeProperty(p);
  });

  // Swing video: plays while on screen; tap to pause.
  for (const b of document.querySelectorAll(".vid")) {
    const v = b.querySelector("video"); let paused = calm.matches;
    const mark = () => b.classList.toggle("off", v.paused);
    v.addEventListener("play", mark); v.addEventListener("pause", mark); mark();
    const play = () => v.play().catch(mark);
    b.addEventListener("click", () => { paused = !v.paused; paused ? v.pause() : play(); });
    new IntersectionObserver(([e]) => { if (!e.isIntersecting) v.pause(); else if (!paused) play(); }, { threshold: .3 }).observe(b);
  }

  // Email links open a small card, since many visitors have no mail app set up.
  const mail = document.getElementById("mail"), copy = document.getElementById("mail-copy");
  for (const a of document.querySelectorAll('a[href^="mailto:"]:not([data-direct])'))
    a.addEventListener("click", e => {
      if (!mail.showModal) return;
      e.preventDefault(); copy.textContent = "Copy address"; mail.showModal();
    });
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText("etl021@ucsd.edu"); copy.textContent = "Copied"; }
    catch { getSelection().selectAllChildren(mail.querySelector(".addr")); copy.textContent = "Press copy on your keyboard"; }
  });
  mail.addEventListener("click", e => { if (e.target === mail) mail.close(); });

  // Pitch deck: a sideways strip; the buttons move one slide at a time.
  const deck = document.getElementById("deck"), at = document.getElementById("deck-at");
  const turns = [...document.querySelectorAll("[data-step]")], pages = [...deck.children];
  const step = () => pages[1].offsetLeft - pages[0].offsetLeft;
  const page = () => deck.scrollLeft + deck.clientWidth >= deck.scrollWidth - 2 ? pages.length - 1 : Math.round(deck.scrollLeft / step());
  let now = 0, rest, moving = false;
  const show = i => {
    now = i; at.textContent = `${i + 1} of ${pages.length}`;
    turns[0].disabled = i === 0; turns[1].disabled = i === pages.length - 1;
  };
  for (const b of turns) b.addEventListener("click", () => {
    show(Math.min(pages.length - 1, Math.max(0, now + +b.dataset.step)));
    moving = true;
    deck.scrollTo({ left: now * step(), behavior: calm.matches ? "auto" : "smooth" });
  });
  // Swiping: update once the strip comes to rest. A button's own scroll must arrive first.
  const settle = () => {
    if (moving && page() !== now) return;
    moving = false; clearTimeout(rest);
    rest = setTimeout(() => { if (!moving) show(page()); }, 150);
  };
  for (const e of ["pointerdown", "wheel", "touchstart", "keydown"])
    deck.addEventListener(e, () => { moving = false; }, { passive: true });
  deck.addEventListener("scroll", settle, { passive: true });
  addEventListener("resize", settle); show(0);

  // Projects: one open at a time. Without JavaScript all four stay visible.
  const cards = [...document.querySelectorAll(".play")];
  const open = card => cards.forEach(c => {
    c.setAttribute("aria-expanded", c === card);
    document.getElementById(c.getAttribute("aria-controls")).hidden = c !== card;
  });
  cards.forEach(c => c.addEventListener("click", () => {
    open(c);
    const s = document.getElementById(c.getAttribute("aria-controls"));
    if (s.getBoundingClientRect().top > innerHeight * .7) s.scrollIntoView({ block: "center" });
  }));
  open(cards.find(c => "#" + c.getAttribute("aria-controls") === location.hash) || cards[0]);
}
