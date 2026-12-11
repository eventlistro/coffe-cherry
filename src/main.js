/* ───────── Date de completat ───────── */
const NAME = "Cafemania";
const CITY = "Arad";
// TODO: adresa exactă (stradă și număr). Gol → se afișează „Adresa, în curând”.
const ADDRESS = "";
// TODO: linkul exact de Google Maps al cafenelei (Share → Copy link)
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Cafemania+Arad";
// TODO: programul real
const HOURS = [
  ["Luni – Vineri", "—"],
  ["Sâmbătă", "—"],
  ["Duminică", "—"],
];
// TODO: programul pentru Google (schema.org), ex.: { days: ["Monday","Tuesday"], opens: "08:00", closes: "20:00" }
const OPENING_HOURS = [];
// TODO: telefonul real, format internațional fără spații (ex.: "+40712345678"). Gol → „în curând”.
const PHONE = "";
// TODO: contul de Instagram (fără @). Gol → „în curând”.
const INSTAGRAM = "";
// TODO: domeniul final, ex.: "https://cafemania.ro" (pentru datele structurate)
const SITE_URL = "";

// Meniu. Produse clasice de cafenea de specialitate: TODO verifică lista cu ce se servește de fapt.
// TODO: prețurile (număr, în lei). null → se afișează „—”.
const MENU = [
  {
    category: "Espresso bar",
    items: [
      { name: "Espresso", price: null },
      { name: "Doppio", price: null },
      { name: "Americano", price: null },
      { name: "Macchiato", price: null },
      { name: "Cortado", price: null },
    ],
  },
  {
    category: "Pour-over și filtru",
    items: [
      { name: "V60", price: null },
      { name: "Chemex", price: null },
      { name: "AeroPress", price: null },
      { name: "Cafea la filtru", price: null },
      { name: "Cold brew", price: null },
    ],
  },
  {
    category: "Băuturi cu lapte",
    items: [
      { name: "Cappuccino", price: null },
      { name: "Flat white", price: null },
      { name: "Caffè latte", price: null },
      { name: "Mocha", price: null },
      { name: "Lapte vegetal (supliment)", price: null },
    ],
  },
  {
    category: "Patiserie",
    items: [
      { name: "Croissant cu unt", price: null },
      { name: "Pain au chocolat", price: null },
      { name: "Rulou cu scorțișoară", price: null },
      { name: "Prăjitura zilei", price: null },
    ],
  },
];

import "./style.css";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import MEDIA from "./media.json"; // generat de `npm run media`: variantele existente pentru fiecare clip

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

/* ───────── Setări ───────── */
const DESKTOP_MIN = 900;
const FRAME_COUNT = 61; // secvențele de cadre au un cadru din două (121 → 61)
const params = new URLSearchParams(location.search);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktopMQ = window.matchMedia(`(min-width: ${DESKTOP_MIN}px)`);

const ua = navigator.userAgent;
const isIOS =
  !/Android/i.test(ua) && (/iP(hone|ad|od)/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));
const isWebKitSafari = /^((?!chrome|android|crios|fxios|edg).)*safari/i.test(ua);

// Motor de scrubbing:
//  - "frames": secvență WebP desenată pe canvas (ca la Apple): lin pe iOS/Safari, unde seek-ul pe <video> sacadează
//  - "video":  <video> H.264 all-intra (-g 1), seek direct: lin pe Chrome/Android/Firefox
// Test: ?engine=frames sau ?engine=video
const ENGINE = ["frames", "video"].includes(params.get("engine"))
  ? params.get("engine")
  : isIOS || isWebKitSafari
    ? "frames"
    : "video";
document.documentElement.dataset.engine = reducedMotion ? "loop" : ENGINE;

/* ───────── Conținut din constante ───────── */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const prettyPhone = (p) => p.replace(/^\+40(\d{3})(\d{3})(\d{3})$/, "0$1 $2 $3");

$$("[data-name]").forEach((el) => {
  if (el.tagName !== "A") el.textContent = NAME;
});
$(".nav__brand").textContent = NAME;
$$("[data-city]").forEach((el) => (el.textContent = CITY));
$$("[data-year]").forEach((el) => (el.textContent = String(new Date().getFullYear())));

