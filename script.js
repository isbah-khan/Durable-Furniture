const CATALOG_URL =
  "https://7316588.fs1.hubspotusercontent-na1.net/hubfs/7316588/2.%20WEBSITE%20CATALOGUES/Furniture%20Catalogue.pdf";

// Global DOM helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Shared storage keys
const DF_STORAGE = {
  CART_ITEMS: "df_cart_items",
  CART_COUNT: "df_cart_count",
  WISHLIST_ITEMS: "df_wishlist_items",
  WISHLIST_COUNT: "df_wishlist_count",
  LAST_PAGE: "df_last_page"
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage failures
  }
}

function toNumber(n, fallback = 0) {
  const v = Number(n);
  return Number.isFinite(v) ? v : fallback;
}

function calcQtyTotal(items) {
  return (items || []).reduce((sum, it) => sum + Math.max(0, toNumber(it.qty, 0)), 0);
}

function getCartItems() {
  const items = readJSON(DF_STORAGE.CART_ITEMS, []);
  return Array.isArray(items) ? items.filter(Boolean) : [];
}

function setCartItems(items) {
  const safe = Array.isArray(items) ? items.filter(Boolean) : [];
  writeJSON(DF_STORAGE.CART_ITEMS, safe);
  localStorage.setItem(DF_STORAGE.CART_COUNT, String(calcQtyTotal(safe)));
}

function getWishlistItems() {
  const items = readJSON(DF_STORAGE.WISHLIST_ITEMS, []);
  return Array.isArray(items) ? items.filter(Boolean) : [];
}

function setWishlistItems(items) {
  const safe = Array.isArray(items) ? items.filter(Boolean) : [];
  writeJSON(DF_STORAGE.WISHLIST_ITEMS, safe);
  localStorage.setItem(DF_STORAGE.WISHLIST_COUNT, String(calcQtyTotal(safe)));
}

function ensureHeaderBadge(anchorEl, id) {
  if (!anchorEl) return null;
  let badge = anchorEl.querySelector(`#${id}`);
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "icon-badge";
    badge.id = id;
    badge.hidden = true;
    anchorEl.appendChild(badge);
  }
  return badge;
}

function updateHeaderBadges() {
  const cartA = document.querySelector('a.nav-icon[href$="Cart.html"], a.nav-icon[href$="Shopping_cart.html"], a.nav-icon[href*="Cart.html"], a.nav-icon[href*="Shopping_cart.html"]');
  const wishA = document.querySelector('a.nav-icon[href$="Wishlist.html"], a.nav-icon[href*="Wishlist.html"]');

  const cartBadge = ensureHeaderBadge(cartA, "cartBadge");
  const wishBadge = ensureHeaderBadge(wishA, "wishBadge");

  const cartCount = calcQtyTotal(getCartItems());
  const wishCount = calcQtyTotal(getWishlistItems());

  if (cartBadge) {
    cartBadge.textContent = String(cartCount);
    cartBadge.hidden = cartCount <= 0;
  }
  if (wishBadge) {
    wishBadge.textContent = String(wishCount);
    wishBadge.hidden = wishCount <= 0;
  }
}


function triggerDownload(url, filename = "Furniture_Catalogue.pdf") {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.target = "_blank";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// category dropdrown
(function initCategoryDropdown() {
  const desktopBtn = document.getElementById("categoryBtn");
  const mobileBtn = document.getElementById("categoryBtnMobile");

  document.querySelectorAll(".category-item").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const value = item.dataset.value || "CATEGORY";
      const target = item.dataset.target;

      if (target === "mobile") {
        if (mobileBtn) mobileBtn.textContent = value;
      } else {
        if (desktopBtn) desktopBtn.textContent = value;
      }
    });
  });
})();

// download catalogue
(function initNavDownload() {
  const navDownload = document.getElementById("downloadCatalogNav");
  if (!navDownload) return;

  navDownload.addEventListener("click", (e) => {
    e.preventDefault();
    triggerDownload(CATALOG_URL);
  });
})();

// Pop-Up
(function initCollectionModal() {
  const SEEN_KEY = "df_collection_modal_seen_v1";

  window.addEventListener("load", () => {
    if (localStorage.getItem(SEEN_KEY) === "1") return;

    const modalEl = document.getElementById("collectionModal");
    if (!modalEl || typeof bootstrap === "undefined") return;

    const modal = bootstrap.Modal.getOrCreateInstance(modalEl, {
      backdrop: true,
      keyboard: true
    });

    const downloadBtn = document.getElementById("modalDownloadBtn");
    if (downloadBtn) {
      downloadBtn.addEventListener("click", (e) => {
        e.preventDefault();
        triggerDownload(CATALOG_URL);
        modal.hide();
      });
    }
    localStorage.setItem(SEEN_KEY, "1");

    setTimeout(() => modal.show(), 400);
  });
})();



//  Testimonials (manual carousel + randomized 4–5 stars)
(function initTestimonials() {
  const tTrack = document.getElementById("tTrack");
  const tViewport = document.getElementById("tViewport");
  const btnPrev = document.querySelector(".nav-left");
  const btnNext = document.querySelector(".nav-right");

  if (!tTrack || !tViewport || !btnPrev || !btnNext) return;

  const testimonials = Array.from({ length: 25 }, (_, i) => ({
    rating: Math.floor(4 + Math.random() * 2), // 4 or 5
    quote:
      "“We furnished our entire home with Durable Furniture. Every item was well-made and stylish. Customer support was very helpful.”",
    meta: `— Customer ${i + 1}`
  }));

  function starsMarkup(rating) {
    const filled = "★".repeat(rating);
    const empty = "☆".repeat(Math.max(0, 5 - rating));
    return `<div class="t-stars" aria-label="${rating} out of 5 stars">${filled}${empty}</div>`;
  }

  tTrack.innerHTML = testimonials
    .map(
      (t) => `
      <article class="t-card">
        ${starsMarkup(t.rating)}
        <p class="t-quote">${t.quote}</p>
        <div class="t-meta">${t.meta}</div>
      </article>
    `
    )
    .join("");

  let index = 0;

  function visibleCount() {
    const w = window.innerWidth;
    if (w <= 576) return 1;
    if (w <= 992) return 2;
    return 3;
  }

  function gapSize() {
    const styles = window.getComputedStyle(tTrack);
    const g = parseFloat(styles.columnGap || styles.gap || "14");
    return Number.isFinite(g) ? g : 14;
  }

  function stepSize() {
    const card = tTrack.querySelector(".t-card");
    if (!card) return 0;
    return card.getBoundingClientRect().width + gapSize();
  }

  function clampIndex() {
    const max = Math.max(0, testimonials.length - visibleCount());
    index = Math.max(0, Math.min(index, max));
  }

  function updateTrack() {
    clampIndex();
    const x = -(index * stepSize());
    tTrack.style.transform = `translateX(${x}px)`;
  }

  btnPrev.addEventListener("click", () => {
    index -= 1;
    updateTrack();
  });

  btnNext.addEventListener("click", () => {
    index += 1;
    updateTrack();
  });

  window.addEventListener("resize", updateTrack);

  updateTrack();
})();

// Featured in (auto marquee) — logo placeholders
(function initFeatured() {
  const featuredTrack = document.getElementById("featuredTrack");
  if (!featuredTrack) return;

  const logos = [
    { src: "assets/Dawn-News-Logo-Vector.png", alt: "Featured logo 1" },
    { src: "assets/Daily-Times-1.png", alt: "Featured logo 2" },
    { src: "assets/15533-1686_import.png", alt: "Featured logo 3" },
    { src: "assets/Associated-Press-logo.png", alt: "Featured logo 4" },
    { src: "assets/BBC_News-Logo.wine.png", alt: "Featured logo 5" },
    { src: "assets/The_Express_Tribune_logo.png", alt: "Featured logo 6" }
  ];

  function renderLogos(list) {
    return list
      .map(
        (l) => `
        <div class="logo-box">
          <img src="${l.src}" alt="${l.alt}">
        </div>
      `
      )
      .join("");
  }

  featuredTrack.innerHTML = renderLogos(logos) + renderLogos(logos);

  featuredTrack.addEventListener("mouseenter", () => {
    featuredTrack.style.animationPlayState = "paused";
  });
  featuredTrack.addEventListener("mouseleave", () => {
    featuredTrack.style.animationPlayState = "running";
  });
})();

