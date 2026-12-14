// ============ 1. DARK / LIGHT MODE TOGGLE ============
  (function () {
    const rootEl = document.documentElement;
    const bodyEl = document.body;
    const savedTheme = localStorage.getItem("lp_theme");

    function applyTheme(theme) {
      if (theme === "dark") {
        rootEl.setAttribute("data-theme", "dark");
        bodyEl.setAttribute("data-theme", "dark");
        bodyEl.classList.add("dark", "dark-mode");
      } else {
        rootEl.removeAttribute("data-theme");
        bodyEl.removeAttribute("data-theme");
        bodyEl.classList.remove("dark", "dark-mode");
      }
    }

    // Terapkan tema tersimpan saat halaman dimuat
    if (savedTheme === "dark") {
      applyTheme("dark");
    }

    // Cari tombol yang sudah ada di HTML
    let themeBtns = document.querySelectorAll(
      "#themeToggle, .btn-theme, .theme-toggle, [data-theme-toggle]"
    );

    // Jika tombol belum ada di HTML, otomatis sisipkan ke .header-actions
    if (!themeBtns.length) {
      const headerActions = document.querySelector(".header-actions");
      if (headerActions) {
        const autoBtn = document.createElement("button");
        autoBtn.type = "button";
        autoBtn.id = "themeToggle";
        autoBtn.className = "btn-theme";
        autoBtn.setAttribute("aria-label", "Ganti tema gelap atau terang");
        autoBtn.title = "Ganti Tema";
        autoBtn.innerHTML = `
          <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
        `;
        headerActions.prepend(autoBtn);
        themeBtns = [autoBtn];
      }
    }

    themeBtns.forEach((btn) => {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        const isDark =
          rootEl.getAttribute("data-theme") === "dark" ||
          bodyEl.classList.contains("dark");
        const nextTheme = isDark ? "light" : "dark";
        applyTheme(nextTheme);
        localStorage.setItem("lp_theme", nextTheme);
      });
    });
  })();

  // ============ 2. MENU MOBILE & CENTER ACTIVE NAV ============
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("show");
      menuToggle.textContent = navLinks.classList.contains("show") ? "✕" : "☰";
    });
  }

  function centerActiveNav() {
    if (!navLinks) return;
    const activeNav = navLinks.querySelector("a.active");
    if (activeNav && navLinks.scrollWidth > navLinks.clientWidth) {
      navLinks.scrollTo({
        left:
          activeNav.offsetLeft -
          navLinks.clientWidth / 2 +
          activeNav.offsetWidth / 2,
        behavior: "smooth",
      });
    }
  }

  // ============ 3. FILTER KATEGORI + PENCARIAN ============
  const newsItems = document.querySelectorAll(".news-item");
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");
  const searchMessage = document.getElementById("searchMessage");
  const emptyState = document.getElementById("emptyState");
  const tabs = document.querySelectorAll(".tab");
  const navAnchors = document.querySelectorAll(".nav-links a[data-filter]");
  const homeLink = document.querySelector('.nav-links a[href="index.html"]');

  let activeFilter = "Semua";
  let keyword = "";

  function renderNewsFilter() {
    let total = 0;

    newsItems.forEach((item) => {
      const okCat =
        activeFilter === "Semua" || item.dataset.cat === activeFilter;
      const okKey =
        !keyword || item.textContent.toLowerCase().includes(keyword);
      const show = okCat && okKey;
      item.style.display = show ? "" : "none";
      if (show) total++;
    });

    tabs.forEach((t) =>
      t.classList.toggle("active", t.dataset.filter === activeFilter)
    );
    navAnchors.forEach((a) =>
      a.classList.toggle("active", a.dataset.filter === activeFilter)
    );

    if (homeLink) {
      homeLink.classList.toggle(
        "active",
        activeFilter === "Semua" && !keyword
      );
    }

    if (searchMessage) {
      if (keyword) {
        searchMessage.style.display = "block";
        searchMessage.textContent =
          total + ' berita ditemukan untuk pencarian "' + keyword + '"';
      } else {
        searchMessage.style.display = "none";
      }
    }

    centerActiveNav();
    if (emptyState) {
      emptyState.style.display = total === 0 ? "block" : "none";
    }
  }

  document.querySelectorAll("[data-filter]").forEach((el) => {
    el.addEventListener("click", () => {
      activeFilter = el.dataset.filter;
      keyword = "";
      if (searchInput) searchInput.value = "";
      if (navLinks) navLinks.classList.remove("show");
      if (menuToggle) menuToggle.textContent = "☰";
      renderNewsFilter();
    });
  });

  document.querySelectorAll("[data-keyword]").forEach((el) => {
    el.addEventListener("click", () => {
      keyword = el.dataset.keyword.toLowerCase();
      activeFilter = "Semua";
      if (searchInput) searchInput.value = el.dataset.keyword;
      renderNewsFilter();
      const beritaSection = document.getElementById("berita");
      if (beritaSection) {
        beritaSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // Parameter URL (?kategori=... atau ?cari=...)
  (function () {
    const p = new URLSearchParams(location.search);
    const kat = p.get("kategori");
    const cari = p.get("cari");
    if (kat) activeFilter = kat;
    if (cari) {
      keyword = cari.toLowerCase().trim();
      if (searchInput) searchInput.value = cari;
    }
    if (kat || cari) {
      renderNewsFilter();
      setTimeout(() => {
        const beritaSection = document.getElementById("berita");
        if (beritaSection) {
          beritaSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 150);
    }
  })();

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      keyword = searchInput.value.toLowerCase().trim();
      activeFilter = "Semua";
      renderNewsFilter();
      const beritaSection = document.getElementById("berita");
      if (beritaSection) {
        beritaSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // ============ 4. DRAWER MENU HP ============
  (function () {
    const drawer = document.getElementById("drawer");
    const overlay = document.getElementById("drawerOverlay");
    const btnMenu =
      document.getElementById("btnMenu") ||
      document.querySelector(".btn-menu-mobile");
    const btnClose =
      document.getElementById("drawerClose") ||
      document.querySelector(".drawer-close");
    const drawerForm = document.getElementById("drawerSearchForm");
    const drawerInput = document.getElementById("drawerSearchInput");

    if (!drawer || !overlay) return;

    function openDrawer() {
      drawer.classList.add("open");
      overlay.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeDrawer() {
      drawer.classList.remove("open");
      overlay.classList.remove("open");
      document.body.style.overflow = "";
    }

    if (btnMenu) btnMenu.addEventListener("click", openDrawer);
    if (btnClose) btnClose.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    drawer
      .querySelectorAll(".drawer-list a")
      .forEach((a) => a.addEventListener("click", closeDrawer));

    if (drawerForm && drawerInput) {
      drawerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        keyword = drawerInput.value.toLowerCase().trim();
        activeFilter = "Semua";
        if (searchInput) searchInput.value = drawerInput.value;
        renderNewsFilter();
        closeDrawer();
        const beritaSection = document.getElementById("berita");
        if (beritaSection) {
          beritaSection.scrollIntoView({ behavior: "smooth" });
        }
      });
    }
  })();

  // ============ 5. HERO LEAD CAROUSEL SLIDER ============
  (function () {
    const slider = document.getElementById("heroLeadSlider");
    const slides = document.querySelectorAll(
      "#heroLeadSlider .hero-carousel-slide"
    );
    const dotsContainer = document.getElementById("heroLeadDots");
    const prevBtn = document.getElementById("heroLeadPrev");
    const nextBtn = document.getElementById("heroLeadNext");

    if (!slides.length || !dotsContainer) return;

    let currentIndex = 0;
    let autoSlide;

    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", "Slide " + (idx + 1));
      if (idx === 0) dot.classList.add("is-active");
      dot.addEventListener("click", () => {
        goToSlide(idx);
        resetTimer();
      });
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll("button");

    function goToSlide(index) {
      slides[currentIndex].classList.remove("is-active");
      dots[currentIndex].classList.remove("is-active");

      currentIndex = (index + slides.length) % slides.length;

      slides[currentIndex].classList.add("is-active");
      dots[currentIndex].classList.add("is-active");
    }

    function resetTimer() {
      clearInterval(autoSlide);
      autoSlide = setInterval(() => goToSlide(currentIndex + 1), 6000);
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
        resetTimer();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
        resetTimer();
      });
    }

    if (slider) {
      slider.addEventListener("mouseenter", () => clearInterval(autoSlide));
      slider.addEventListener("mouseleave", resetTimer);
    }

    resetTimer();
  })();

  // ============ 6. KABAR DAERAH (REGION PILLS FILTER) ============
  (function () {
    const regionPills = document.querySelectorAll(".region-pill");
    const regionPanels = document.querySelectorAll(
      ".region-content-grid[data-region]"
    );

    if (!regionPills.length) return;

    regionPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        const targetRegion = pill.dataset.region;

        regionPills.forEach((p) =>
          p.classList.toggle("is-active", p === pill)
        );

        if (regionPanels.length) {
          regionPanels.forEach((panel) => {
            panel.style.display =
              targetRegion === "all" || panel.dataset.region === targetRegion
                ? ""
                : "none";
          });
        }
      });
    });
  })();

  // ============ 7. INFOGRAFIS LIGHTBOX MODAL ============
  (function () {
    const modal = document.querySelector(".infografis-modal");
    const cards = document.querySelectorAll(".infografis-card");
    if (!modal || !cards.length) return;

    const modalImg = modal.querySelector("img");
    const modalCaption = modal.querySelector("p");
    const closeBtn = modal.querySelector(".infografis-modal-close");

    function closeModal() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    cards.forEach((card) => {
      card.addEventListener("click", (e) => {
        e.preventDefault();
        const img = card.querySelector("img");
        if (modalImg && img) {
          modalImg.src = card.dataset.full || img.src;
          modalImg.alt = img.alt || "";
        }
        if (modalCaption) {
          modalCaption.textContent =
            card.dataset.caption || (img ? img.alt : "");
        }
        modal.classList.add("is-open");
        document.body.style.overflow = "hidden";
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  })();

  // ============ 8. LATEST STRIP CAROUSEL (BERITA TERKINI) ============
  (function () {
    const track = document.getElementById("latestCardsTrack");
    const prevBtn = document.getElementById("latestPrevBtn");
    const nextBtn = document.getElementById("latestNextBtn");

    if (track && prevBtn && nextBtn) {
      const getScrollAmount = () => {
        const firstCard = track.querySelector(".latest-slide-card");
        return firstCard ? (firstCard.offsetWidth + 20) * 2 : 450;
      };

      prevBtn.addEventListener("click", () => {
        track.scrollBy({ left: -getScrollAmount(), behavior: "smooth" });
      });

      nextBtn.addEventListener("click", () => {
        track.scrollBy({ left: getScrollAmount(), behavior: "smooth" });
      });
    }
  })();

  // ============ 9. SCROLL PROGRESS, TO TOP & REVEAL ANIMATION ============
  (function () {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);

    const topBtn = document.createElement("button");
    topBtn.className = "to-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Kembali ke atas");
    topBtn.textContent = "↑";
    topBtn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
    document.body.appendChild(topBtn);

    const navbar = document.querySelector(".navbar");
    function onScroll() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
      topBtn.classList.toggle("show", h.scrollTop > 600);
      if (navbar) {
        navbar.classList.toggle("scrolled", h.scrollTop > 80);
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const groups = [
      [".hero-lead-section", ""],
      [".hero-featured-item", "stagger"],
      [".trending-widget-box", "zoom"],
      [".news-full .section-heading, .tabs", ""],
      [".news-item", "stagger"],
      [".portal-bar-heading", ""],
      [".portal-quad-item", "stagger"],
      [".portal-circle-row", "stagger"],
      [".feed-section .section-heading", ""],
      [".feed-banner", "left"],
      [".feed-panel", ""],
      [".editorial-line-head", ""],
      [".editorial-row-card", "stagger"],
      [".editorial-banner-box", "zoom"],
      [".infografis-line-head", ""],
      [".infografis-card", "stagger"],
      [".ekonomi-line-head", ""],
      [".ekonomi-lead-card", "zoom"],
      [".ekonomi-side-card", "stagger"],
      [".ekonomi-banner-card", "zoom"],
      [".pilihan-head", ""],
      [".pilihan-main", ""],
      [".pilihan-side .pilihan-row", "stagger"],
      [".pilihan-card", "stagger"],
      [".heading-lp", ""],
      [".foto-card", "stagger"],
      [".section-header-line", ""],
      [".photo-overlay-card", "stagger"],
      [".avatar-article-item", "stagger"],
      [".region-showcase-top, .region-pills-bar", ""],
      [".region-lead-col", "zoom"],
      [".region-side-item", "stagger"],
      [".latest-center-divider", ""],
      [".latest-slide-card", "stagger"],
      [".ft-top > *", "stagger"],
    ];

    const targets = [];
    groups.forEach(([sel, mode]) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        el.classList.add("reveal");
        if (mode === "zoom") el.classList.add("reveal-zoom");
        if (mode === "left") el.classList.add("reveal-left");
        if (mode === "stagger")
          el.style.setProperty("--d", (i % 4) * 0.08 + "s");
        targets.push(el);
      });
    });

    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach((el) => io.observe(el));
  })();
});