$('[data-info="address"]').textContent = ADDRESS ? `${ADDRESS}, ${CITY}` : `Adresa, în curând · ${CITY}`;
$('[data-info="maps"]').href = MAPS_URL;
const phoneEl = $('[data-info="phone"]');
if (PHONE) {
  phoneEl.href = `tel:${PHONE}`;
  phoneEl.textContent = prettyPhone(PHONE);
} else {
  // fără link până nu avem datele (o ancoră fără href nu e „crawlable”)
  phoneEl.replaceWith(Object.assign(document.createElement("span"), { className: "soon", textContent: "În curând" }));
}
const igEl = $('[data-info="instagram"]');
if (INSTAGRAM) {
  igEl.href = `https://www.instagram.com/${INSTAGRAM}/`;
  igEl.textContent = `@${INSTAGRAM}`;
} else {
  // fără link până nu avem datele (o ancoră fără href nu e „crawlable”)
  igEl.replaceWith(Object.assign(document.createElement("span"), { className: "soon", textContent: "În curând" }));
}
$('[data-info="hours"]').innerHTML = HOURS.map(([d, h]) => `<li><span>${esc(d)}</span><span>${esc(h)}</span></li>`).join("");

// Meniul: produs ······ preț
const fmtPrice = (p) =>
  p == null
    ? `<span class="item__price"><span aria-hidden="true">—</span><span class="sr-only">preț în curând</span></span>`
    : `<span class="item__price">${esc(p)}<small>lei</small></span>`;
$("[data-menu]").innerHTML = MENU.map(
  (c, ci) => `<section class="cat" aria-labelledby="cat-${ci}">
    <h3 class="cat__title" id="cat-${ci}"><span class="cat__num">0${ci + 1}</span>${esc(c.category)}</h3>
    <ul role="list">${c.items
      .map((it) => `<li class="item"><span class="item__name">${esc(it.name)}</span><span class="item__dots" aria-hidden="true"></span>${fmtPrice(it.price)}</li>`)
      .join("")}</ul>
  </section>`
).join("");

// Date structurate (schema.org/CafeOrCoffeeShop) din aceleași constante
const ld = document.createElement("script");
ld.type = "application/ld+json";
ld.textContent = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  name: NAME,
  servesCuisine: "Cafea de specialitate",
  ...(SITE_URL && { url: SITE_URL, image: `${SITE_URL}/og-image.jpg`, hasMenu: `${SITE_URL}/#meniu` }),
  ...(PHONE && { telephone: PHONE }),
  address: {
    "@type": "PostalAddress",
    ...(ADDRESS && { streetAddress: ADDRESS }),
    addressLocality: CITY,
    addressCountry: "RO",
  },
  ...(OPENING_HOURS.length && {
    openingHoursSpecification: OPENING_HOURS.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: h.days,
      opens: h.opens,
      closes: h.closes,
    })),
  }),
  hasMap: MAPS_URL,
  ...(INSTAGRAM && { sameAs: [`https://www.instagram.com/${INSTAGRAM}/`] }),
});
document.head.appendChild(ld);

/* ───────── Variante media ───────── */
// Pe desktop, dacă există „<clip>-desktop” (16:9), devine full-bleed. Altfel: clipul vertical în centru + fundal estompat.
const variantFor = (key) => (desktopMQ.matches && MEDIA[key]?.includes("desktop") ? "desktop" : "mobil");
const usesBackdrop = (variant) => desktopMQ.matches && variant === "mobil";

