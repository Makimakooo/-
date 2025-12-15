
(() => {
  // helpers
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  // year
  $("#year").textContent = new Date().getFullYear();

  // mobile menu
  const burger = $("#burger");
  const mobileNav = $("#mobileNav");
  burger?.addEventListener("click", () => {
    mobileNav.classList.toggle("hidden");
  });

  // smooth scroll + close mobile
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (!id || id === "#") return;

      const el = document.querySelector(id);
      if (!el) return;

      e.preventDefault();
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (!mobileNav.classList.contains("hidden")) mobileNav.classList.add("hidden");
    });
  });

  // reveal on scroll
  const revealEls = $$(".reveal");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) en.target.classList.add("is-in");
      });
    },
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => io.observe(el));

  // active nav highlight
  const sections = ["about","events","services","team","clients","contacts"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const navLinks = $$(".navlink").map((a) => ({ a, href: a.getAttribute("href") }));

  const navIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const id = "#" + en.target.id;
      navLinks.forEach(({ a, href }) => {
        const active = href === id;
        a.classList.toggle("text-white", active);
        a.classList.toggle("text-white/70", !active);
      });
    });
  }, { threshold: 0.45 });

  sections.forEach((s) => navIO.observe(s));

  // counters
  const counters = $$(".counter");
  const counterIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      counterIO.unobserve(el);

      const to = Number(el.dataset.to || "0");
      const suffix = el.dataset.suffix || "";
      const prefix = el.dataset.prefix || "";
      const dur = 1200;

      const start = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - start) / dur);
        const val = Math.round(to * (0.15 + 0.85 * p)); // мягкий старт
        el.textContent = `${prefix}${val}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = `${prefix}${to}${suffix}`;
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.35 });

  counters.forEach((c) => counterIO.observe(c));

  // services tabs
  const data = {
    promo: {
      title: "ПРОСУВАННЯ",
      lead: "Оформлення бізнес-профілю у Google та просування компанії через GoogleAds.",
      price: "від 3000 грн",
      items: [
        { name: "Google профіль + точка на карті", price: "від 3000 грн" },
        { name: "SMM: Facebook / Instagram / TikTok", price: "від 3000 грн" },
        { name: "План/стратегія просування", price: "від 5000 грн" },
      ]
    },
    branding: {
      title: "БРЕНДИНГ",
      lead: "Побудуємо сильний бренд і нову філософію. Акумулюємо ваш бізнес та підсилимо впізнаваність.",
      price: "від 2000 грн",
      items: [
        { name: "Неймінг", price: "від 2000 грн" },
        { name: "Фірмовий стиль", price: "від 5000 грн" },
        { name: "Маркетингова стратегія бренду", price: "від 5000 грн" },
      ]
    }
  };

  const tabBtns = $$(".tabBtn");
  const tabTitle = $("#tabTitle");
  const tabLead = $("#tabLead");
  const tabPrice = $("#tabPrice");
  const tabList = $("#tabList");

  function renderTab(key) {
    const d = data[key];
    if (!d) return;

    tabBtns.forEach((b) => {
      const active = b.dataset.tab === key;
      b.classList.toggle("bg-accent", active);
      b.classList.toggle("text-ink", active);
      b.classList.toggle("shadow-soft", active);
      b.classList.toggle("bg-transparent", !active);
      b.classList.toggle("text-white/80", !active);
    });

    tabTitle.textContent = d.title;
    tabLead.textContent = d.lead;
    tabPrice.textContent = d.price;

    tabList.innerHTML = d.items.map((it) => `
      <div class="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
        <span class="text-white/80">${it.name}</span>
        <span class="text-accent font-semibold whitespace-nowrap">${it.price}</span>
      </div>
    `).join("");
  }

  // default
  renderTab("promo");
  tabBtns.forEach((b) => b.addEventListener("click", () => renderTab(b.dataset.tab)));

  // projects slider
  const track = $("#projectTrack");
  const prev = $("#prevProject");
  const next = $("#nextProject");
  const progress = $("#projectProgress");
  let idx = 0;

  const slidesCount = () => track ? track.children.length : 0;

  function updateSlider() {
    const count = slidesCount();
    if (!count) return;

    idx = (idx + count) % count;
    track.style.transform = `translateX(${-idx * 100}%)`;
    if (progress) progress.style.width = `${(idx + 1) * (100 / count)}%`;
  }

  prev?.addEventListener("click", () => { idx--; updateSlider(); });
  next?.addEventListener("click", () => { idx++; updateSlider(); });

  // autoplay (как на тильде часто)
  let auto = setInterval(() => { idx++; updateSlider(); }, 6500);
  [prev, next, track].forEach((el) => {
    el?.addEventListener("mouseenter", () => clearInterval(auto));
    el?.addEventListener("mouseleave", () => auto = setInterval(() => { idx++; updateSlider(); }, 6500));
  });

  // marquee clients (бесконечная прокрутка)
  const marquee = $("#marquee");
  if (marquee) {
    // дублируем контент один раз (или два) чтобы не было дырки
    marquee.innerHTML = marquee.innerHTML + marquee.innerHTML;

    let x = 0;
    let speed = 0.6; // px/frame

    const step = () => {
      x -= speed;
      // когда ушли на половину (первый набор) — сбрасываем
      const half = marquee.scrollWidth / 2;
      if (Math.abs(x) >= half) x = 0;

      marquee.style.transform = `translate3d(${x}px, 0, 0)`;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);

    marquee.addEventListener("mouseenter", () => speed = 0.2);
    marquee.addEventListener("mouseleave", () => speed = 0.6);
  }

  // form validation (заглушка)
  const form = $("#leadForm");
  const ok = $("#formOk");

  function setErr(name, on) {
    const p = document.querySelector(`[data-err="${name}"]`);
    if (!p) return;
    p.classList.toggle("hidden", !on);
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    ok.classList.add("hidden");

    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    setErr("name", !name);
    setErr("email", !emailOk);

    if (!name || !emailOk) return;

    // тут можешь вставить fetch на свой бекенд/telegram bot
    // fetch("/api/lead", { method:"POST", headers:{...}, body: JSON.stringify({name,email}) })

    form.reset();
    ok.classList.remove("hidden");
  });
})();