// Consult form
(function initConsultForm() {
  const form = document.getElementById("consultForm");
  if (!form) return;

  let toast = document.getElementById("consultToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "consultToast";
    toast.className = "consult-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    form.closest(".consult-card")?.appendChild(toast);
  }

  let hideTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const required = Array.from(form.querySelectorAll("[required]"));
    const ok = required.every((i) => String(i.value || "").trim().length > 0);

    if (!ok) {
      showToast("Please fill all fields.");
      return;
    }

    showToast("Please check your email for confirmation.");
    form.reset();
  });
})();

(function initAboutCarousel() {
  const root = document.getElementById("aboutCarousel");
  if (!root) return;

  const left = document.getElementById("aboutCarouselLeft");
  const titleEl = document.getElementById("aboutCarouselTitle");
  const textEl = document.getElementById("aboutCarouselText");
  const dotsWrap = document.getElementById("aboutCarouselDots");

  // to be edited
  const slides = [
    {
      title: "Variety of Designs",
      text:
        "One stop shop for all your home needs!\n" +
        "Furniture for your bedroom, living room, dining room, and even your outdoor space!\n" +
        "Serving something for everyone.",
      img: "assets/slider_1.jpg"
    },
    {
      title: "Crafted for Every Space",
      text:
        "Explore designs that fit modern living—built with durable materials and thoughtful finishes.\n" +
        "From statement pieces to functional essentials, our range adapts to your lifestyle.",
      img: "assets/slider_2.jpg"
    },
    {
      title: "Built with Consistency",
      text:
        "Precision manufacturing and strict quality controls ensure consistency across our collections.\n" +
        "Furniture that remains dependable and timeless.",
      img: "assets/slider_3.jpg"
    }
  ];

  let index = 0;
  let timer = null;

  function setSlide(i) {
    index = (i + slides.length) % slides.length;
    const s = slides[index];

    // start fade out
    left.classList.add("is-fading");
    titleEl.classList.add("is-fading");
    textEl.classList.add("is-fading");
    dotsWrap.classList.add("is-fading");

    window.setTimeout(() => {
      // swap content while hidden
      titleEl.textContent = s.title;
      textEl.textContent = s.text;

      if (s.img && String(s.img).trim()) {
        left.style.setProperty("--slide-img", `url('${s.img}')`);
      } else {
        left.style.setProperty("--slide-img", `url('')`);
      }

      // dots active
      [...dotsWrap.querySelectorAll(".about-dot")].forEach((btn, bi) => {
        btn.classList.toggle("is-active", bi === index);
        btn.setAttribute("aria-current", bi === index ? "true" : "false");
      });

      // fade back in (next frame)
      requestAnimationFrame(() => {
        left.classList.remove("is-fading");
        titleEl.classList.remove("is-fading");
        textEl.classList.remove("is-fading");
        dotsWrap.classList.remove("is-fading");
      });
    }, 180);
  }


  function buildDots() {
    dotsWrap.innerHTML = "";
    slides.forEach((_, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "about-dot" + (i === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", `Go to slide ${i + 1}`);
      btn.addEventListener("click", () => {
        stopAuto();
        setSlide(i);
        startAuto();
      });
      dotsWrap.appendChild(btn);
    });
  }

  function startAuto() {
    stopAuto();
    timer = setInterval(() => setSlide(index + 1), 4500);
  }

  function stopAuto() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  // pause on hover/focus like a normal carousel
  root.addEventListener("mouseenter", stopAuto);
  root.addEventListener("mouseleave", startAuto);
  root.addEventListener("focusin", stopAuto);
  root.addEventListener("focusout", startAuto);

  buildDots();
  setSlide(0);
  startAuto();
})();

// Category Listing
(() => {
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const rafThrottle = (fn) => {
    let raf = 0;
    return (...args) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        fn(...args);
      });
    };
  };

  const isListing = document.body.classList.contains("category-listing-page");
  if (!isListing) return;

  // blur and reveal
  const hero = qs("#categoryHero");
  if (hero) {
    const img = hero.getAttribute("data-hero-img") || "";
    const blurLayer = qs(".hero-img-blur", hero);
    const sharpLayer = qs(".hero-img-sharp", hero);
    const ring = qs(".hero-reveal-ring", hero);

    if (blurLayer) blurLayer.style.backgroundImage = `url("${img}")`;
    if (sharpLayer) sharpLayer.style.backgroundImage = `url("${img}")`;

    const onMove = rafThrottle((e) => {
      const r = hero.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;

      hero.style.setProperty("--mx", `${x}%`);
      hero.style.setProperty("--my", `${y}%`);

      if (ring) {
        ring.style.left = `${e.clientX - r.left}px`;
        ring.style.top = `${e.clientY - r.top}px`;
      }
    });

    hero.addEventListener("mouseenter", () => hero.classList.add("is-hovering"));
    hero.addEventListener("mouseleave", () => hero.classList.remove("is-hovering"));
    hero.addEventListener("mousemove", onMove);
  }

  // subcat
  const subcatRow = qs("#subcatRow");
  if (subcatRow) {
    qsa(".subcat-tile", subcatRow).forEach((btn) => {
      const img = btn.getAttribute("data-bg");
      const thumb = qs(".subcat-thumb", btn);
      if (img && thumb) {
        thumb.style.setProperty("--subcat-img", `url("${img}")`);
        thumb.style.backgroundImage = `linear-gradient(180deg, rgba(0,0,0,.10), rgba(0,0,0,.30)), url("${img}")`;
        thumb.style.backgroundSize = "cover";
        thumb.style.backgroundPosition = "center";
      }
    });
  }

  // products (seating)
  const PRODUCTS = (() => {
    const SUBCATS = ["sofa-chairs", "sofa-sets", "sectionals", "dining", "benches"];
    const BRANDS = [
      "Habitt",
      "Interwood",
      "Durian",
      "Ikea",
      "ChenOne",
      "Dolce Vita Home",
      "Urban Galleria",
      "Poshish",
      "Roco",
      "KalamKaar"
    ];

    // Total inventory cap
    const TOTAL = 250;

    // Guarantees: each subcat has ALL brands
    // 250 / 5 subcats = 50 items per subcat
    const PER_SUBCAT = Math.floor(TOTAL / SUBCATS.length); // 50
    // 50 / 10 brands = 5 items per brand per subcat
    const PER_BRAND_PER_SUBCAT = Math.floor(PER_SUBCAT / BRANDS.length); // 5

    const ADJ = [
      "Olive", "Sand", "Stone", "Walnut", "Ivory", "Charcoal", "Moss", "Taupe", "Mist", "Cedar",
      "Slate", "Cream", "Amber", "Sage", "Clay", "Parchment", "Bronze", "Ash", "Pebble", "Cocoa"
    ];

    const MODEL_BY_SUBCAT = {
      "sofa-chairs": ["Sofa Chair", "Accent Chair", "Lounge Chair", "Arm Chair"],
      "sofa-sets": ["Sofa Set", "2-Seater Sofa", "3-Seater Sofa", "Plush Sofa"],
      "sectionals": ["Island Chair", "Corner Sectional", "Modular Sectional", "Chaise Sectional"],
      "dining": ["Office Chair", "Executive Chair", "Task Chair", "Ergo Chair"],
      "benches": ["Party Chair", "Stool Chair", "Bench Seat", "Ottoman Seat"]
    };

    const SALE_STEPS = [20, 25, 30, 35, 40, 45, 50];
    const start = new Date("2024-01-01T00:00:00Z");
    const DAY = 24 * 60 * 60 * 1000;

    const roundTo = (n, step) => Math.round(n / step) * step;
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

    const products = [];
    let id = 1;

    // Build exactly 50 items per subcat
    // Inside that: 10 brands * 5 items each = 50
    for (let s = 0; s < SUBCATS.length; s++) {
      const subcat = SUBCATS[s];
      const models = MODEL_BY_SUBCAT[subcat] || ["Furniture Item"];

      for (let b = 0; b < BRANDS.length; b++) {
        const brand = BRANDS[b];

        for (let k = 0; k < PER_BRAND_PER_SUBCAT; k++) {
          if (products.length >= TOTAL) break;

          // Deterministic “variation seed”
          const i = products.length; // 0..249

          const adjective = ADJ[(i * 7 + b * 3 + k) % ADJ.length];
          const model = models[(i * 5 + k) % models.length];

          // price in PKR (varied)
          const base = 32000 + ((i * 1879 + s * 6000 + b * 2500 + k * 1400) % 218000);
          const price = roundTo(base, 1000);

          const salePercent = SALE_STEPS[(i + s + b + k) % SALE_STEPS.length];

          // oldPrice only when there is a sale; keeps pricing “correct”
          const oldRaw = price / (1 - salePercent / 100);
          const oldPrice = roundTo(oldRaw, 1000);

          // availability: controlled but realistic distribution
          // roughly ~70/30, and consistent across the full set
          const availability = ((i + b) % 7 === 0 || (i + s) % 11 === 0) ? "out" : "in";

          const dateAdded = new Date(start.getTime() + i * 2 * DAY)
            .toISOString()
            .slice(0, 10);

          const bestSelling = clamp(2500 - ((i * 9) % 2200) + ((k + 1) * 31), 20, 2500);
          const newest = TOTAL - i;
          const popularity = clamp(55 + ((i * 29) % 45), 50, 99);

          const mainImg = `assets/products/p${id}_main.jpg`;
          const altImg = `assets/products/p${id}_alt.jpg`;

          products.push({
            id,
            name: `${adjective} ${model} ${String(id).padStart(3, "0")}`,
            subcat,
            price,
            oldPrice,
            salePercent,
            availability,
            dateAdded,   // YYYY-MM-DD
            bestSelling, // higher = sells more
            brand,
            newest,
            popularity,
            mainImg,
            altImg
          });

          id++;
        }
      }
    }

    return products;
  })();

  // ui ref
  const grid = qs("#productsGrid");
  // Pass selected product to Product.html
  if (grid) {
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest(".choose-btn");
      if (!btn) return;

      const card = btn.closest(".product-card");
      if (!card) return;

      const id = Number(card.getAttribute("data-id"));
      if (!Number.isFinite(id)) return;

      const product = PRODUCTS.find((p) => Number(p.id) === id);
      if (!product) return;

      // breadcrumb context
      const activeLabelEl = document.querySelector("#subcatRow .subcat-tile.is-active .subcat-label");
      const subcatLabel = activeLabelEl ? activeLabelEl.textContent.trim() : "Seating";

      localStorage.setItem("DF_LAST_LISTING_URL", window.location.href);
      localStorage.setItem("DF_PRODUCT_BREADCRUMB", JSON.stringify({
        level1: "Seating",
        level2: subcatLabel
      }));

      // store exact product
      localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(product));

      window.location.href = "Product.html";
    });
  }

  const sortSel = qs("#sortSelect");
  const pageSizeSel = qs("#perPageSelect");
  const loadMoreBtn = qs("#loadMoreBtn");

  const brandList = qs("#brandList");
  const applyBtn = qs("#applyFilters");
  const priceMin = qs("#priceMin");
  const priceMax = qs("#priceMax");
  const priceMinBox = qs("#priceMinBox");
  const priceMaxBox = qs("#priceMaxBox");

  const chkAvail = qsa(".availability-check");
  const countIn = qs("#countIn");
  const countOut = qs("#countOut");

  const viewToggle = qs("#viewToggle");

  // State
  let selectedBrands = new Set();
  let selectedAvail = new Set(["in", "out"]);
  let activeSubcat = "sofa-chairs";
  let visibleCount = 12;


  // Helpers
  const MAX_PER_CATEGORY = 250;

  const getPageSize = () => {
    const n = Number(pageSizeSel?.value || 12);
    return Number.isFinite(n) ? n : 12;
  };


  const getDateScore = (p) => {
    if (p.dateAdded) {
      const t = new Date(p.dateAdded).getTime();
      return Number.isFinite(t) ? t : 0;
    }
    if (p.createdAt) {
      const t = new Date(p.createdAt).getTime();
      return Number.isFinite(t) ? t : 0;
    }
    // fallback: treat larger `newest` as newer
    return Number(p.newest || 0);
  };

  const getBestSellingScore = (p) => {
    if (Number.isFinite(Number(p.bestSelling))) return Number(p.bestSelling);
    if (Number.isFinite(Number(p.sales))) return Number(p.sales);
    return Number(p.popularity || 0);
  };


  const money = (n) => {
    try {
      return `PKR ${Number(n).toLocaleString("en-PK")}`;
    } catch {
      return `PKR ${n}`;
    }
  };

  const uniq = (arr) => Array.from(new Set(arr));

  const getPriceRange = () => {
    const min = Math.min(+priceMin.value, +priceMax.value);
    const max = Math.max(+priceMin.value, +priceMax.value);
    return { min, max };
  };

  const syncPriceUI = () => {
    if (!priceMin || !priceMax) return;
    const { min, max } = getPriceRange();
    if (priceMinBox) priceMinBox.textContent = money(min);
    if (priceMaxBox) priceMaxBox.textContent = money(max);
  };

  const getFiltered = () => {
    const { min, max } = getPriceRange();

    let items = PRODUCTS.slice();

    // Availability
    items = items.filter((p) => selectedAvail.has(p.availability));

    // Brand
    if (selectedBrands.size) {
      items = items.filter((p) => selectedBrands.has(p.brand));
    }

    // Price
    items = items.filter((p) => p.price >= min && p.price <= max);


    // Subcategory
    items = items.filter((p) => p.subcat === activeSubcat);
    return items;
  };

  const applySort = (items) => {
    const mode = sortSel ? sortSel.value : "featured";
    const out = items.slice();

    switch (mode) {
      case "best-selling":
        out.sort((a, b) => getBestSellingScore(b) - getBestSellingScore(a));
        break;

      case "price-asc":
        out.sort((a, b) => a.price - b.price);
        break;

      case "price-desc":
        out.sort((a, b) => b.price - a.price);
        break;

      case "name-asc":
        out.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "name-desc":
        out.sort((a, b) => b.name.localeCompare(a.name));
        break;

      case "date-old-new":
        out.sort((a, b) => getDateScore(a) - getDateScore(b));
        break;

      case "date-new-old":
        out.sort((a, b) => getDateScore(b) - getDateScore(a));
        break;

      case "featured":
      default:
        // keep original order (Featured)
        break;
    }

    return out;
  };


  const updateAvailCounts = () => {
    const base = getFiltered();
    const { min, max } = getPriceRange();
    const baseNoAvail = PRODUCTS.slice().filter((p) => {
      if (p.subcat !== activeSubcat) return false;
      if (selectedBrands.size && !selectedBrands.has(p.brand)) return false;
      if (p.price < min || p.price > max) return false;
      return true;
    });


    const inCount = baseNoAvail.filter((p) => p.availability === "in").length;
    const outCount = baseNoAvail.filter((p) => p.availability === "out").length;

    if (countIn) countIn.textContent = `(${inCount})`;
    if (countOut) countOut.textContent = `(${outCount})`;
    return base;
  };

  const render = () => {
    if (!grid) return;

    const base = updateAvailCounts();
    const sorted = applySort(base);

    const cappedVisible = Math.min(visibleCount, MAX_PER_CATEGORY, sorted.length);
    const show = sorted.slice(0, cappedVisible);
    grid.innerHTML = show.map(renderCard).join("");

    if (loadMoreBtn) {
      loadMoreBtn.style.display = cappedVisible < Math.min(sorted.length, MAX_PER_CATEGORY)
        ? "inline-flex"
        : "none";
    }
  };


  const renderCard = (p) => {
    //mainImg + altImg
    const main = p.mainImg || "";
    const alt = p.altImg || main;

    const oldPrice = p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span>` : "";
    const newPrice = `<span class="new">${money(p.price)}</span>`;

    const salePct = Number(p.salePercent || 0);
    const badge = `<div class="sale-badge">Sale ${salePct}%</div>`;


    return `
      <article class="product-card" data-id="${p.id}">
        <div class="product-media" data-main="${main}" data-alt="${alt}">
          ${badge}
          <div class="img-main" style="background-image:url('${main}')"></div>
          <div class="img-alt" style="background-image:url('${alt}')"></div>
        </div>

        <div class="pmeta">
          <h3 class="pname">${p.name}</h3>
          <div class="pprice">${oldPrice}${newPrice}</div>

          <div class="pcta">
            <button class="choose-btn" type="button">CHOOSE OPTIONS</button>
            <button class="quickby-btn" type="button">QUICK BUY</button>
          </div>
        </div>        
      </article>
    `;
  };

  // Brand Lists
  const initBrands = () => {
    if (!brandList) return;

    const BRAND_OPTIONS = [
      "Habitt",
      "Interwood",
      "Durian",
      "Ikea",
      "ChenOne",
      "Dolce Vita Home",
      "Urban Galleria",
      "Poshish",
      "Roco",
      "KalamKaar"
    ];

    brandList.innerHTML = BRAND_OPTIONS
      .map((b) => {
        const id = `brand_${b.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}`;
        return `
        <label class="check-row">
          <input type="checkbox" class="brand-check" value="${b}" id="${id}" />
          ${b}
        </label>
      `;
      })
      .join("");

    qsa(".brand-check", brandList).forEach((cb) => {
      cb.addEventListener("change", () => {
        const val = cb.value;
        if (cb.checked) selectedBrands.add(val);
        else selectedBrands.delete(val);

        visibleCount = Number(pageSizeSel?.value || 12);
        render();
      });
    });
  };


  // availibility
  const initAvailability = () => {
    chkAvail.forEach((cb) => {
      cb.addEventListener("change", () => {
        if (cb.checked) selectedAvail.add(cb.value);
        else selectedAvail.delete(cb.value);

        // if user unchecks both, keep at least one (fallback to checked one)
        if (selectedAvail.size === 0) {
          cb.checked = true;
          selectedAvail.add(cb.value);
        }

        visibleCount = Number(pageSizeSel?.value || 12);
        render();
      });
    });
  };


  // Price + Apply
  const initPrice = () => {
    if (!priceMin || !priceMax) return;

    const onSlide = () => {
      if (+priceMin.value > +priceMax.value) {
        const t = priceMin.value;
        priceMin.value = priceMax.value;
        priceMax.value = t;
      }
      syncPriceUI();
    };

    priceMin.addEventListener("input", onSlide);
    priceMax.addEventListener("input", onSlide);
    syncPriceUI();

    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        visibleCount = Number(pageSizeSel?.value || 12);
        render();
      });
    }
  };

  // Sort + Page size
  const initSortAndSize = () => {
    if (sortSel) {
      sortSel.addEventListener("change", () => {
        visibleCount = getPageSize();
        render();
      });
    }

    if (pageSizeSel) {
      pageSizeSel.addEventListener("change", () => {
        visibleCount = getPageSize();
        render();
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        const step = getPageSize();
        visibleCount = Math.min(visibleCount + step, MAX_PER_CATEGORY);
        render();
      });
    }
  };

  const initViewToggles = () => {
    if (!viewToggle || !grid) return;

    qsa(".view-btn", viewToggle).forEach((btn) => {
      btn.addEventListener("click", () => {
        qsa(".view-btn", viewToggle).forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        const cols = btn.getAttribute("data-cols") || "3";
        grid.classList.remove("view-1", "view-2", "view-3");
        grid.classList.add(`view-${cols}`);
      });
    });
  };

  const initFilterCollapse = () => {
    qsa("[data-filter-toggle]").forEach((btn) => {
      const card = btn.closest(".filter-card");
      if (!card) return;

      btn.addEventListener("click", () => {
        card.classList.toggle("is-collapsed");
      });
    });
  };

  // subcat selection
  const initSubcats = () => {
    if (!subcatRow) return;
    const defaultBtn =
      qs(".subcat-tile.is-active", subcatRow) || qs(".subcat-tile", subcatRow);
    if (defaultBtn) {
      qsa(".subcat-tile", subcatRow).forEach((b) => b.classList.remove("is-active"));
      defaultBtn.classList.add("is-active");
      activeSubcat = defaultBtn.getAttribute("data-subcat") || activeSubcat;
    }

    subcatRow.addEventListener("pointerdown", (e) => {
      const btn = e.target.closest(".subcat-tile");
      if (!btn || !subcatRow.contains(btn)) return;
      qsa(".subcat-tile", subcatRow).forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      activeSubcat = btn.getAttribute("data-subcat") || activeSubcat;
      visibleCount = Number(pageSizeSel?.value || 12);
      render();
    });
  };


  initBrands();
  initAvailability();
  initPrice();
  initSortAndSize();
  initViewToggles();
  initFilterCollapse();
  initSubcats();
  visibleCount = getPageSize();
  render();


  //  WISHLIST + SHOPPING CART (UI + storage)
  (() => {
    const CART_KEY = "df_cart_v1";
    const WISHLIST_KEY = "df_wishlist_v1";
    const LAST_BROWSE_KEY = "df_last_browse_url_v1";
    const PRODUCTS_CACHE_KEY = "df_products_cache_v1"; // optional (if you ever decide to cache PRODUCTS later)

    const qs = (s, r = document) => r.querySelector(s);

    const safeParse = (v, fallback) => {
      try { return JSON.parse(v); } catch { return fallback; }
    };
    const readStore = (key, fallback) => safeParse(localStorage.getItem(key), fallback);
    const writeStore = (key, val) => localStorage.setItem(key, JSON.stringify(val));

    const moneyRs = (n) => {
      const num = Number(n || 0);
      return `Rs. ${num.toLocaleString("en-PK")}`;
    };

    const getCart = () => readStore(CART_KEY, { items: {} });
    const setCart = (cart) => writeStore(CART_KEY, cart);

    const getWishlist = () => readStore(WISHLIST_KEY, { items: {} });
    const setWishlist = (wl) => writeStore(WISHLIST_KEY, wl);

    const sumQty = (obj) =>
      Object.values(obj?.items || {}).reduce((a, it) => a + (Number(it.qty) || 0), 0);

    const getProductsCache = () => readStore(PRODUCTS_CACHE_KEY, []);
    const getProductById = (id) => {
      const list = getProductsCache();
      const found = Array.isArray(list) ? list.find((p) => Number(p.id) === Number(id)) : null;
      return found || null;
    };

    // Ensures a usable item object even if cache is not available yet.
    const ensureItemData = (id, existing = {}) => {
      const p = getProductById(id);
      return {
        id: Number(id),
        qty: Number(existing.qty) || 1,

        // Prefer stored snapshot (if present), else cache lookup, else placeholders
        name: existing.name || p?.name || `Product ${String(id).padStart(3, "0")}`,
        price: Number(existing.price ?? p?.price ?? 0),
        mainImg: existing.mainImg || p?.mainImg || "assets/products/placeholder.jpg",
        availability: existing.availability || p?.availability || "out"
      };
    };

    const addToCart = (id, qty = 1, snapshot = null) => {
      const cart = getCart();
      const key = String(id);
      const current = cart.items[key] || {};
      const base = ensureItemData(id, snapshot || current);
      base.qty = (Number(current.qty) || 0) + Number(qty || 0);
      cart.items[key] = base;
      setCart(cart);
      updateHeaderBadges();
    };

    const addToWishlist = (id, qty = 1, snapshot = null) => {
      const wl = getWishlist();
      const key = String(id);
      const current = wl.items[key] || {};
      const base = ensureItemData(id, snapshot || current);
      base.qty = (Number(current.qty) || 0) + Number(qty || 0);
      wl.items[key] = base;
      setWishlist(wl);
      updateHeaderBadges();
    };

    const removeFromCart = (id) => {
      const cart = getCart();
      delete cart.items[String(id)];
      setCart(cart);
      updateHeaderBadges();
    };

    const removeFromWishlist = (id) => {
      const wl = getWishlist();
      delete wl.items[String(id)];
      setWishlist(wl);
      updateHeaderBadges();
    };

    const setCartQty = (id, qty) => {
      const cart = getCart();
      const key = String(id);
      if (!cart.items[key]) return;
      const q = Number(qty || 0);
      if (q <= 0) {
        delete cart.items[key];
      } else {
        cart.items[key].qty = q;
      }
      setCart(cart);
      updateHeaderBadges();
    };

    const setWishlistQty = (id, qty) => {
      const wl = getWishlist();
      const key = String(id);
      if (!wl.items[key]) return;
      const q = Number(qty || 0);
      if (q <= 0) {
        delete wl.items[key];
      } else {
        wl.items[key].qty = q;
      }
      setWishlist(wl);
      updateHeaderBadges();
    };

    const updateHeaderBadges = () => {
      const cartCount = sumQty(getCart());
      const wishCount = sumQty(getWishlist());

      const cartBadge = qs("#cartCountBadge");
      const wishBadge = qs("#wishlistCountBadge");

      if (cartBadge) {
        cartBadge.textContent = String(cartCount);
        cartBadge.style.display = cartCount > 0 ? "inline-flex" : "none";
      }
      if (wishBadge) {
        wishBadge.textContent = String(wishCount);
        wishBadge.style.display = wishCount > 0 ? "inline-flex" : "none";
      }
    };

    // Store last “shopping” page so Continue Shopping goes back.
    const trackLastBrowse = () => {
      const isWishlist = document.body.classList.contains("wishlist-page");
      const isCart = document.body.classList.contains("cart-page");
      if (isWishlist || isCart) return;

      // Don’t overwrite with hash-only changes
      try {
        localStorage.setItem(LAST_BROWSE_KEY, window.location.href);
      } catch { }
    };

    const goBackToBrowse = () => {
      const url = localStorage.getItem(LAST_BROWSE_KEY) || "Seating.html";
      window.location.href = url;
    };

    // WISHLIST
    const renderWishlist = () => {
      const emptyEl = qs("#wishlistEmpty");
      const tableWrap = qs("#wishlistTableWrap");
      const rowsEl = qs("#wishlistRows");
      if (!emptyEl || !tableWrap || !rowsEl) return;

      const wl = getWishlist();
      const items = Object.values(wl.items || {});

      if (!items.length) {
        emptyEl.style.display = "block";
        tableWrap.style.display = "none";
        rowsEl.innerHTML = "";
        return;
      }

      emptyEl.style.display = "none";
      tableWrap.style.display = "block";

      rowsEl.innerHTML = items
        .map((it) => {
          const stockText = (it.availability === "in") ? "In Stock" : "Out of Stock";
          const canAdd = (it.availability === "in");

          return `
          <div class="df-row" data-id="${it.id}">
            <div class="d-flex align-items-center gap-3">
              <button class="remove-x" type="button" data-act="remove" aria-label="Remove">×</button>
              <img class="df-thumb" src="${it.mainImg}" alt="" />
              <div class="df-name">${it.name}</div>
            </div>

            <div class="df-price">${moneyRs(it.price)}</div>

            <div class="df-qty" data-role="qty">
              <button type="button" data-act="dec" aria-label="Decrease">−</button>
              <span class="df-qty-val">${it.qty}</span>
              <button type="button" data-act="inc" aria-label="Increase">+</button>
            </div>

            <div class="df-stock">${stockText}</div>

            <div>
              <button
                type="button"
                class="df-action-btn ${canAdd ? "" : "is-disabled"}"
                data-act="addToCart"
                ${canAdd ? "" : "disabled"}
              >
                ADD TO CART
              </button>
            </div>
          </div>
        `;
        })
        .join("");
    };

    const bindWishlistEvents = () => {
      const rowsEl = qs("#wishlistRows");
      const cont = qs("#continueShoppingWishlist");
      if (cont) cont.addEventListener("click", (e) => { e.preventDefault(); goBackToBrowse(); });

      if (!rowsEl) return;

      rowsEl.addEventListener("click", (e) => {
        const row = e.target.closest(".df-row");
        if (!row) return;

        const id = Number(row.getAttribute("data-id"));
        const act = e.target?.getAttribute("data-act");
        if (!act) return;

        const wl = getWishlist();
        const key = String(id);
        const current = wl.items[key];
        if (!current) return;

        if (act === "remove") {
          removeFromWishlist(id);
          renderWishlist();
          return;
        }

        if (act === "inc") {
          setWishlistQty(id, (Number(current.qty) || 0) + 1);
          renderWishlist();
          return;
        }

        if (act === "dec") {
          setWishlistQty(id, (Number(current.qty) || 0) - 1); // 0 removes
          renderWishlist();
          return;
        }

        if (act === "addToCart") {
          // Only allowed if in stock (button disabled otherwise)
          if (current.availability !== "in") return;

          // Add qty to cart (standard wishlist behavior: does not auto-remove)
          addToCart(id, Number(current.qty) || 1, current);
          updateHeaderBadges();
        }
      });
    };


    // Cart PAGE
    const calcCartSubtotal = () => {
      const cart = getCart();
      const items = Object.values(cart.items || {});
      return items.reduce((sum, it) => sum + (Number(it.price) || 0) * (Number(it.qty) || 0), 0);
    };

    const renderCart = () => {
      const emptyEl = qs("#cartEmpty");
      const tableWrap = qs("#cartTableWrap");
      const rowsEl = qs("#cartRows");
      const subtotalEl = qs("#cartSubtotal");
      if (!emptyEl || !tableWrap || !rowsEl) return;

      const cart = getCart();
      const items = Object.values(cart.items || {});

      if (!items.length) {
        emptyEl.style.display = "block";
        tableWrap.style.display = "none";
        rowsEl.innerHTML = "";
        if (subtotalEl) subtotalEl.textContent = moneyRs(0);
        updateCouponUI(0);
        return;
      }

      emptyEl.style.display = "none";
      tableWrap.style.display = "block";

      rowsEl.innerHTML = items
        .map((it) => {
          const lineTotal = (Number(it.price) || 0) * (Number(it.qty) || 0);
          return `
          <div class="df-row df-cart-head" data-id="${it.id}">
            <div class="d-flex align-items-center gap-3">
              <button class="remove-x" type="button" data-act="remove" aria-label="Remove">×</button>
              <img class="df-thumb" src="${it.mainImg}" alt="" />
              <div class="df-name">${it.name}</div>
            </div>

            <div class="df-qty" data-role="qty">
              <button type="button" data-act="dec" aria-label="Decrease">−</button>
              <span class="df-qty-val">${it.qty}</span>
              <button type="button" data-act="inc" aria-label="Increase">+</button>
            </div>

            <div class="df-total">${moneyRs(lineTotal)}</div>
          </div>
        `;
        })
        .join("");

      const subtotal = calcCartSubtotal();
      if (subtotalEl) subtotalEl.textContent = moneyRs(subtotal);
      updateCouponUI(subtotal);
    };

    const bindCartEvents = () => {
      const rowsEl = qs("#cartRows");
      const cont = qs("#continueShoppingCart");
      if (cont) cont.addEventListener("click", (e) => { e.preventDefault(); goBackToBrowse(); });

      if (!rowsEl) return;

      rowsEl.addEventListener("click", (e) => {
        const row = e.target.closest(".df-row");
        if (!row) return;

        const id = Number(row.getAttribute("data-id"));
        const act = e.target?.getAttribute("data-act");
        if (!act) return;

        const cart = getCart();
        const key = String(id);
        const current = cart.items[key];
        if (!current) return;

        if (act === "remove") {
          removeFromCart(id);
          renderCart();
          return;
        }

        if (act === "inc") {
          setCartQty(id, (Number(current.qty) || 0) + 1);
          renderCart();
          return;
        }

        if (act === "dec") {
          setCartQty(id, (Number(current.qty) || 0) - 1); // 0 removes
          renderCart();
          return;
        }
      });
    };

    // CouPON BANNER IN CART
    const TARGET = 25000;

    const updateCouponUI = (subtotal) => {
      const fill = qs("#couponProgressFill");
      const msg = qs("#couponMsg");
      const copyBtn = qs("#couponCopyBtn");
      const codeEl = qs("#couponCode");

      if (!fill || !msg || !copyBtn || !codeEl) return;

      const pct = Math.max(0, Math.min(100, (subtotal / TARGET) * 100));
      fill.style.width = `${pct}%`;

      const remaining = Math.max(0, TARGET - subtotal);

      if (subtotal >= TARGET) {
        msg.textContent = "You unlocked an EXTRA 2% OFF!.";
        copyBtn.disabled = false;
        copyBtn.classList.add("is-ready");
      } else {
        msg.textContent = `Spend ${moneyRs(remaining)} more to unlock an EXTRA 2% OFF!.`;
        copyBtn.disabled = true;
        copyBtn.classList.remove("is-ready");
        copyBtn.textContent = "Copy code";
      }
    };

    const bindCouponCopy = () => {
      const copyBtn = qs("#couponCopyBtn");
      const codeEl = qs("#couponCode");
      if (!copyBtn || !codeEl) return;

      copyBtn.addEventListener("click", async () => {
        if (copyBtn.disabled) return;
        const code = (codeEl.textContent || "").trim();
        if (!code) return;

        try {
          await navigator.clipboard.writeText(code);
          copyBtn.textContent = "Code copied";
          setTimeout(() => {
            if (!copyBtn.disabled) copyBtn.textContent = "Copy code";
          }, 1400);
        } catch {
          // fallback
          const ta = document.createElement("textarea");
          ta.value = code;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();

          copyBtn.textContent = "Code copied";
          setTimeout(() => {
            if (!copyBtn.disabled) copyBtn.textContent = "Copy code";
          }, 1400);
        }
      });
    };


    document.addEventListener("DOMContentLoaded", () => {
      trackLastBrowse();
      updateHeaderBadges();

      const isWishlist = document.body.classList.contains("wishlist-page");
      const isCart = document.body.classList.contains("cart-page");

      if (isWishlist) {
        renderWishlist();
        bindWishlistEvents();
      }

      if (isCart) {
        renderCart();
        bindCartEvents();
        bindCouponCopy();
      }
    });

    // keep badges/pages in sync if multiple tabs are open
    window.addEventListener("storage", (e) => {
      if (![CART_KEY, WISHLIST_KEY].includes(e.key)) return;
      updateHeaderBadges();

      if (document.body.classList.contains("wishlist-page")) renderWishlist();
      if (document.body.classList.contains("cart-page")) renderCart();
    });

    // --- CHOOSE OPTIONS → send exact product to Product.html
    if (grid) {
      grid.addEventListener("click", (e) => {
        const btn = e.target.closest(".choose-btn");
        if (!btn) return;

        const card = btn.closest(".product-card");
        if (!card) return;

        const id = Number(card.getAttribute("data-id"));
        const product = PRODUCTS.find((p) => Number(p.id) === id);
        if (!product) return;

        // Save where user came from (for "continue shopping" / breadcrumb back)
        localStorage.setItem("DF_LAST_LISTING_URL", window.location.href);

        // Save breadcrumb context (optional but useful)
        const activeLabelEl = document.querySelector("#subcatRow .subcat-tile.is-active .subcat-label");
        const subcatLabel = activeLabelEl ? activeLabelEl.textContent.trim() : "Seating";
        localStorage.setItem(
          "DF_PRODUCT_BREADCRUMB",
          JSON.stringify({ level1: "Home", level2: subcatLabel })
        );

        // Save the product
        localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(product));

        // Go to product page
        window.location.href = "Product.html";
      });
    }

    // Expose helpers (optional) for later integration from product pages
    window.DFStore = {
      addToCart,
      addToWishlist,
      getCart,
      getWishlist,
      setCart,
      setWishlist
    };
  })();


})();

(function initProductPageGlobal() {
  if (!document.body.classList.contains("product-page")) return;

  const $ = (s) => document.querySelector(s);

  const productTitle = $("#productTitle");
  const productBrand = $("#productBrand");
  const productPrice = $("#productPrice");
  const productOld = $("#productOld");
  const saleTag = $("#saleTag");
  const mainImg = $("#mainImg");
  const crumbPrev = $("#crumbPrev");
  const crumbCat = $("#crumbCat");
  const crumbName = $("#crumbName");

  const thumbBtns = Array.from(document.querySelectorAll(".thumb-btn"));
  const thumbNext = $("#thumbNext");

  const money = (n) => `Rs. ${Number(n).toLocaleString("en-PK")}`;

  let selected = null;
  try { selected = JSON.parse(localStorage.getItem("DF_SELECTED_PRODUCT") || "null"); } catch { }
  let bc = null;
  try { bc = JSON.parse(localStorage.getItem("DF_PRODUCT_BREADCRUMB") || "null"); } catch { }

  if (!selected) return;

  const lastUrl = localStorage.getItem("DF_LAST_LISTING_URL") || "Seating.html";
  if (crumbPrev) crumbPrev.href = lastUrl;

  if (crumbCat) crumbCat.textContent = bc?.level2 || "Seating";
  if (crumbName) crumbName.textContent = selected.name || "Product";

  if (productTitle) productTitle.textContent = selected.name || "Product";
  if (productBrand) productBrand.textContent = selected.brand || "-";
  if (productPrice) productPrice.textContent = money(selected.price || 0);

  const hasOld = Number.isFinite(Number(selected.oldPrice)) && Number(selected.oldPrice) > Number(selected.price || 0);
  if (productOld) {
    if (hasOld) {
      productOld.style.display = "";
      productOld.textContent = money(selected.oldPrice);
    } else {
      productOld.style.display = "none";
    }
  }

  const sp = Number(selected.salePercent || 0);
  if (saleTag) {
    if (sp > 0) {
      saleTag.style.display = "";
      saleTag.textContent = `Sale ${sp}%`;
    } else {
      saleTag.style.display = "none";
    }
  }

  // --- Images
  const imgs = [
    selected.mainImg || "assets/placeholder.jpg",
    selected.altImg || selected.mainImg || "assets/placeholder.jpg",
    selected.mainImg || "assets/placeholder.jpg",
    selected.altImg || selected.mainImg || "assets/placeholder.jpg"
  ];

  let activeIndex = 0;

  const setActiveThumb = (i) => {
    if (!thumbBtns.length) return;

    activeIndex = Math.max(0, Math.min(i, thumbBtns.length - 1));

    thumbBtns.forEach((b, idx) => b.classList.toggle("is-active", idx === activeIndex));

    if (mainImg) mainImg.src = imgs[activeIndex % imgs.length];
  };

  // Main image initial
  setActiveThumb(0);

  // Thumbnails: set src + click
  thumbBtns.forEach((btn, i) => {
    const img = btn.querySelector("img");
    if (img) img.src = imgs[i % imgs.length];

    btn.addEventListener("click", () => setActiveThumb(i));
  });

  // Next button cycles selection (and border)
  if (thumbNext && thumbBtns.length) {
    thumbNext.addEventListener("click", () => {
      setActiveThumb((activeIndex + 1) % thumbBtns.length);
    });
  }


  // Size + Qty + Add to Cart/Wishlist (Product page)
  const sizeLabel = $("#sizeLabel");
  const sizePills = Array.from(document.querySelectorAll(".size-pill"));

  const qtyMinus = $("#qtyMinus");
  const qtyPlus = $("#qtyPlus");
  const qtyVal = $("#qtyVal");

  let currentSize =
    selected?.selectedSize ||
    sizePills.find((b) => b.classList.contains("is-active"))?.dataset.size ||
    sizePills[0]?.dataset.size ||
    "Queen Size";

  let qty = Math.max(1, Number(selected?.selectedQty || 1));

  // Apply initial UI state
  function paintSizeUI() {
    if (sizeLabel) sizeLabel.textContent = currentSize;

    sizePills.forEach((b) => {
      b.classList.toggle("is-active", b.dataset.size === currentSize);
      b.setAttribute("aria-pressed", b.dataset.size === currentSize ? "true" : "false");
    });
  }
  function paintQtyUI() {
    if (qtyVal) qtyVal.textContent = String(qty);
    if (qtyMinus) qtyMinus.disabled = qty <= 1;
  }

  paintSizeUI();
  paintQtyUI();

  // Size pill clicks
  sizePills.forEach((btn) => {
    btn.addEventListener("click", () => {
      const s = btn.dataset.size;
      if (!s) return;

      currentSize = s;
      // persist on the selected product so reload keeps it
      selected.selectedSize = currentSize;
      try { localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(selected)); } catch { }

      paintSizeUI();
    });
  });

  // Qty stepper
  if (qtyMinus) {
    qtyMinus.addEventListener("click", () => {
      qty = Math.max(1, qty - 1);
      selected.selectedQty = qty;
      try { localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(selected)); } catch { }
      paintQtyUI();
    });
  }
  if (qtyPlus) {
    qtyPlus.addEventListener("click", () => {
      qty = Math.min(99, qty + 1); // cap is optional
      selected.selectedQty = qty;
      try { localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(selected)); } catch { }
      paintQtyUI();
    });
  }

  // --- Store into cart/wishlist objects (df_cart_v1 / df_wishlist_v1)
  const CART_KEY = "df_cart_v1";
  const WISHLIST_KEY = "df_wishlist_v1";

  const safeParse = (v, fallback) => {
    try { return JSON.parse(v); } catch { return fallback; }
  };

  const readStore = (key, fallback) => safeParse(localStorage.getItem(key), fallback);
  const writeStore = (key, val) => localStorage.setItem(key, JSON.stringify(val));

  const sumQty = (obj) =>
    Object.values(obj?.items || {}).reduce((a, it) => a + (Number(it.qty) || 0), 0);

  function updateHeaderCounts() {
    const cart = readStore(CART_KEY, { items: {} });
    const wl = readStore(WISHLIST_KEY, { items: {} });

    const cartBadge = document.querySelector("[data-cart-count]");
    const wishBadge = document.querySelector("[data-wishlist-count]");

    const cartCount = sumQty(cart);
    const wishCount = sumQty(wl);

    if (cartBadge) {
      cartBadge.textContent = String(cartCount);
      cartBadge.hidden = cartCount <= 0;
    }
    if (wishBadge) {
      wishBadge.textContent = String(wishCount);
      wishBadge.hidden = wishCount <= 0;
    }
  }

  function addItemToStore(keyName) {
    const store = readStore(keyName, { items: {} });

    // Use id+size as unique line item so different sizes don’t merge
    const lineKey = `${selected.id}__${currentSize}`;

    const existing = store.items[lineKey] || {};
    const addQty = Math.max(1, Number(qty) || 1);

    store.items[lineKey] = {
      id: Number(selected.id),
      size: currentSize,              // ✅ stored size
      qty: (Number(existing.qty) || 0) + addQty,
      name: selected.name || `Product ${selected.id}`,
      price: Number(selected.price) || 0,
      mainImg: selected.mainImg || "assets/placeholder.jpg",
      availability: selected.availability || "in",
      brand: selected.brand || ""
    };

    writeStore(keyName, store);
    updateHeaderCounts();
  }

  // Add to cart
  const addToCartBtn = $("#addToCartBtn");
  if (addToCartBtn) {
    addToCartBtn.addEventListener("click", () => {
      addItemToStore(CART_KEY);
    });
  }

  // Add to wishlist
  const addToWishlistBtn = $("#addToWishlistBtn");
  if (addToWishlistBtn) {
    addToWishlistBtn.addEventListener("click", () => {
      addItemToStore(WISHLIST_KEY);
    });
  }

  // Optional: quick checkout → cart page
  const quickCheckoutBtn = $("#quickCheckoutBtn");
  if (quickCheckoutBtn) {
    quickCheckoutBtn.addEventListener("click", () => {
      addItemToStore(CART_KEY);
      window.location.href = "Shopping_Cart.html";
    });
  }

  // Make sure badges are correct on load
  updateHeaderCounts();

  // Product tabs
  const tabPanel = $("#tabPanel");
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));

  const renderTab = (key) => {
    if (!tabPanel) return;
    tabBtns.forEach((b) => {
      const on = (b.dataset.tab === key);
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });

    const descHTML = `
      <div>
        <p class="mb-2">
          A premium, durable piece designed for everyday comfort with a calm, earthy aesthetic.
          Built for long-term use with reliable structure and easy-care materials.
        </p>
        <ul class="mb-0">
          <li>Comfort-first seating with supportive foam</li>
          <li>Sturdy frame engineered for daily use</li>
          <li>Neutral tones that suit modern interiors</li>
        </ul>
      </div>
    `;

    const featuresHTML = `
      <div>
        <div class="table-responsive">
          <table class="table table-sm align-middle mb-3">
            <thead>
              <tr>
                <th>Feature</th>
                <th>Standard</th>
                <th>Premium</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Frame</td><td>Engineered wood</td><td>Hardwood</td></tr>
              <tr><td>Foam</td><td>Medium density</td><td>High density</td></tr>
              <tr><td>Fabric</td><td>Poly blend</td><td>Performance fabric</td></tr>
              <tr><td>Warranty</td><td>6 months</td><td>12 months</td></tr>
            </tbody>
          </table>
        </div>

        <div class="tab-tools">
          <a class="btn-doc text-decoration-none"
             href="assets/Product_Features.docx"
             download="Product_Features.docx">
             Download Word Doc
          </a>
        </div>
      </div>
    `;

    const deliveryHTML = `
      <div class="table-responsive">
        <table class="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th>City</th>
              <th>0–20 kg</th>
              <th>21–50 kg</th>
              <th>51–100 kg</th>
              <th>101–200 kg</th>
              <th>200+ kg</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Karachi</td><td>Rs. 800</td><td>Rs. 1,500</td><td>Rs. 2,500</td><td>Rs. 3,800</td><td>Rs. 5,500</td></tr>
            <tr><td>Lahore</td><td>Rs. 1,000</td><td>Rs. 1,800</td><td>Rs. 2,900</td><td>Rs. 4,200</td><td>Rs. 6,000</td></tr>
            <tr><td>Islamabad</td><td>Rs. 1,050</td><td>Rs. 1,900</td><td>Rs. 3,100</td><td>Rs. 4,600</td><td>Rs. 6,400</td></tr>
            <tr><td>Faisalabad</td><td>Rs. 1,050</td><td>Rs. 1,900</td><td>Rs. 3,000</td><td>Rs. 4,400</td><td>Rs. 6,200</td></tr>
            <tr><td>Other Cities</td><td>Rs. 1,200</td><td>Rs. 2,200</td><td>Rs. 3,600</td><td>Rs. 5,200</td><td>Rs. 7,500</td></tr>
          </tbody>
        </table>
      </div>
    `;

    const shippingHTML = `
      <div>
        <ul class="mb-0">
          <li><strong>Dispatch:</strong> Usually within 2–5 working days (depending on stock).</li>
          <li><strong>Delivery:</strong> Standard deliveries are scheduled via call/SMS confirmation.</li>
          <li><strong>Returns:</strong> Report damage within 48 hours of delivery for claim eligibility.</li>
          <li><strong>Exchanges:</strong> Allowed for manufacturing defects (inspection required).</li>
          <li><strong>Refunds:</strong> Processed after item inspection and approval.</li>
        </ul>
      </div>
    `;

    const map = {
      desc: descHTML,
      features: featuresHTML,
      delivery: deliveryHTML,
      shipping: shippingHTML
    };

    tabPanel.innerHTML = map[key] || descHTML;
  };

  /* =========================
   PRODUCT PAGE — Dummy Reviews (4)
   Put this INSIDE your existing initProductPage() (Product.html)
   after you set product info/images.
========================= */
  const avgRatingEl = document.getElementById("avgRating");
  const avgStarsEl = document.getElementById("avgStars");
  const basedOnEl = document.getElementById("basedOn");
  const ratingBarsEl = document.getElementById("ratingBars");
  const reviewListEl = document.getElementById("reviewList");

  const makeAvatarDataURI = (initials) => {
    const bg = "#9FB06F";
    const fg = "#354024";
    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="${bg}" stop-opacity="0.95"/>
          <stop offset="1" stop-color="#E5D7C4" stop-opacity="0.95"/>
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="48" fill="url(#g)"/>
      <text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle"
        font-family="Montserrat, Arial, sans-serif" font-weight="800" font-size="34"
        fill="${fg}">${initials}</text>
    </svg>
  `.trim();
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  const starsHTML = (rating) => {
    const r = Math.max(1, Math.min(5, Number(rating) || 0));
    const filled = "★".repeat(r);
    const empty = "☆".repeat(5 - r);
    return `<span class="r-stars" aria-label="${r} out of 5 stars">${filled}${empty}</span>`;
  };

  const REVIEWS = [
    {
      user: "Ayesha K.",
      initials: "AK",
      rating: 5,
      purchasedOn: "Purchased on 12 Jan 2026",
      text: "Super comfortable and looks premium in person. Delivery was smooth and the build feels solid."
    },
    {
      user: "Hassan R.",
      initials: "HR",
      rating: 4,
      purchasedOn: "Purchased on 03 Dec 2025",
      text: "Great value for the price. Fabric is easy to clean and the cushioning is supportive."
    },
    {
      user: "Maria S.",
      initials: "MS",
      rating: 4,
      purchasedOn: "Purchased on 21 Nov 2025",
      text: "Beautiful finish and sturdy frame. I wish the color was a tiny bit lighter, but still love it."
    },
    {
      user: "Bilal A.",
      initials: "BA",
      rating: 5,
      purchasedOn: "Purchased on 08 Oct 2025",
      text: "Fits perfectly in my living room. Assembly was quick and the overall quality feels premium."
    }
  ];

  const renderReviews = () => {
    if (!reviewListEl) return;

    // List
    reviewListEl.innerHTML = REVIEWS.map((r) => {
      const avatar = makeAvatarDataURI(r.initials || "DF");
      return `
      <article class="review-item">
        <img class="review-avatar" src="${avatar}" alt="${r.user} profile">
        <div class="review-body">
          <div class="review-toprow">
            <div class="who">${r.user}</div>
            <div class="tiny">${r.purchasedOn}</div>
          </div>
          ${starsHTML(r.rating)}
          <div class="text">${r.text}</div>
        </div>
      </article>
    `;
    }).join("");

    // Header summary (avg + count)
    const avg = (REVIEWS.reduce((s, r) => s + (Number(r.rating) || 0), 0) / REVIEWS.length) || 0;
    const avgFixed = avg.toFixed(1);

    if (avgRatingEl) avgRatingEl.textContent = avgFixed;
    if (basedOnEl) basedOnEl.textContent = `Based on ${REVIEWS.length} reviews`;
    if (avgStarsEl) avgStarsEl.textContent = "★★★★★";

    // Rating bars (simple distribution)
    if (ratingBarsEl) {
      const counts = [0, 0, 0, 0, 0]; // 1..5
      REVIEWS.forEach((r) => {
        const rr = Math.max(1, Math.min(5, Number(r.rating) || 0));
        counts[rr - 1] += 1;
      });

      ratingBarsEl.innerHTML = [5, 4, 3, 2, 1].map((star) => {
        const c = counts[star - 1];
        const pct = (c / REVIEWS.length) * 100;
        return `
        <div class="bar-row">
          <div style="width:28px;">${star}★</div>
          <div class="bar"><div class="fill" style="width:${pct}%;"></div></div>
          <div style="width:28px; text-align:right;">${c}</div>
        </div>
      `;
      }).join("");
    }

    /* =========================
     PRODUCT RECOMMENDATIONS — CAROUSEL (Product.html)
  ========================= */
    (function initProductRecommendations() {
      if (!document.body.classList.contains("product-page")) return;

      const recsTrack = document.getElementById("recsTrack");
      const recsViewport = document.getElementById("recsViewport");
      const recsPrev = document.getElementById("recsPrev");
      const recsNext = document.getElementById("recsNext");
      if (!recsTrack || !recsViewport || !recsPrev || !recsNext) return;

      const money = (n) => `Rs. ${Number(n || 0).toLocaleString("en-PK")}`;

      // Pull current product (used only to theme recommendations)
      let selected = null;
      try { selected = JSON.parse(localStorage.getItem("DF_SELECTED_PRODUCT") || "null"); } catch { selected = null; }

      const baseImg = selected?.mainImg || "assets/placeholder.jpg";
      const baseAlt = selected?.altImg || baseImg;

      // Dummy recommendations (frontend-only)
      const recs = Array.from({ length: 10 }, (_, i) => {
        const id = Number(selected?.id || 1000) + (i + 1);
        const price = Number(selected?.price || 60000) + (i * 3500);
        const salePercent = [20, 25, 30, 35, 40, 45, 50][i % 7];
        const oldPrice = Math.round(price / (1 - salePercent / 100) / 1000) * 1000;

        return {
          id,
          name: `Sofa Name`,
          brand: selected?.brand || "Interwood",
          price,
          oldPrice,
          salePercent,
          mainImg: baseImg,
          altImg: baseAlt
        };
      });

      const renderRecCard = (p) => {
        const main = p.mainImg || "assets/placeholder.jpg";
        const alt = p.altImg || main;

        return `
      <article class="recs-card" data-id="${p.id}">
        <div class="product-media" data-main="${main}" data-alt="${alt}">
          <div class="sale-badge">Sale ${Number(p.salePercent || 0)}%</div>
          <div class="img-main" style="background-image:url('${main}')"></div>
          <div class="img-alt" style="background-image:url('${alt}')"></div>
        </div>

        <div class="pmeta">
          <h3 class="pname">${p.name}</h3>
          <div class="pprice">
            <span class="old">${money(p.oldPrice || p.price)}</span>
            <span class="new">${money(p.price)}</span>
          </div>

          <div class="pcta">
            <button class="choose-btn" type="button">CHOOSE OPTIONS</button>
          </div>
        </div>
      </article>
    `;
      };

      recsTrack.innerHTML = recs.map(renderRecCard).join("");

      // Carousel mechanics
      let index = 0;

      const gapSize = () => {
        const styles = window.getComputedStyle(recsTrack);
        const g = parseFloat(styles.gap || styles.columnGap || "18");
        return Number.isFinite(g) ? g : 18;
      };

      const perView = () => {
        const w = window.innerWidth;
        if (w <= 576) return 1;
        if (w <= 992) return 2;
        return 4;
      };

      const cardStep = () => {
        const card = recsTrack.querySelector(".recs-card");
        if (!card) return 0;
        return card.getBoundingClientRect().width + gapSize();
      };

      const clampIndex = () => {
        const max = Math.max(0, recs.length - perView());
        index = Math.max(0, Math.min(index, max));
      };

      const update = () => {
        clampIndex();
        const x = -(index * cardStep());
        recsTrack.style.transform = `translateX(${x}px)`;

        // disable buttons at ends (matches typical carousel UX)
        const max = Math.max(0, recs.length - perView());
        recsPrev.disabled = index <= 0;
        recsNext.disabled = index >= max;
      };

      recsPrev.addEventListener("click", () => { index -= 1; update(); });
      recsNext.addEventListener("click", () => { index += 1; update(); });
      window.addEventListener("resize", update);

      // Choose options click → go to Product.html (frontend-only)
      recsTrack.addEventListener("click", (e) => {
        const btn = e.target.closest(".choose-btn");
        if (!btn) return;

        const card = e.target.closest(".recs-card");
        if (!card) return;

        const id = Number(card.getAttribute("data-id"));
        const product = recs.find((r) => Number(r.id) === id);
        if (!product) return;

        // keep breadcrumb/back link behavior consistent
        localStorage.setItem("DF_LAST_LISTING_URL", localStorage.getItem("DF_LAST_LISTING_URL") || "Seating.html");
        localStorage.setItem("DF_SELECTED_PRODUCT", JSON.stringify(product));

        window.location.href = "Product.html";
      });

      update();

      /* Endless loop (wrap around) + keep arrows always clickable */
      (function patchRecsCarouselLoop() {
        if (!document.body.classList.contains("product-page")) return;

        const recsTrack = document.getElementById("recsTrack");
        const recsViewport = document.getElementById("recsViewport");
        const recsPrev = document.getElementById("recsPrev");
        const recsNext = document.getElementById("recsNext");
        if (!recsTrack || !recsViewport || !recsPrev || !recsNext) return;

        const gapSize = () => {
          const styles = window.getComputedStyle(recsTrack);
          const g = parseFloat(styles.gap || styles.columnGap || "18");
          return Number.isFinite(g) ? g : 18;
        };

        const perView = () => {
          const w = window.innerWidth;
          if (w <= 576) return 1;
          if (w <= 992) return 2;
          return 4;
        };

        const cardStep = () => {
          const card = recsTrack.querySelector(".recs-card");
          if (!card) return 0;
          return card.getBoundingClientRect().width + gapSize();
        };

        const cardCount = () => recsTrack.querySelectorAll(".recs-card").length;

        let index = 0;

        const update = () => {
          const step = cardStep();
          recsTrack.style.transform = `translateX(${-(index * step)}px)`;
          // never disable (endless loop)
          recsPrev.disabled = false;
          recsNext.disabled = false;
        };

        const wrap = (i) => {
          const maxStart = Math.max(0, cardCount() - perView());
          if (maxStart <= 0) return 0;
          if (i < 0) return maxStart;
          if (i > maxStart) return 0;
          return i;
        };

        recsPrev.addEventListener("click", () => {
          index = wrap(index - 1);
          update();
        });

        recsNext.addEventListener("click", () => {
          index = wrap(index + 1);
          update();
        });

        window.addEventListener("resize", () => {
          index = wrap(index);
          update();
        });

        update();
      })();

    })();

  };

  renderReviews();


  // Bind tab clicks
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => renderTab(btn.dataset.tab || "desc"));
  });

  // default tab
  renderTab("desc");


})();