/* ───────── Motoare de scrubbing ───────── */
class VideoScrub {
  constructor(host, src, loop = false) {
    this.target = 0;
    this.ready = false;
    const v = document.createElement("video");
    v.muted = v.defaultMuted = v.playsInline = true;
    v.setAttribute("muted", "");
    v.setAttribute("playsinline", "");
    v.disablePictureInPicture = true;
    v.preload = "auto";
    v.className = "media-fade";
    if (loop) v.loop = v.autoplay = true;
    // MP4 întâi (decodare hardware H.264, seek rapid), WebM ca alternativă
    for (const [ext, type] of [
      ["mp4", "video/mp4"],
      ["webm", "video/webm"],
    ]) {
      const s = document.createElement("source");
      s.src = `/media/video/${src}.${ext}`;
      s.type = type;
      v.appendChild(s);
    }
    v.addEventListener(
      "loadeddata",
      () => {
        this.ready = true;
        if (!loop) v.currentTime = this.target;
        v.classList.add("is-in");
      },
      { once: true }
    );
    host.appendChild(v);
    this.v = v;
    if (loop) v.play().catch(() => {});
  }
  setProgress(p) {
    const d = this.v.duration || 5;
    this.target = Math.min(d - 0.05, Math.max(0, p * d));
  }
  tick() {
    const v = this.v;
    if (!this.ready || v.loop || v.seeking) return false;
    if (Math.abs(v.currentTime - this.target) > 1 / 60) {
      if (typeof v.fastSeek === "function" && isWebKitSafari) v.fastSeek(this.target);
      else v.currentTime = this.target;
      return true;
    }
    return false;
  }
  source() {
    return this.ready && this.v.readyState >= 2 ? this.v : null;
  }
  destroy() {
    this.v.querySelectorAll("source").forEach((s) => s.remove());
    this.v.load();
    this.v.remove();
  }
}

class FrameScrub {
  constructor(host, src) {
    this.src = src;
    this.frames = new Array(FRAME_COUNT);
    this.loaded = new Uint8Array(FRAME_COUNT);
    this.pos = 0;
    this.drawn = "";
    this.dead = false;
    this.canvas = document.createElement("canvas");
    this.canvas.className = "media-fade";
    this.ctx = this.canvas.getContext("2d", { alpha: false });
    host.appendChild(this.canvas);
    this.resize();
    this.load();
  }
  url(i) {
    return `/media/frames/${this.src}/${String(i + 1).padStart(3, "0")}.webp`;
  }
  load() {
    // Progresiv: întâi cadre rare din tot clipul, apoi completăm golurile
    const order = [];
    const seen = new Set();
    for (const step of [16, 8, 4, 2, 1])
      for (let i = 0; i < FRAME_COUNT; i += step)
        if (!seen.has(i)) {
          seen.add(i);
          order.push(i);
        }
    if (!seen.has(FRAME_COUNT - 1)) order.push(FRAME_COUNT - 1);
    let cursor = 0;
    const next = () => {
      if (this.dead || cursor >= order.length) return;
      const i = order[cursor++];
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        this.frames[i] = img;
        this.loaded[i] = 1;
        if (i === 0) this.canvas.classList.add("is-in");
        this.drawn = ""; // poate e un cadru mai apropiat de cel cerut
        next();
      };
      img.onerror = next;
      img.src = this.url(i);
    };
    for (let k = 0; k < 4; k++) next(); // 4 cereri în paralel
  }
  resize() {
    const r = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // cadrele au 540×960, mai mult nu ajută
    this.canvas.width = Math.max(1, Math.round(r.width * dpr));
    this.canvas.height = Math.max(1, Math.round(r.height * dpr));
    this.drawn = "";
  }
  setProgress(p) {
    this.pos = Math.min(1, Math.max(0, p)) * (FRAME_COUNT - 1);
  }
  nearest(i) {
    for (let d = 0; d < FRAME_COUNT; d++) {
      if (i - d >= 0 && this.loaded[i - d]) return i - d;
      if (i + d < FRAME_COUNT && this.loaded[i + d]) return i + d;
    }
    return -1;
  }
  draw(img, alpha) {
    const { width: cw, height: ch } = this.canvas;
    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    this.ctx.globalAlpha = alpha;
    this.ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }
  tick() {
    // Între două cadre vecine desenăm amândouă, al doilea cu opacitatea fracției:
    // mișcarea curge continuu în loc să sară din cadru în cadru
    const i0 = Math.floor(this.pos);
    const i1 = Math.min(FRAME_COUNT - 1, i0 + 1);
    let f = Math.round((this.pos - i0) * 24) / 24;
    let a = i0,
      b = i1;
    if (!this.loaded[a] || !this.loaded[b]) {
      a = this.nearest(Math.round(this.pos));
      b = a;
      f = 0;
    }
    if (a < 0) return false;
    const key = `${a}:${b}:${f}`;
    if (key === this.drawn) return false;
    this.draw(this.frames[a], 1);
    if (f > 0 && b !== a) this.draw(this.frames[b], f);
    this.ctx.globalAlpha = 1;
    this.drawn = key;
    this.shown = f > 0.5 ? b : a;
    return true;
  }
  source() {
    return this.drawn ? this.frames[this.shown] : null;
  }
  destroy() {
    this.dead = true;
    this.canvas.remove();
  }
}

