document.addEventListener("DOMContentLoaded", function () {
  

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
    function smoothScrollTrack(el, targetLeft, duration) {
      const startLeft = el.scrollLeft;
      const distance = targetLeft - startLeft;
      let startTime = null;

      function step(currentTime) {
        if (!startTime) startTime = currentTime;
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        el.scrollLeft = startLeft + distance * ease;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }
      requestAnimationFrame(step);
    }

    document.addEventListener("click", function (e) {
      const prevBtn = e.target.closest("#latestPrevBtn, .latest-arrow-prev");
      const nextBtn = e.target.closest("#latestNextBtn, .latest-arrow-next");
      if (!prevBtn && !nextBtn) return;

      e.preventDefault();
      e.stopPropagation();

      const track = document.getElementById("latestCardsTrack");
      if (!track) return;

      const firstCard = track.querySelector(".latest-slide-card");
      if (!firstCard) return;

      const direction = nextBtn ? 1 : -1;
      const gap = 20;
      const stepWidth = (firstCard.offsetWidth + gap) * 2;
      const maxScroll = track.scrollWidth - track.clientWidth;

      if (maxScroll <= 5) return;

      let target = track.scrollLeft + direction * stepWidth;

      if (direction > 0 && track.scrollLeft >= maxScroll - 10) {
        target = 0;
      } else if (direction < 0 && track.scrollLeft <= 10) {
        target = maxScroll;
      } else {
        target = Math.max(0, Math.min(maxScroll, target));
      }

      smoothScrollTrack(track, target, 380);
    });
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

// ============ FLOATING TANGGAL & JAM REALTIME + DOCK DI ATAS FOOTER ============
  (function () {
    const dtBox = document.getElementById("floatingDatetime");
    const dtWrap = document.getElementById("floatingDatetimeWrap");
    const footer = document.querySelector(".footer");

    if (!dtBox || !dtWrap) return;

    function pad(n) {
      return n < 10 ? "0" + n : n;
    }

    function updateClock() {
      const now = new Date();
      const d = pad(now.getDate());
      const m = pad(now.getMonth() + 1);
      const y = now.getFullYear();
      const h = pad(now.getHours());
      const min = pad(now.getMinutes());
      const s = pad(now.getSeconds());
      dtBox.textContent = `${d}/${m}/${y} - ${h}:${min}:${s}`;
    }

    updateClock();
    setInterval(updateClock, 1000);

    function checkFooterCollision() {
      if (!footer) return;
      const footerTop = footer.getBoundingClientRect().top;
      const windowHeight = window.innerHeight;

      if (footerTop <= windowHeight) {
        dtBox.classList.add("is-docked");
      } else {
        dtBox.classList.remove("is-docked");
      }
    }

    window.addEventListener("scroll", checkFooterCollision, { passive: true });
    window.addEventListener("resize", checkFooterCollision, { passive: true });
    checkFooterCollision();
  })();

  // ============ HERO MAIN CAROUSEL OTOMATIS (3 SLIDE) ============
  (function () {
    const carousel = document.getElementById("heroMainCarousel");
    if (!carousel) return;

    const slides = carousel.querySelectorAll(".hero-main-feature");
    const dots = carousel.querySelectorAll("#heroMainDots button");
    if (slides.length <= 1) return;

    let current = 0;
    let timer = null;

    function showSlide(index) {
      slides[current].classList.remove("is-active");
      if (dots[current]) dots[current].classList.remove("is-active");

      current = (index + slides.length) % slides.length;

      slides[current].classList.add("is-active");
      if (dots[current]) dots[current].classList.add("is-active");
    }

    function startAuto() {
      stopAuto();
      timer = setInterval(() => showSlide(current + 1), 4500);
    }

    function stopAuto() {
      if (timer) clearInterval(timer);
    }

    dots.forEach((dot, i) => {
      dot.addEventListener("click", (e) => {
        e.preventDefault();
        showSlide(i);
        startAuto();
      });
    });

    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);

    startAuto();
  })();