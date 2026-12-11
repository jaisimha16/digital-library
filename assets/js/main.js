/* ==========================================================================
   DIGITAL LIBRARY — MAIN APPLICATION JAVASCRIPT
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------ */
  /*  Theme Management                                                  */
  /* ------------------------------------------------------------------ */
  const THEME_KEY = "dl-theme";
  const themeToggles = document.querySelectorAll(".theme-toggle");
  const html = document.documentElement;

  function getSavedTheme() {
    return localStorage.getItem(THEME_KEY) || "light";
  }

  function setTheme(theme) {
    if (theme === "dark") {
      html.setAttribute("data-theme", "dark");
      localStorage.setItem(THEME_KEY, "dark");
    } else {
      html.removeAttribute("data-theme");
      localStorage.setItem(THEME_KEY, "light");
    }
    updateThemeIcons();
  }

  function updateThemeIcons() {
    const isDark = html.hasAttribute("data-theme");
    themeToggles.forEach((toggle) => {
      const sun = toggle.querySelector(".sun-icon");
      const moon = toggle.querySelector(".moon-icon");
      if (sun && moon) {
        if (isDark) {
          sun.style.display = "none";
          moon.style.display = "block";
        } else {
          sun.style.display = "block";
          moon.style.display = "none";
        }
      }
    });
  }

  themeToggles.forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const isDark = html.hasAttribute("data-theme");
      setTheme(isDark ? "light" : "dark");
    });
  });

  // Initialize theme
  setTheme(getSavedTheme());

  /* ------------------------------------------------------------------ */
  /*  Sidebar (Desktop collapse + Mobile drawer)                        */
  /* ------------------------------------------------------------------ */
  const sidebar = document.getElementById("appSidebar");
  const sidebarOverlay = document.getElementById("sidebarOverlay");
  const menuToggle = document.getElementById("mobileMenuToggle");
  let isCollapsed = false;

  function toggleSidebar() {
    isCollapsed = !isCollapsed;
    if (window.innerWidth > 1024) {
      sidebar.classList.toggle("collapsed", isCollapsed);
    } else {
      sidebar.classList.toggle("open", !isCollapsed);
      sidebarOverlay.classList.toggle("active", !isCollapsed);
      isCollapsed = false; // mobile uses open/close, not collapse
    }
  }

  function closeSidebar() {
    if (window.innerWidth <= 1024) {
      sidebar.classList.remove("open");
      sidebarOverlay.classList.remove("active");
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", toggleSidebar);
  }

  if (sidebarOverlay) {
    sidebarOverlay.addEventListener("click", closeSidebar);
  }

  // Close sidebar on resize if switching from mobile to desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024) {
      sidebar.classList.remove("open");
      sidebarOverlay.classList.remove("active");
    }
  });

  /* ------------------------------------------------------------------ */
  /*  Active Nav Highlight                                              */
  /* ------------------------------------------------------------------ */
  const navLinks = document.querySelectorAll(".nav-link, .sidebar-item");
  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      // Only for same-page anchors; full page navigation handled by browser
      navLinks.forEach((l) => l.classList.remove("active"));
      this.classList.add("active");
      closeSidebar();
    });
  });

  /* ------------------------------------------------------------------ */
  /*  Search Toggle (Desktop)                                           */
  /* ------------------------------------------------------------------ */
  const searchBtns = document.querySelectorAll("#desktopSearchBtn, #mobileSearchBtn");
  searchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.querySelector("#desktopSearchBtn + input, .hero-search input, .mobile-search input");
      const target = document.querySelector(".hero-search input") || document.querySelector(".mobile-search input");
      if (target) {
        target.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  });

  /* ------------------------------------------------------------------ */
  /*  Login / Register Button                                           */
  /* ------------------------------------------------------------------ */
  const loginBtn = document.getElementById("loginBtn");
  const userAvatar = document.getElementById("userAvatar");
  const isLoggedIn = localStorage.getItem("dl-logged-in") === "true";
  const userName = localStorage.getItem("dl-user-name") || "U";

  if (isLoggedIn) {
    loginBtn.style.display = "none";
    userAvatar.style.display = "flex";
    userAvatar.querySelector("span").textContent = userName.charAt(0).toUpperCase();
    userAvatar.addEventListener("click", () => {
      alert("Profile page coming soon!");
    });
  }

  if (loginBtn) {
    loginBtn.addEventListener("click", () => {
      if (isLoggedIn) return;
      const name = prompt("Enter your name to login:");
      if (name) {
        localStorage.setItem("dl-logged-in", "true");
        localStorage.setItem("dl-user-name", name);
        location.reload();
      }
    });
  }

  /* ------------------------------------------------------------------ */
  /*  Mock Data — Subjects                                              */
  /* ------------------------------------------------------------------ */
  const subjects = [
    {
      id: "ds",
      name: "Data Science",
      icon: "fa-solid fa-chart-line",
      color: "blue",
      stats: ["5 Modules", "42 Resources"],
    },
    {
      id: "cc",
      name: "Cloud Computing",
      icon: "fa-solid fa-cloud",
      color: "cyan",
      stats: ["4 Modules", "38 Resources"],
    },
    {
      id: "py",
      name: "Python Programming",
      icon: "fa-brands fa-python",
      color: "blue",
      stats: ["6 Modules", "55 Resources"],
    },
    {
      id: "java",
      name: "Java Programming",
      icon: "fa-brands fa-java",
      color: "cyan",
      stats: ["5 Modules", "48 Resources"],
    },
    {
      id: "cpp",
      name: "C and C++",
      icon: "fa-brands fa-cuttlefish",
      color: "blue",
      stats: ["5 Modules", "52 Resources"],
    },
    {
      id: "dsa",
      name: "Data Structures & Algorithms",
      icon: "fa-solid fa-sitemap",
      color: "cyan",
      stats: ["8 Modules", "94 Resources"],
    },
    {
      id: "dbms",
      name: "Database Management Systems",
      icon: "fa-solid fa-database",
      color: "blue",
      stats: ["6 Modules", "61 Resources"],
    },
    {
      id: "os",
      name: "Operating Systems",
      icon: "fa-solid fa-layer-group",
      color: "cyan",
      stats: ["5 Modules", "44 Resources"],
    },
    {
      id: "cn",
      name: "Computer Networks",
      icon: "fa-solid fa-network-wired",
      color: "blue",
      stats: ["5 Modules", "49 Resources"],
    },
    {
      id: "ai",
      name: "AI & Machine Learning",
      icon: "fa-solid fa-robot",
      color: "cyan",
      stats: ["7 Modules", "73 Resources"],
    },
    {
      id: "bigdata",
      name: "Big Data Analytics",
      icon: "fa-solid fa-database",
      color: "blue",
      stats: ["4 Modules", "36 Resources"],
    },
    {
      id: "web",
      name: "Web Development",
      icon: "fa-solid fa-code",
      color: "cyan",
      stats: ["6 Modules", "58 Resources"],
    },
    {
      id: "se",
      name: "Software Engineering",
      icon: "fa-solid fa-laptop-code",
      color: "blue",
      stats: ["5 Modules", "41 Resources"],
    },
    {
      id: "cyber",
      name: "Cyber Security",
      icon: "fa-solid fa-shield-halved",
      color: "cyan",
      stats: ["4 Modules", "39 Resources"],
    },
  ];

  const subjectsGrid = document.getElementById("subjectsGrid");
  if (subjectsGrid) {
    subjectsGrid.innerHTML = subjects
      .map(
        (s) => `
      <a href="#" class="subject-card slide-up">
        <div class="subject-header">
          <div class="subject-icon ${s.color}">
            <i class="${s.icon}"></i>
          </div>
          <div class="subject-info">
            <h3>${s.name}</h3>
            <p>Computer Science & Engineering</p>
          </div>
        </div>
        <div class="subject-stats">
          <div class="stat-item">
            <div class="stat-value">${s.stats[0]}</div>
            <div class="stat-label">Modules</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">${s.stats[1]}</div>
            <div class="stat-label">Resources</div>
          </div>
        </div>
      </a>
    `
      )
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /*  Mock Data — Featured Resources                                    */
  /* ------------------------------------------------------------------ */
  const featured = [
    {
      title: "Introduction to Python Programming",
      type: "PDF",
      category: "Lecture Notes",
      size: "2.4 MB",
      pages: 48,
      icon: "fa-solid fa-file-pdf",
      iconColor: "text-red-500",
    },
    {
      title: "Data Structures - Arrays & Linked Lists",
      type: "Video",
      category: "Tutorial",
      size: "15:30",
      pages: "",
      icon: "fa-solid fa-play",
      iconColor: "text-blue-500",
    },
    {
      title: "DBMS Normalization Guide",
      type: "E-book",
      category: "Reference Material",
      size: "5.1 MB",
      pages: 112,
      icon: "fa-solid fa-book",
      iconColor: "text-green-500",
    },
    {
      title: "OS Process Scheduling Experiment",
      type: "Lab",
      category: "Experiment Manual",
      size: "1.8 MB",
      pages: 24,
      icon: "fa-solid fa-flask",
      iconColor: "text-yellow-500",
    },
  ];

  const featuredGrid = document.getElementById("featuredGrid");
  if (featuredGrid) {
    featuredGrid.innerHTML = featured
      .map(
        (r) => `
      <article class="resource-card slide-up">
        <div class="resource-thumb">
          <div class="resource-type" style="color:var(--color-${r.iconColor.replace("text-", "")});">
            <i class="${r.icon}"></i>
          </div>
        </div>
        <div class="resource-content">
          <div class="resource-meta">
            <span>${r.type}</span>
            <span class="dot"></span>
            <span>${r.category}</span>
          </div>
          <h4 class="resource-title">${r.title}</h4>
          <p class="resource-description">${r.category} for Computer Science students.</p>
          <div class="resource-actions">
            <button class="btn btn-primary">${r.type === "Video" ? "Watch" : "View"}</button>
            <button class="btn btn-ghost"><i class="fa-solid fa-download"></i></button>
          </div>
        </div>
      </article>
    `
      )
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /*  Mock Data — Announcements                                         */
  /* ------------------------------------------------------------------ */
  const announcements = [
    {
      title: "New: AI & Machine Learning Module Added",
      time: "2 hours ago",
      icon: "fa-solid fa-robot",
    },
    {
      title: "Python Lab Experiment Manuals Updated",
      time: "5 hours ago",
      icon: "fa-solid fa-file-pdf",
    },
    {
      title: "Web Development Workshop Registration Open",
      time: "1 day ago",
      icon: "fa-solid fa-calendar",
    },
    {
      title: "Cyber Security Seminar - This Friday",
      time: "2 days ago",
      icon: "fa-solid fa-shield-halved",
    },
  ];

  const announcementsGrid = document.getElementById("announcementsGrid");
  if (announcementsGrid) {
    announcementsGrid.innerHTML = announcements
      .map(
        (a) => `
      <div class="announcement-card slide-up">
        <div class="announcement-icon"><i class="${a.icon}"></i></div>
        <div class="announcement-content">
          <h4>${a.title}</h4>
          <p>Stay updated with the latest learning resources and academic events.</p>
          <span class="announcement-time">${a.time}</span>
        </div>
      </div>
    `
      )
      .join("");
  }

  /* ------------------------------------------------------------------ */
  /*  Toast Helper                                                      */
  /* ------------------------------------------------------------------ */
  window.showToast = function (message, type = "info") {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  };

  /* ------------------------------------------------------------------ */
  /*  Initialize                                                        */
  /* ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    // Close mobile search if clicking elsewhere
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".mobile-search")) {
        // nothing needed
      }
    });
  });
})();