/* ───────── Straturi media ───────── */
class Layer {
  constructor(el) {
    this.el = el;
    this.key = el.dataset.layer;
    this.frame = el.querySelector(".layer__frame");
    this.backdrop = el.querySelector(".layer__backdrop");
    this.engine = null;
    this.progress = 0;
    this.shown = 0;
    this.lastTick = 0;
    this.variant = variantFor(this.key);
    this.host = document.createElement("div");
    this.host.className = "layer__media";
    this.frame.appendChild(this.host);
    // Fundal estompat pe desktop: un canvas mic (32×57) mărit cu CSS blur; se redesenează din cadrul curent
    this.bd = document.createElement("canvas");
    this.bd.width = 32;
    this.bd.height = 57;
    this.bdCtx = this.bd.getContext("2d", { alpha: false });
    this.bdDirty = true;
    this.bdLast = 0;
    this.applyLayout();
  }
  get src() {
    return `${this.key}-${this.variant}`;
  }
  applyLayout() {
    this.el.classList.toggle("is-full", desktopMQ.matches && this.variant === "desktop");
  }
  ensurePoster() {
    const poster = `/media/poster/${this.src}.webp`;
    let img = this.frame.querySelector(".layer__poster");
    if (!img) {
      img = document.createElement("img");
      img.className = "layer__poster";
      img.alt = "";
      img.decoding = "async";
      this.frame.insertBefore(img, this.host);
    }
    if (!img.src.endsWith(poster)) img.src = poster;
    let bimg = this.backdrop.querySelector("img");
    if (!bimg) {
      bimg = document.createElement("img");
      bimg.alt = "";
      bimg.decoding = "async";
      this.backdrop.appendChild(bimg);
      this.backdrop.appendChild(this.bd);
    } else if (!this.bd.isConnected) this.backdrop.appendChild(this.bd);
    if (!bimg.src.endsWith(poster)) bimg.src = poster;
  }
  load() {
    if (this.engine) return;
    this.ensurePoster();
    if (reducedMotion) this.engine = new VideoScrub(this.host, this.src, true);
    else if (ENGINE === "frames") this.engine = new FrameScrub(this.host, this.src);
    else this.engine = new VideoScrub(this.host, this.src);
    this.shown = this.progress;
    this.engine.setProgress(this.progress);
  }
  setProgress(p) {
    this.progress = p;
  }
  tick(now) {
    if (!this.engine || this.el.style.visibility === "hidden") return;
    // progresul afișat urmează scroll-ul cu o inerție scurtă (independentă de fps)
    const dt = Math.min(0.1, (now - (this.lastTick || now)) / 1000);
    this.lastTick = now;
    const d = this.progress - this.shown;
    this.shown = Math.abs(d) < 0.0004 ? this.progress : this.shown + d * (1 - Math.exp(-dt * 9));
    this.engine.setProgress(this.shown);
    if (this.engine.tick()) this.bdDirty = true;
    // fundalul estompat se actualizează de max. ~20 ori/s: e oricum neclar, nu are nevoie de mai mult
    if (usesBackdrop(this.variant) && (this.bdDirty || reducedMotion) && now - this.bdLast > 50) {
      const src = this.engine.source();
      if (src) {
        this.bdCtx.drawImage(src, 0, 0, this.bd.width, this.bd.height);
        this.bd.classList.add("is-in");
        this.bdDirty = false;
        this.bdLast = now;
      }
    }
  }
  resize() {
    this.engine?.resize?.();
  }
  refreshVariant() {
    const v = variantFor(this.key);
    const changed = v !== this.variant;
    this.variant = v;
    this.applyLayout();
    if (changed && this.engine) {
      this.engine.destroy();
      this.engine = null;
      this.load();
    }
  }
}

