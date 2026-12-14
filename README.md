<div align="center">

# DIGITAL LIBRARY

### *Knowledge Without Limits*

A premium, THOR / ASGARD-inspired academic web platform for exploring learning resources, practicing code, and presenting a cinematic student-focused digital library experience.

[![Live Website](https://img.shields.io/badge/Live_Website-Visit_Digital_Library-D6AD60?style=for-the-badge&logo=githubpages&logoColor=white)](https://jaisimha16.github.io/digital-library/)
[![GitHub Repository](https://img.shields.io/badge/GitHub-Repository-101827?style=for-the-badge&logo=github&logoColor=white)](https://github.com/jaisimha16/digital-library)

**Live Website:** https://jaisimha16.github.io/digital-library/

</div>

---

## Overview

**Digital Library** is a static, front-end academic website designed with a cinematic THOR / ASGARD visual identity. It brings together subject learning spaces, study resources, coding practice, and profile/admin demo screens in one polished interface.

The project is built as a real browser-based website using HTML, CSS, and JavaScript, with a focus on responsive design, visual quality, and clear academic presentation.

## Live Demo

- **Website:** https://jaisimha16.github.io/digital-library/
- **Repository:** https://github.com/jaisimha16/digital-library

## Technology Stack

| Layer | Technology |
|---|---|
| Structure | HTML5 |
| Styling | CSS3 (custom properties, responsive layouts, theme tokens) |
| Interactivity | Vanilla JavaScript |
| Icons | Font Awesome 6 (CDN) |
| Fonts | Google Fonts (Cinzel, Inter, Fira Code) |
| Code Editor | Monaco Editor (CDN, browser-based) |
| Hosting | GitHub Pages |

> This project is intentionally lightweight and runs as a static website with no build step and no package dependencies.

## Major Features

- **THOR / ASGARD-inspired visual design** — A premium midnight navy, royal gold, and lightning-blue interface with cinematic styling.
- **Cinematic 3D lightning atmosphere** — Animated storm/canvas atmosphere on the homepage for a dramatic first impression.
- **Student ID card** — A styled digital student identity card on the homepage with saved profile details in the browser.
- **Dark Mode and Asgard Ivory Light Mode** — Theme toggle with support for dark, light, and system preference handling.
- **Cloud Computing learning categories** — Dedicated Cloud Computing page with five category sections: **Experiments, Modules, Tools, Resources, and Projects** (placeholder sections ready for future content).
- **Data Science Laboratory external learning link** — Subjects page includes a direct external link to the Data Science Laboratory website.
- **Coding editor with 8 supported languages** — Browser-based Monaco editor supporting **Python, C, C++, Java, JavaScript, HTML, CSS, and SQL**.
- **Practice problems** — Built-in coding practice problem starters that load into the editor.
- **Projects, Library, Videos, and Labs pages** — Dedicated pages for project listings, learning resources, video content, and lab content.
- **Login, Profile, and Admin demo features** — Front-end demo login/role flow, profile page, and admin dashboard UI with browser-stored demo behavior.

## Project Pages

| Page | Purpose |
|---|---|
| `index.html` | Homepage with cinematic hero, student ID card, and key sections |
| `subjects.html` | Subject entry page (Cloud Computing and Data Science Laboratory) |
| `cloud.html` | Cloud Computing categories (Experiments, Modules, Tools, Resources, Projects) |
| `library.html` | Digital library/resource browsing |
| `videos.html` | Video learning section |
| `labs.html` | Lab content section |
| `coding.html` | Browser coding editor and practice problems |
| `projects.html` | Projects showcase |
| `profile.html` | User profile page |
| `login.html` | Demo login page |
| `admin.html` | Front-end admin dashboard demo |
| `about.html` | About page |
| `contact.html` | Contact page |

## Project Structure

```text
digital-library/
├── index.html
├── subjects.html
├── cloud.html
├── library.html
├── videos.html
├── labs.html
├── coding.html
├── projects.html
├── profile.html
├── login.html
├── admin.html
├── about.html
├── contact.html
├── .gitignore
├── assets/
│   ├── css/
│   │   ├── variables.css      # Theme tokens (dark/light), colors, typography
│   │   ├── layout.css         # Shared layout, header, sidebar, responsive structure
│   │   └── components.css     # Reusable UI components and surfaces
│   ├── js/
│   │   ├── main.js            # Shared UI behavior, theme handling, navigation
│   │   └── thunderstorm.js    # Homepage cinematic thunderstorm effect
│   └── images/
│       ├── favicon.svg
│       ├── logo.svg
│       ├── starfield.svg
│       └── student-j14.png
└── pages/                     # Reserved folder for additional page assets/content
```

## Local Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/jaisimha16/digital-library.git
   ```
2. **Open the project folder**
   ```bash
   cd digital-library
   ```
3. **Start a local static server**
   ```bash
   python -m http.server 8765
   ```
4. **Open in your browser**
   ```text
   http://127.0.0.1:8765/
   ```

## Demo Notes & Limitations

This project is a **front-end static website**. Some features are intentionally demo-only:

- **Login/Admin access is demo-only.** The role/login state is stored in browser `localStorage` for front-end demonstration and is **not secure authentication**.
- **Admin actions are not persistent on a server.** Add/edit/delete-style actions in the admin demo are UI demonstrations and are not backed by a real database.
- **Coding "Run" is browser-limited.** HTML/CSS/JavaScript preview works in the browser. Languages such as Python, C, C++, Java, and SQL require a real backend/execution environment and are not executed on a server by this static site.
- **Cloud Computing category content is currently placeholder-based.** The category structure is ready, and content can be added later.
- **LocalStorage-based settings** (theme/profile/demo preferences) are stored per browser/device.

## Author

**Satharu Jayasimha Reddy**

- GitHub: https://github.com/jaisimha16
- Project Repository: https://github.com/jaisimha16/digital-library
- Live Website: https://jaisimha16.github.io/digital-library/

---

<div align="center">

**DIGITAL LIBRARY**  
*Knowledge Without Limits*

</div>
