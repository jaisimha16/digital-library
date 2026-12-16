/* ==========================================================================
   DIGITAL LIBRARY — SHARED FOUNDATION
   Theme engine · consistent navigation · sidebar · page data
   ========================================================================== */

(function () {
  "use strict";

  const html = document.documentElement;
  const THEME_KEY = "dl-theme";
  const AUTH_KEY = "dl-logged-in";
  const USER_KEY = "dl-user-name";

  const currentPage = (function () {
    const file = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    return file === "" ? "index.html" : file;
  })();

  /* ------------------------------------------------------------------ */
  /*  THEME ENGINE (persisted with the existing dl-theme key)           */
  /* ------------------------------------------------------------------ */
  function getThemeSetting() {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" || saved === "system" ? saved : "dark";
  }

  function resolveTheme(setting) {
    if (setting === "light" || setting === "dark") return setting;
    if (setting === "system" && window.matchMedia) {
      return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    return "dark";
  }

  function getSavedTheme() {
    return resolveTheme(getThemeSetting());
  }

  function applyTheme(setting, persist) {
    const theme = resolveTheme(setting);
    if (theme === "light") {
      html.setAttribute("data-theme", "light");
    } else {
      html.removeAttribute("data-theme");
    }
    html.style.colorScheme = theme;
    if (persist) localStorage.setItem(THEME_KEY, setting);
    updateThemeIcons(theme);
    document.dispatchEvent(new CustomEvent("dl-theme-change", { detail: { setting: setting, theme: theme } }));
  }

  function updateThemeIcons(theme) {
    document.querySelectorAll(".theme-toggle").forEach(function (toggle) {
      const sun = toggle.querySelector(".sun-icon");
      const moon = toggle.querySelector(".moon-icon");
      if (sun && moon) {
        sun.style.display = theme === "light" ? "inline-flex" : "none";
        moon.style.display = theme === "light" ? "none" : "inline-flex";
      }
    });
  }

  function bindThemeToggles() {
    document.querySelectorAll(".theme-toggle").forEach(function (toggle) {
      toggle.addEventListener("click", function () {
        const next = getSavedTheme() === "light" ? "dark" : "light";
        applyTheme(next, true);
      });
    });
  }

  applyTheme(getThemeSetting(), false);

  if (window.matchMedia) {
    const scheme = window.matchMedia("(prefers-color-scheme: light)");
    const onSchemeChange = function () {
      if (getThemeSetting() === "system") applyTheme("system", false);
    };
    if (scheme.addEventListener) scheme.addEventListener("change", onSchemeChange);
    else if (scheme.addListener) scheme.addListener(onSchemeChange);
  }

  /* Public theme API used by page-level controls (e.g. profile switch) */
  window.DLTheme = {
    get: getSavedTheme,
    getSetting: getThemeSetting,
    set: function (theme) { applyTheme(theme, true); }
  };

  /* ------------------------------------------------------------------ */
  /*  NAVIGATION MODEL                                                  */
  /* ------------------------------------------------------------------ */
  /* Main header: exactly eight destinations; all pages and sidebar routes remain intact. */
  const NAV = [
    { label: "Home", icon: "fa-house", href: "index.html", match: ["index.html"] },
    { label: "Cloud Computing", icon: "fa-cloud", href: "cloud.html", match: ["cloud.html"] },
    { label: "Subjects", icon: "fa-book", href: "subjects.html", match: ["subjects.html"] },
    { label: "Hackathon", icon: "fa-trophy", href: "projects.html", match: [] },
    { label: "Projects", icon: "fa-folder-open", href: "projects.html", match: ["projects.html"] },
    { label: "SkillLearn", icon: "fa-graduation-cap", href: "subjects.html", match: [] },
    { label: "Career", icon: "fa-briefcase", href: "contact.html", match: ["contact.html"] },
    { label: "Admin", icon: "fa-shield-halved", href: "admin.html", match: ["admin.html", "login.html"], admin: true }
  ];

  function isActive(item) {
    if (item.href && item.match) return item.match.indexOf(currentPage) !== -1;
    if (item.match) return item.match.indexOf(currentPage) !== -1;
    if (item.children) return item.children.some(function (c) { return c.href && c.href.split("#")[0] === currentPage; });
    return false;
  }

  function logoMarkup(size) {
    const s = size || 36;
    return '<span class="logo-icon"><img src="assets/images/logo.svg" alt="Digital Library logo" width="' + s + '" height="' + s + '"></span>';
  }

  function brandMarkup(compact) {
    return (
      '<a href="index.html" class="brand" aria-label="Digital Library home">' +
        logoMarkup(compact ? 30 : 36) +
        '<span class="brand-text">' +
          '<span class="logo-text">Digital <em>Library</em></span>' +
          (compact ? "" : '<span class="brand-tagline">Knowledge Without Limits</span>') +
        "</span>" +
      "</a>"
    );
  }

  function isDemoAdmin() {
    return localStorage.getItem(AUTH_KEY) === "true" && localStorage.getItem("dl-role") === "admin";
  }

  function adminDestination() {
    return isDemoAdmin() ? "admin.html" : "login.html?next=admin";
  }

  function navMarkup(linkClass) {
    const cls = linkClass || "nav-link";
    return (
      '<ul class="nav-list">' +
      NAV.map(function (item) {
        const active = isActive(item) ? " active" : "";
        const href = item.admin ? adminDestination() : item.href;
        const adminAttr = item.admin ? ' data-admin-link="true"' : "";
        return '<li><a href="' + href + '" class="' + cls + active + '"' + adminAttr + '><i class="fa-solid ' + item.icon + '"></i> ' + item.label + "</a></li>";
      }).join("") +
      "</ul>"
    );
  }

  function actionsMarkup() {
    return (
      '<div class="header-actions">' +
        '<button class="btn-icon search-btn" id="desktopSearchBtn" aria-label="Search"><i class="fa-solid fa-magnifying-glass"></i></button>' +
        '<button class="theme-toggle" id="desktopThemeToggle" aria-label="Toggle light and dark theme">' +
          '<span class="theme-icon sun-icon"><i class="fa-solid fa-sun"></i></span>' +
          '<span class="theme-icon moon-icon"><i class="fa-solid fa-moon"></i></span>' +
        "</button>" +
        '<button class="btn-ghost login-btn" id="loginBtn"><span>Login / Register</span></button>' +
        '<div class="user-avatar" id="userAvatar" title="My Profile" style="display:none;"><span>U</span></div>' +
      "</div>"
    );
  }

  function renderHeader() {
    const inner = document.querySelector(".app-header .header-inner");
    if (inner) {
      inner.innerHTML = brandMarkup(false) + '<nav class="desktop-nav" aria-label="Primary">' + navMarkup() + "</nav>" + actionsMarkup();
    }

    document.querySelectorAll("[data-admin-link]").forEach(function (adminLink) {
      adminLink.addEventListener("click", function (e) {
        e.preventDefault();
        location.href = adminDestination();
      });
    });

    const mobile = document.getElementById("mobileHeader");
    if (mobile) {
      const homepageMobileNav = currentPage === "index.html"
        ? '<nav class="mobile-nav-panel" id="mobileNavPanel" aria-label="Mobile navigation">' + navMarkup("mobile-nav-link") + "</nav>"
        : "";
      mobile.innerHTML =
        '<div class="mobile-brand">' + brandMarkup(true) + "</div>" +
        '<div class="mobile-actions">' +
          '<div class="mobile-search"><i class="fa-solid fa-magnifying-glass"></i><input type="text" placeholder="Search resources..." aria-label="Search resources"></div>' +
          '<button class="theme-toggle" id="mobileThemeToggle" aria-label="Toggle light and dark theme">' +
            '<span class="theme-icon sun-icon"><i class="fa-solid fa-sun"></i></span>' +
            '<span class="theme-icon moon-icon"><i class="fa-solid fa-moon"></i></span>' +
          "</button>" +
          '<button class="menu-toggle" id="mobileMenuToggle" aria-label="Open menu" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>' +
        "</div>" + homepageMobileNav;
    }
  }

  /* ------------------------------------------------------------------ */
  /*  SIDEBAR                                                           */
  /* ------------------------------------------------------------------ */
  const SIDEBAR = [
    {
      label: "Main",
      items: [
        { label: "Dashboard", icon: "fa-gauge-high", href: "index.html", match: ["index.html"] },
        { label: "Departments", icon: "fa-building-columns", href: "subjects.html", match: ["subjects.html"] },
        { label: "Subjects & Modules", icon: "fa-layer-group", href: "subjects.html", match: [] }
      ]
    },
    {
      label: "Study Materials",
      items: [
        { label: "Notes", icon: "fa-note-sticky", href: "library.html", match: ["library.html"] },
        { label: "PDFs", icon: "fa-file-pdf", href: "library.html", match: [] },
        { label: "E-books", icon: "fa-book", href: "library.html", match: [] },
        { label: "Video Lectures", icon: "fa-play", href: "videos.html", match: ["videos.html"] }
      ]
    },
    {
      label: "Learning",
      items: [
        { label: "Lab Experiments", icon: "fa-flask", href: "labs.html", match: ["labs.html"] },
        { label: "Coding Practice", icon: "fa-laptop-code", href: "coding.html", match: ["coding.html"] },
        { label: "Projects", icon: "fa-diagram-project", href: "projects.html", match: ["projects.html"] }
      ]
    },
    {
      label: "My Account",
      items: [
        { label: "My Profile", icon: "fa-user", href: "profile.html", match: ["profile.html"] },
        { label: "Bookmarks", icon: "fa-bookmark", href: "#", match: [] },
        { label: "Recent Activity", icon: "fa-clock-rotate-left", href: "#", match: [] },
        { label: "Help & Support", icon: "fa-life-ring", href: "contact.html", match: ["contact.html"] }
      ]
    }
  ];

  function sidebarItemMarkup(item) {
    const active = item.match && item.match.indexOf(currentPage) !== -1 ? " active" : "";
    return '<a href="' + item.href + '" class="sidebar-item' + active + '"><i class="fa-solid ' + item.icon + '"></i><span class="item-label">' + item.label + "</span></a>";
  }

  function renderSidebar() {
    const sidebar = document.getElementById("appSidebar");
    if (sidebar && sidebar.dataset.customSidebar === "true") return;
    const scroll = document.querySelector(".app-sidebar .sidebar-scroll");
    if (!scroll) return;

    let htmlOut = SIDEBAR.map(function (section) {
      return (
        '<div class="sidebar-section">' +
          '<div class="sidebar-label">' + section.label + "</div>" +
          section.items.map(sidebarItemMarkup).join("") +
        "</div>"
      );
    }).join("");

    htmlOut += '<div class="sidebar-divider"></div><div class="sidebar-section">' +
      '<div class="sidebar-label">Admin</div>' +
      '<a href="admin.html" class="sidebar-item admin-link' + (currentPage === "admin.html" ? " active" : "") + '"' + (isDemoAdmin() ? "" : ' style="display:none;"') + '>' +
        '<i class="fa-solid fa-shield-halved"></i><span class="item-label">Admin Dashboard</span><span class="admin-badge">Admin</span>' +
      "</a></div>";

    scroll.innerHTML = htmlOut;
  }

  /* ------------------------------------------------------------------ */
  /*  SIDEBAR INTERACTIONS                                              */
  /* ------------------------------------------------------------------ */
  function initSidebar() {
    const sidebar = document.getElementById("appSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const menuToggle = document.getElementById("mobileMenuToggle");

    if (!sidebar) {
      if (currentPage !== "index.html") return;

      const mobileHeader = document.getElementById("mobileHeader");
      const mobilePanel = document.getElementById("mobileNavPanel");
      if (!mobileHeader || !mobilePanel || !menuToggle) return;

      function closeMobileNav() {
        mobileHeader.classList.remove("open-nav");
        menuToggle.setAttribute("aria-expanded", "false");
      }

      menuToggle.addEventListener("click", function () {
        const open = mobileHeader.classList.toggle("open-nav");
        menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      mobilePanel.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMobileNav);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeMobileNav();
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 1024) closeMobileNav();
      });
      return;
    }

    function closeSidebar() {
      sidebar.classList.remove("open");
      if (overlay) overlay.classList.remove("active");
      if (menuToggle) menuToggle.setAttribute("aria-expanded", "false");
    }

    if (menuToggle) {
      menuToggle.addEventListener("click", function () {
        const open = sidebar.classList.toggle("open");
        if (overlay) overlay.classList.toggle("active", open);
        menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    if (overlay) overlay.addEventListener("click", closeSidebar);

    sidebar.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= 1024) closeSidebar();
      });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1024) closeSidebar();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSidebar();
    });
  }

  /* ------------------------------------------------------------------ */
  /*  SEARCH ACTION                                                     */
  /* ------------------------------------------------------------------ */
  function initSearch() {
    document.querySelectorAll("#desktopSearchBtn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const target = document.querySelector(".hero-search input") || document.querySelector(".mobile-search input");
        if (target) {
          target.focus();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /*  AUTH INDICATOR (header only; page scripts own their own flows)     */
  /* ------------------------------------------------------------------ */
  function initHeaderAuth() {
    const loginBtn = document.getElementById("loginBtn");
    const userAvatar = document.getElementById("userAvatar");
    if (!loginBtn || !userAvatar) return;

    if (localStorage.getItem(AUTH_KEY) === "true") {
      loginBtn.style.display = "none";
      userAvatar.style.display = "inline-flex";
      userAvatar.querySelector("span").textContent = (localStorage.getItem(USER_KEY) || "U").charAt(0).toUpperCase();
    }

    // Only the homepage lacks its own auth binding, so bind there.
    if (currentPage === "index.html" && localStorage.getItem(AUTH_KEY) !== "true") {
      loginBtn.addEventListener("click", function () {
        const name = prompt("Enter your name to login:");
        if (name) {
          localStorage.setItem(AUTH_KEY, "true");
          localStorage.setItem(USER_KEY, name);
          localStorage.setItem("dl-role", "student");
          location.reload();
        }
      });
    }

    userAvatar.addEventListener("click", function () {
      location.href = "profile.html";
    });
  }

  /* ------------------------------------------------------------------ */
  /*  HOMEPAGE DATA (unchanged content)                                  */
  /* ------------------------------------------------------------------ */
  const subjects = [
    { id: "ds", name: "Data Science", icon: "fa-solid fa-chart-line", color: "blue", stats: ["5 Modules", "42 Resources"] },
    { id: "cc", name: "Cloud Computing", icon: "fa-solid fa-cloud", color: "cyan", stats: ["4 Modules", "38 Resources"] },
    { id: "py", name: "Python Programming", icon: "fa-brands fa-python", color: "blue", stats: ["6 Modules", "55 Resources"] },
    { id: "java", name: "Java Programming", icon: "fa-brands fa-java", color: "cyan", stats: ["5 Modules", "48 Resources"] },
    { id: "cpp", name: "C and C++", icon: "fa-brands fa-cuttlefish", color: "blue", stats: ["5 Modules", "52 Resources"] },
    { id: "dsa", name: "Data Structures & Algorithms", icon: "fa-solid fa-sitemap", color: "cyan", stats: ["8 Modules", "94 Resources"] },
    { id: "dbms", name: "Database Management Systems", icon: "fa-solid fa-database", color: "blue", stats: ["6 Modules", "61 Resources"] },
    { id: "os", name: "Operating Systems", icon: "fa-solid fa-layer-group", color: "cyan", stats: ["5 Modules", "44 Resources"] },
    { id: "cn", name: "Computer Networks", icon: "fa-solid fa-network-wired", color: "blue", stats: ["5 Modules", "49 Resources"] },
    { id: "ai", name: "AI & Machine Learning", icon: "fa-solid fa-robot", color: "cyan", stats: ["7 Modules", "73 Resources"] },
    { id: "bigdata", name: "Big Data Analytics", icon: "fa-solid fa-database", color: "blue", stats: ["4 Modules", "36 Resources"] },
    { id: "web", name: "Web Development", icon: "fa-solid fa-code", color: "cyan", stats: ["6 Modules", "58 Resources"] },
    { id: "se", name: "Software Engineering", icon: "fa-solid fa-laptop-code", color: "blue", stats: ["5 Modules", "41 Resources"] },
    { id: "cyber", name: "Cyber Security", icon: "fa-solid fa-shield-halved", color: "cyan", stats: ["4 Modules", "39 Resources"] }
  ];

  const featured = [
    { title: "Introduction to Python Programming", type: "PDF", category: "Lecture Notes", icon: "fa-solid fa-file-pdf", tone: "pdf" },
    { title: "Data Structures - Arrays & Linked Lists", type: "Video", category: "Tutorial", icon: "fa-solid fa-play", tone: "video" },
    { title: "DBMS Normalization Guide", type: "E-book", category: "Reference Material", icon: "fa-solid fa-book", tone: "ebook" },
    { title: "OS Process Scheduling Experiment", type: "Lab", category: "Experiment Manual", icon: "fa-solid fa-flask", tone: "lab" }
  ];

  const announcements = [
    { title: "New: AI & Machine Learning Module Added", time: "2 hours ago", icon: "fa-solid fa-robot" },
    { title: "Python Lab Experiment Manuals Updated", time: "5 hours ago", icon: "fa-solid fa-file-pdf" },
    { title: "Web Development Workshop Registration Open", time: "1 day ago", icon: "fa-solid fa-calendar" },
    { title: "Cyber Security Seminar - This Friday", time: "2 days ago", icon: "fa-solid fa-shield-halved" }
  ];

  function renderHomeData() {
    const subjectsGrid = document.getElementById("subjectsGrid");
    if (subjectsGrid) {
      subjectsGrid.innerHTML = subjects.map(function (s) {
        var href = s.id === "cc" ? "cloud.html" : "subjects.html";
        return (
          '<a href="' + href + '" class="subject-card slide-up">' +
            '<div class="subject-header">' +
              '<div class="subject-icon ' + s.color + '"><i class="' + s.icon + '"></i></div>' +
              '<div class="subject-info"><h3>' + s.name + "</h3><p>Computer Science & Engineering</p></div>" +
            "</div>" +
            '<div class="subject-stats">' +
              '<div class="stat-item"><div class="stat-value">' + s.stats[0] + '</div><div class="stat-label">Modules</div></div>' +
              '<div class="stat-item"><div class="stat-value">' + s.stats[1] + '</div><div class="stat-label">Resources</div></div>' +
            "</div>" +
          "</a>"
        );
      }).join("");
    }

    const featuredGrid = document.getElementById("featuredGrid");
    if (featuredGrid) {
      featuredGrid.innerHTML = featured.map(function (r) {
        return (
          '<article class="resource-card slide-up">' +
            '<div class="resource-thumb">' +
              '<div class="resource-type" style="color:var(--icon-' + r.tone + ');"><i class="' + r.icon + '"></i></div>' +
            "</div>" +
            '<div class="resource-content">' +
              '<div class="resource-meta"><span>' + r.type + '</span><span class="dot"></span><span>' + r.category + "</span></div>" +
              '<h4 class="resource-title">' + r.title + "</h4>" +
              '<p class="resource-description">' + r.category + " for Computer Science students.</p>" +
              '<div class="resource-actions">' +
                '<button class="btn btn-primary">' + (r.type === "Video" ? "Watch" : "View") + "</button>" +
                '<button class="btn btn-ghost" aria-label="Download"><i class="fa-solid fa-download"></i></button>' +
              "</div>" +
            "</div>" +
          "</article>"
        );
      }).join("");
    }

    const announcementsGrid = document.getElementById("announcementsGrid");
    if (announcementsGrid) {
      announcementsGrid.innerHTML = announcements.map(function (a) {
        return (
          '<div class="announcement-card slide-up">' +
            '<div class="announcement-icon"><i class="' + a.icon + '"></i></div>' +
            '<div class="announcement-content">' +
              "<h4>" + a.title + "</h4>" +
              "<p>Stay updated with the latest learning resources and academic events.</p>" +
              '<span class="announcement-time">' + a.time + "</span>" +
            "</div>" +
          "</div>"
        );
      }).join("");
    }
  }

  /* ------------------------------------------------------------------ */
  /*  TOAST HELPER                                                      */
  /* ------------------------------------------------------------------ */
  window.showToast = function (message, type) {
    type = type || "info";
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = "toast toast-" + type;
    toast.innerHTML = "<span>" + message + "</span>";
    container.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = "0";
      setTimeout(function () { toast.remove(); }, 300);
    }, 4000);
  };

  /* ------------------------------------------------------------------ */
  /*  REAL-TIME 3D THUNDERSTORM BACKGROUND                               */
  /*  Loads the WebGL scene as a module; the CSS gradient stays as the   */
  /*  fallback when WebGL is unavailable or motion is reduced.          */
  /* ------------------------------------------------------------------ */
  function initThunderstorm() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    if (!document.getElementById("thunder-bg")) {
      const bg = document.createElement("div");
      bg.id = "thunder-bg";
      bg.setAttribute("aria-hidden", "true");
      document.body.insertBefore(bg, document.body.firstChild);
    }

    const loader = document.createElement("script");
    loader.type = "module";
    loader.src = "assets/js/thunderstorm.js";
    loader.onerror = function () { /* keep the static gradient fallback */ };
    document.head.appendChild(loader);
  }

  /* ------------------------------------------------------------------ */
  /*  INIT                                                              */
  /* ------------------------------------------------------------------ */
  renderHeader();
  renderSidebar();
  bindThemeToggles();
  initSidebar();
  initSearch();
  initHeaderAuth();
  renderHomeData();
  initThunderstorm();
})();