const layers = [...document.querySelectorAll("[data-layer]")].map((el) => new Layer(el));
const chapters = [...document.querySelectorAll("[data-chapter]")];
const flare = document.querySelector(".flare");
const syncFull = () => chapters.forEach((c, i) => c.classList.toggle("is-full", layers[i].el.classList.contains("is-full")));
syncFull();

/* ───────── Smooth scroll ───────── */
let lenis = null;
if (!reducedMotion) {
  lenis = new Lenis({ lerp: 0.075, smoothWheel: true, wheelMultiplier: 0.85 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ───────── Navigație + meniu mobil ───────── */
const nav = $("[data-nav]");
const burger = $("[data-burger]");
const overlay = $("[data-overlay]");
let overlayTimer = 0;
const setOverlay = (open) => {
  clearTimeout(overlayTimer);
  burger.setAttribute("aria-expanded", String(open));
  burger.querySelector(".sr-only").textContent = open ? "Închide meniul" : "Deschide meniul";
  document.body.style.overflow = open ? "hidden" : "";
  if (open) {
    overlay.hidden = false;
    lenis?.stop();
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    overlay.querySelector("a")?.focus({ preventScroll: true });
  } else {
    overlay.classList.remove("is-open");
    lenis?.start();
    overlayTimer = setTimeout(() => (overlay.hidden = true), 700);
  }
};
burger.addEventListener("click", () => setOverlay(burger.getAttribute("aria-expanded") !== "true"));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !overlay.hidden) {
    setOverlay(false);
    burger.focus();
  }
});
desktopMQ.addEventListener("change", () => desktopMQ.matches && !overlay.hidden && setOverlay(false));

// Linkurile interne trec prin Lenis
$$('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const target = id === "#top" ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    if (!overlay.hidden) setOverlay(false);
    // capitolele video: sari direct la momentul în care clipul e complet vizibil
    const y = target === document.body ? 0 : target.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 2.2, force: true });
    else window.scrollTo(0, y);
    if (target !== document.body) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });
});

ScrollTrigger.create({
  start: 40,
  end: "max",
  onToggle: (self) => nav.classList.toggle("is-scrolled", self.isActive),
});

/* ───────── Randare pe ticker ───────── */
gsap.ticker.add(() => {
  const now = performance.now();
  for (const l of layers) l.tick(now);
});

/* ───────── Lazy-load: hero imediat, restul când secțiunea anterioară e aproape ───────── */
const startHero = () => layers[0].load();
if (document.readyState === "complete") startHero();
else window.addEventListener("load", startHero, { once: true });

const io = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      layers[Number(e.target.dataset.chapter)]?.load();
      io.unobserve(e.target);
    }
  },
  { rootMargin: "0px 0px 150% 0px" }
);
chapters.slice(1).forEach((c) => io.observe(c));

/* ───────── Culoarea scenei urmează clipul ───────── */
const root = document.documentElement;
const tones = layers.map((l) => `rgb(${l.el.style.getPropertyValue("--tone").trim().split(/\s+/).join(",")})`);

/* ───────── Capitole: progres clip, crossfade, titluri ───────── */
// Pe mobil, unde textul ar acoperi un moment-cheie, îl retragem la timp (fracții din progresul clipului):
//  2: fructul se crapă și stropii urcă în zona titlului
const MOBILE_OUT = [null, [0.42, 0.56], null, null];
// Zoom de potrivire la intrarea fiecărui clip: fructul din finalul clipului 1 e de ~1,6× mai mare
// decât la începutul clipului 2, în același loc → clipul 2 pornește mărit și fructul nu „sare”
const MATCH_ZOOM = [1, 1.6, 1.08, 1.08];
const EASE = "power3.out";

