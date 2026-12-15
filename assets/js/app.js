(function () {
  "use strict";

  const body = document.body;
  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("mobileOverlay");
  const toggle = document.getElementById("sidebarToggle");
  const breadcrumb = document.getElementById("breadcrumbCurrent");
  const navLinks = Array.from(document.querySelectorAll("[data-page]"));

  const pageNames = {
    dashboard: "Dashboard",
    umum: "Umum",
    persuratan: "Persuratan",
    blud: "Keuangan BLUD",
    bok: "Keuangan BOK",
    kepegawaian: "Kepegawaian",
    arsip: "Arsip Dokumen"
  };

  function isMobile() {
    return window.matchMedia("(max-width: 680px)").matches;
  }

  function closeMobileNav() {
    sidebar.classList.remove("mobile-open");
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");
  }

  function navigate(page) {
    const selected = pageNames[page] ? page : "dashboard";
    navLinks.forEach((link) => {
      const active = link.dataset.page === selected;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    breadcrumb.textContent = pageNames[selected];

    if (selected !== "dashboard") {
      const main = document.getElementById("mainContent");
      main.innerHTML = `
        <section class="page-heading">
          <div><span class="eyebrow">MODUL ADMINISTRASI</span><h1>${pageNames[selected]}</h1>
          <p>Ruang kerja ${pageNames[selected]} Manajemen Klaster 1.</p></div>
          <div class="heading-date"><i data-lucide="calendar-days"></i><span id="fullDate"></span></div>
        </section>
        <section class="module-placeholder">
          <div class="placeholder-icon"><i data-lucide="${selected === "persuratan" ? "mail" : selected === "blud" ? "wallet" : selected === "bok" ? "landmark" : selected === "kepegawaian" ? "users" : selected === "arsip" ? "archive" : "folder"}"></i></div>
          <span class="placeholder-label">MODUL DALAM TAHAP PENGEMBANGAN</span>
          <h2>${pageNames[selected]}</h2>
          <p>Kerangka modul sudah disiapkan. Fitur dan alur kerja akan dibangun setelah kebutuhan operasional modul ini ditetapkan.</p>
          <a href="#dashboard" class="back-dashboard" data-page-link="dashboard"><i data-lucide="arrow-left"></i> Kembali ke dashboard</a>
        </section>`;
      if (window.lucide) window.lucide.createIcons();
      setDateLabels();
    } else {
      window.location.hash = "dashboard";
      window.location.reload();
      return;
    }

    if (isMobile()) closeMobileNav();
  }

  function setDateLabels() {
    const now = new Date();
    const full = document.getElementById("fullDate");
    const top = document.getElementById("todayLabel");
    const year = document.getElementById("yearNow");
    const options = { weekday: "long", day: "numeric", month: "long", year: "numeric" };
    if (full) full.textContent = new Intl.DateTimeFormat("id-ID", options).format(now);
    if (top) top.textContent = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(now);
    if (year) year.textContent = now.getFullYear();
  }

  toggle.addEventListener("click", function () {
    if (isMobile()) {
      sidebar.classList.toggle("mobile-open");
      overlay.classList.toggle("show", sidebar.classList.contains("mobile-open"));
      overlay.setAttribute("aria-hidden", String(!sidebar.classList.contains("mobile-open")));
    } else {
      body.classList.toggle("nav-collapsed");
      toggle.setAttribute("aria-expanded", String(!body.classList.contains("nav-collapsed")));
    }
  });

  overlay.addEventListener("click", closeMobileNav);

  document.addEventListener("click", function (event) {
    const link = event.target.closest("[data-page-link]");
    if (!link) return;
    event.preventDefault();
    const page = link.dataset.pageLink;
    history.pushState({ page }, "", "#" + page);
    navigate(page);
  });

  document.addEventListener("click", function (event) {
    const link = event.target.closest("[data-page]");
    if (!link) return;
    event.preventDefault();
    const page = link.dataset.page;
    history.pushState({ page }, "", "#" + page);
    navigate(page);
  });

  window.addEventListener("popstate", function () {
    const page = window.location.hash.slice(1) || "dashboard";
    if (page === "dashboard") window.location.reload();
    else navigate(page);
  });

  setDateLabels();
  const initialPage = window.location.hash.slice(1) || "dashboard";
  if (initialPage !== "dashboard" && pageNames[initialPage]) navigate(initialPage);
  if (window.lucide) window.lucide.createIcons();
})();