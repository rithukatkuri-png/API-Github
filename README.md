# GitNova 🔍

> Discover GitHub profiles at the speed of thought.

A modern, responsive GitHub profile explorer built with vanilla HTML, CSS, and JavaScript using the GitHub REST API. Features a sleek dark/light mode toggle, animated UI, and real-time profile data.

---

## ✨ Features

| Feature | Details |
| --- | --- |
| 🔎 User Search | Search any GitHub username instantly |
| 👤 Profile Display | Avatar, full name, bio, location, company, blog, email, Twitter |
| 📊 Stats Cards | Repositories, Followers, Following, Gists |
| 📁 Top Repositories | Top 9 repos sorted by stars with language, stars & forks |
| ⏳ Loading Spinner | Animated spinner with dot-trail text while fetching |
| ❌ Error Handling | Distinct messages for 404, rate limits, and network failures |
| ⚡ Quick Search | One-click chips for popular developers |
| 🌙 Dark / Light Mode | Toggle with smooth transition, preference saved to localStorage |
| 📱 Fully Responsive | Optimized for desktop, tablet, and mobile |

---

## 🎨 Color Palette

| Name | Hex | Usage |
| --- | --- | --- |
| Midnight Blue | `#0d1b2a` | Dark mode background |
| Indigo | `#4b0082` | Blob accent, borders |
| Medium Orchid | `#ba55d3` | Primary accent, icons |
| Crimson | `#dc143c` | Error states, spinner |
| Deep Pink | `#c2185b` | Buttons, gradients |
| Lavender White | `#f0eeff` | Light mode background |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic structure
- **CSS3** — Custom properties, Grid, Flexbox, animations, glassmorphism
- **Vanilla JavaScript** — Fetch API, async/await, Promise.all
- **GitHub REST API v3** — User profiles & repositories
- **Font Awesome 6** — Icons (CDN)

---

## 📁 Project Structure

```text
github api/
├── index.html    # App structure & markup
├── style.css     # All styles (dark + light mode)
├── script.js     # API logic, rendering, theme toggle
└── README.md     # Project documentation
```

---

## 🚀 How to Run

No build step or server required — just open `index.html` in any modern browser.

```bash
# Clone or download the project, then simply open:
index.html
```

---

## 🌙 Dark / Light Mode

- Click the toggle button at the top-right of the page
- The icon switches between 🌙 moon (dark) and ☀️ sun (light)
- Your preference is automatically saved to `localStorage` and restored on next visit

---

## ⚠️ Error Handling

| Scenario | Message Shown |
| --- | --- |
| Username not found | "User Not Found" with a retry button |
| GitHub API rate limit (403) | "Rate Limit Exceeded" |
| Generic HTTP error | "Something Went Wrong" with status code |
| No internet connection | "No Internet Connection" |
| Network failure | "Network Error" |

---

## 📸 Quick Search Suggestions

Try these usernames with the quick-search chips:

- `torvalds` — Creator of Linux
- `gaearon` — Creator of Redux / React core team
- `sindresorhus` — Prolific open-source developer
- `addyosmani` — Google Chrome engineering lead

---

## 📄 License

Built for educational purposes. Uses the public [GitHub REST API](https://docs.github.com/en/rest).

---

Built with ❤️ using the GitHub REST API | GitNova © 2026