chapters.forEach((section, i) => {
  const layer = layers[i];
  const sticky = section.querySelector(".chapter__sticky");
  const lines = section.querySelectorAll(".ln > span");
  const fades = section.querySelectorAll("[data-fade]");
  const num = section.querySelector(".num");
  const halfL = section.querySelector('[data-half="l"]');
  const halfR = section.querySelector('[data-half="r"]');
  const dist = () => section.offsetHeight - window.innerHeight;

  // Clipul avansează și în timpul tranzițiilor: clipul care pleacă își termină mișcarea
  // în timp ce următorul își începe mișcarea, deci nu se suprapun niciodată două cadre înghețate
  const last = i === chapters.length - 1;
  ScrollTrigger.create({
    trigger: section,
    start: i === 0 ? "top top" : "top bottom",
    end: last ? "bottom bottom" : "bottom top",
    onUpdate: (self) => layer.setProgress(self.progress),
    onRefresh: (self) => layer.setProgress(self.progress),
  });

  ScrollTrigger.create({
    trigger: section,
    start: "top 60%",
    end: "bottom 40%",
    onToggle: (self) => self.isActive && gsap.to(root, { "--page": tones[i], duration: 1.4, ease: "power2.out" }),
  });

  // Tranziție legată: clipul vechi „împinge” înainte (zoom ușor), cel nou se așază din același zoom,
  // iar la mijloc trec amândouă printr-un val de lumină aurie
  if (i > 0) {
    const prev = layers[i - 1];
    const range = { trigger: section, start: "top bottom", end: "top top" };
    // Clipul nou intră mărit cât să se potrivească cu ultimul cadru al celui vechi (match cut),
    // apoi, după ce a acoperit imaginea, camera se retrage lin la încadrarea lui
    const match = reducedMotion ? 1 : MATCH_ZOOM[i];
    gsap
      .timeline({
        scrollTrigger: {
          ...range,
          scrub: true,
          onLeave: () => (prev.el.style.visibility = "hidden"),
          onEnterBack: () => (prev.el.style.visibility = ""),
        },
      })
      .fromTo(layer.el, { opacity: 0 }, { opacity: 1, ease: "sine.inOut", duration: 0.6 }, 0)
      .fromTo(layer.el, { "--push": match }, { "--push": 1, ease: "power2.inOut", duration: 0.55 }, 0.45);
    if (!reducedMotion) {
      gsap.fromTo(
        prev.el,
        { "--zoom": 1 },
        { "--zoom": 1.07, ease: "sine.in", immediateRender: false, scrollTrigger: { ...range, scrub: true } }
      );
      ScrollTrigger.create({
        ...range,
        onUpdate: (self) => (flare.style.opacity = (Math.sin(Math.PI * self.progress) ** 1.5 * 0.5).toFixed(3)),
        onToggle: (self) => !self.isActive && (flare.style.opacity = "0"),
      });
    }
  }

  if (reducedMotion) return;

  // Titlu: fiecare rând urcă din spatele măștii, apoi textul de sub el
  const tl = gsap.timeline({ paused: true });
  tl.fromTo(lines, { yPercent: 112 }, { yPercent: 0, duration: 1.3, ease: EASE, stagger: 0.09 })
    .fromTo(num, { opacity: 0, y: 30 }, { opacity: desktopMQ.matches ? 0.14 : 0.16, y: 0, duration: 1.4, ease: EASE }, 0.1)
    // în hero, textul e vizibil de la prima randare (e LCP pe mobil): doar urcă ușor în poziție
    .fromTo(fades, { opacity: i === 0 ? 0.6 : 0, y: 18 }, { opacity: 1, y: 0, duration: 1.1, ease: EASE, stagger: 0.08 }, i === 0 ? 0.2 : 0.45);
  if (i === 0) {
    tl.play();
  } else {
    ScrollTrigger.create({
      trigger: section,
      start: "top 35%",
      onEnter: () => tl.play(),
      onLeaveBack: () => tl.reverse(),
    });
  }

  // Cele două jumătăți se apropie ușor de centru pe măsură ce derulezi
  const drift = () => Math.min(window.innerWidth * 0.028, 44);
  gsap.fromTo(
    halfL,
    { x: () => -drift() },
    { x: () => drift() * 0.6, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } }
  );
  gsap.fromTo(
    halfR,
    { x: () => drift() },
    { x: () => -drift() * 0.6, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true } }
  );

  // Textul se retrage înainte de crossfade (sau mai devreme pe mobil, unde ar acoperi subiectul)
  const out = { opacity: 0, y: -28, ease: "power1.in" };
  const content = sticky.querySelectorAll(".split, .aside, .num");
  const mOut = !desktopMQ.matches && MOBILE_OUT[i];
  if (mOut) {
    gsap.to(content, {
      ...out,
      scrollTrigger: {
        trigger: section,
        start: () => `top+=${dist() * mOut[0]} top`,
        end: () => `top+=${dist() * mOut[1]} top`,
        scrub: 0.7,
        invalidateOnRefresh: true,
      },
    });
  } else if (i < chapters.length - 1) {
    gsap.to(content, { ...out, scrollTrigger: { trigger: section, start: "bottom 140%", end: "bottom 100%", scrub: 0.7 } });
  }

  const cue = section.querySelector(".cue");
  if (cue) gsap.to(cue, { opacity: 0, ease: "none", scrollTrigger: { trigger: section, start: "top top", end: "+=15%", scrub: true } });
});

