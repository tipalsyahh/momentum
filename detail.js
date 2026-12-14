document.addEventListener("DOMContentLoaded", function () {
  // ============ 1. DARK / LIGHT MODE TOGGLE ============
  const themeBtn = document.querySelector(".btn-theme");
  const rootEl = document.documentElement;
  const savedTheme = localStorage.getItem("lp_theme");

  if (savedTheme === "dark") {
    rootEl.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const isDark = rootEl.getAttribute("data-theme") === "dark";
      if (isDark) {
        rootEl.removeAttribute("data-theme");
        localStorage.setItem("lp_theme", "light");
      } else {
        rootEl.setAttribute("data-theme", "dark");
        localStorage.setItem("lp_theme", "dark");
      }
    });
  }

  // ============ 2. DRAWER MENU HP ============
  const drawer = document.getElementById("drawer");
  const overlay = document.getElementById("drawerOverlay");
  const btnMenu = document.getElementById("btnMenu");
  const btnClose = document.getElementById("drawerClose");
  const drawerForm = document.getElementById("drawerSearchForm");
  const drawerInput = document.getElementById("drawerSearchInput");

  function openDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.add("open");
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!drawer || !overlay) return;
    drawer.classList.remove("open");
    overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  if (btnMenu) btnMenu.addEventListener("click", openDrawer);
  if (btnClose) btnClose.addEventListener("click", closeDrawer);
  if (overlay) overlay.addEventListener("click", closeDrawer);

  if (drawer) {
    drawer
      .querySelectorAll(".drawer-list a")
      .forEach((a) => a.addEventListener("click", closeDrawer));
  }

  // ============ 3. PENCARIAN HEADER & DRAWER KE INDEX.HTML ============
  const searchForm = document.getElementById("searchForm");
  const searchInput = document.getElementById("searchInput");

  if (searchForm && searchInput) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      if (q) {
        window.location.href = "index.html?cari=" + encodeURIComponent(q);
      }
    });
  }

  if (drawerForm && drawerInput) {
    drawerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = drawerInput.value.trim();
      if (q) {
        window.location.href = "index.html?cari=" + encodeURIComponent(q);
      }
    });
  }

  // ============ 4. AKTIFKAN NAVBAR & BREADCRUMB SESUAI KATEGORI ============
  const params = new URLSearchParams(window.location.search);
  const katParam = params.get("kategori");
  const bcCat = document.getElementById("bcCat");
  const aCat = document.getElementById("aCat");
  const aTitle = document.getElementById("aTitle");
  const bcTitle = document.getElementById("bcTitle");

  const activeCategory =
    katParam || (aCat ? aCat.textContent.trim() : "Daerah");

  if (bcCat) {
    bcCat.textContent = activeCategory;
    bcCat.href = "index.html?kategori=" + encodeURIComponent(activeCategory);
  }
  if (aCat && katParam) {
    aCat.textContent = katParam.toUpperCase();
  }
  if (aTitle && bcTitle) {
    bcTitle.textContent = aTitle.textContent.trim();
    document.title = aTitle.textContent.trim() + " - Harian Momentum";
  }

  document.querySelectorAll(".nav-links a[data-cat]").forEach((link) => {
    if (link.dataset.cat.toLowerCase() === activeCategory.toLowerCase()) {
      link.classList.add("active");
    }
  });

  // ============ 5. TOMBOL SHARE (WA, FB, X, COPY LINK) ============
  const pageUrl = encodeURIComponent(window.location.href);
  const pageTitle = encodeURIComponent(
    aTitle ? aTitle.textContent.trim() : document.title
  );

  const shWa = document.getElementById("shWa");
  const shFb = document.getElementById("shFb");
  const shX = document.getElementById("shX");
  const shCopy = document.getElementById("shCopy");
  const copyToast = document.getElementById("copyToast");

  if (shWa) {
    shWa.href = `https://api.whatsapp.com/send?text=${pageTitle}%20-%20${pageUrl}`;
    shWa.target = "_blank";
    shWa.rel = "noopener noreferrer";
  }
  if (shFb) {
    shFb.href = `https://www.facebook.com/sharer/sharer.php?u=${pageUrl}`;
    shFb.target = "_blank";
    shFb.rel = "noopener noreferrer";
  }
  if (shX) {
    shX.href = `https://twitter.com/intent/tweet?text=${pageTitle}&url=${pageUrl}`;
    shX.target = "_blank";
    shX.rel = "noopener noreferrer";
  }
  if (shCopy) {
    shCopy.addEventListener("click", () => {
      navigator.clipboard.writeText(window.location.href).then(() => {
        if (copyToast) {
          copyToast.classList.add("show");
          setTimeout(() => copyToast.classList.remove("show"), 2200);
        }
      });
    });
  }

  // ============ 6. SCROLL PROGRESS, NAVBAR SHADOW & TO TOP ============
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
    topBtn.classList.toggle("show", h.scrollTop > 500);
    if (navbar) {
      navbar.classList.toggle("scrolled", h.scrollTop > 80);
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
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