/* ───────── Meniu și Vizitează-ne: intrare calmă ───────── */
if (!reducedMotion) {
  const rise = (targets, trigger, start = "top 80%") =>
    gsap.fromTo(targets, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, ease: EASE, stagger: 0.07, scrollTrigger: { trigger, start, once: true } });
  rise(".menu__head > *", ".menu");
  $$(".cat").forEach((c) => rise(c.querySelectorAll(".cat__title, .item"), c, "top 85%"));
  rise(".visit__head > *", ".visit");
  rise(".visit__item", ".visit__grid", "top 88%");
  rise(".footer > *", ".footer", "top 95%");
}

/* ───────── Praf auriu în hero (canvas ușor, max. 40 particule) ───────── */
const dustCanvas = $("[data-dust]");
if (dustCanvas && !reducedMotion) {
  const ctx = dustCanvas.getContext("2d");
  const N = desktopMQ.matches ? 40 : 26;
  let w = 0,
    h = 0,
    dpr = 1,
    running = false,
    raf = 0,
    last = 0;
  const parts = [];
  const rand = (a, b) => a + Math.random() * (b - a);
  const spawn = (p, fresh) => {
    p.x = rand(0, w);
    p.y = fresh ? rand(0, h) : h + 10;
    p.r = rand(0.5, 2.1);
    p.vy = rand(-7, -18); // px/s, urcă lent prin raze
    p.vx = rand(-3, 5);
    p.ph = rand(0, Math.PI * 2);
    p.tw = rand(0.4, 1.2);
    p.a = rand(0.25, 0.85);
    return p;
  };
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = dustCanvas.clientWidth;
    h = dustCanvas.clientHeight;
    dustCanvas.width = Math.round(w * dpr);
    dustCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  for (let k = 0; k < N; k++) parts.push(spawn({}, true));
  const frame = (t) => {
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = "lighter";
    for (const p of parts) {
      p.ph += dt * p.tw;
      p.x += (p.vx + Math.sin(p.ph) * 6) * dt;
      p.y += p.vy * dt;
      if (p.y < -10 || p.x < -10 || p.x > w + 10) spawn(p, false);
      const a = p.a * (0.55 + 0.45 * Math.sin(p.ph * 1.7));
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      g.addColorStop(0, `rgba(255,214,150,${a})`);
      g.addColorStop(1, "rgba(217,138,61,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (running) raf = requestAnimationFrame(frame);
  };
  const setRun = (on) => {
    if (on === running) return;
    running = on;
    if (on) {
      last = 0;
      raf = requestAnimationFrame(frame);
    } else cancelAnimationFrame(raf);
  };
  let heroVisible = true;
  new IntersectionObserver(([e]) => {
    heroVisible = e.isIntersecting;
    setRun(heroVisible && !document.hidden);
  }).observe(chapters[0]);
  document.addEventListener("visibilitychange", () => setRun(heroVisible && !document.hidden));
  window.addEventListener("resize", () => size());
}

/* ───────── Resize / schimbare mobil ↔ desktop ───────── */
desktopMQ.addEventListener("change", () => {
  layers.forEach((l) => l.refreshVariant());
  syncFull();
  requestAnimationFrame(() => {
    layers.forEach((l) => l.resize());
    ScrollTrigger.refresh();
  });
});
let resizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => layers.forEach((l) => l.resize()), 200);
});

document.fonts?.ready.then(() => ScrollTrigger.refresh());
