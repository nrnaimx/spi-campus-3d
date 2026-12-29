<div align="center">

<img src="logo.png" alt="Sylhet Polytechnic Institute logo" width="110" />

# 🏛️ SPI Campus 3D

### সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট — Interactive 3D Campus Tour

**Walk, fly, and explore the campus of Sylhet Polytechnic Institute (SPI) right in your browser —
no install, no build step, just open the link.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-spi--campus--3d.vercel.app-0ea5e9?style=for-the-badge)](https://spi-campus-3d.vercel.app)
[![Three.js](https://img.shields.io/badge/Three.js-r128-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![No Build Step](https://img.shields.io/badge/Build_Step-None_Required-22c55e?style=for-the-badge)](#-run-it-locally)

[**▶️ Open the live tour**](https://spi-campus-3d.vercel.app) · [Features](#-features) · [Tour stops](#-tour-stops) · [Run locally](#-run-it-locally) · [Tech stack](#-tech-stack)

<img src="og-preview.webp" alt="SPI Campus 3D — preview of the 3D campus" width="880" />

</div>

---

## 📖 About

**SPI Campus 3D** is an interactive, browser-based 3D recreation of the **Sylhet Polytechnic Institute (সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট)** campus in Sylhet, Bangladesh. The whole scene — buildings, gates, playing fields, the pond, the railway line, trees, roads, and even the Surma River side — is built procedurally in code with [Three.js](https://threejs.org/) and rendered in real time with WebGL.

The interface is in **Bangla**, matching the institute's own identity. An automatic cinematic camera glides from place to place, but you can take over at any moment: jump to any of the **22 tour stops**, switch between **day, evening, night, cloudy, and rainy** moods, drop into **walk mode**, hide the UI for a clean **video view**, or click a building on the **live mini-map** to fly straight there.

> 🎓 Whether you are a current student feeling nostalgic, a new student finding your way around, or just curious about one of Bangladesh's oldest polytechnic institutes (est. 1955) — this tour is for you.

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🎬 | **Cinematic auto-tour** | The camera automatically flies between campus landmarks, with a caption card naming each place. Pause or resume anytime. |
| 📍 | **22 tour stops** | One-tap chips for every landmark — from the Main Gate (১ · মেইন গেট) to Surma Hostel (১১ · সুরমা ছাত্রাবাস) — ordered by the numbered campus map. |
| 🌦️ | **Time & weather modes** | Day (দিন), evening (সন্ধ্যা), night (রাত), cloudy (মেঘলা), and rain (🌧️ বৃষ্টি) — lighting, sky, and atmosphere change with each mode. |
| 🚶 | **Walk mode** | Switch from the flying camera to a ground-level walk (হেঁটে দেখো) and explore the campus on foot. |
| 🗺️ | **Live mini-map** | A top-down campus map (north ↑) with coordinates `24.88420° N, 91.85805° E`. Click any building on the map to fly to it. |
| ℹ️ | **Campus info panel** | Facts about the institute — history, area, students, technologies, hostels, location, and architects — plus a description of the selected place. |
| 🎥 | **Video view** | Hide every control (শুধু ভিডিও ভিউ) for a clean, full-screen scene — perfect for screen recording. |
| 👨‍💻 | **Creator panel** | A built-in profile card for the maker, with links to the SPI Facebook page and group. |
| 📱 | **Responsive UI** | Glassmorphism control bar and panels that adapt from desktop down to mobile screens. |
| ⚡ | **Zero build, zero install** | Plain HTML, CSS, and JavaScript. No bundler, no framework, no `node_modules` — just static files. |

## 🧭 Tour stops

The tour follows the numbered campus map (১–১১), with additional landmarks in between:

| # | Stop | বাংলা |
|---|---|---|
| — | Whole Campus | পুরো ক্যাম্পাস |
| 1 | Main Gate | মেইন গেট |
| 2 | Old Hall | পুরাতন হল |
| — | Grass Field | ঘাসের মাঠ |
| 3 | Playing Field | খেলার মাঠ |
| 4 | Technical Regional Office | কারিগরি আঞ্চলিক কার্যালয় |
| — | Canteen | ক্যান্টিন |
| — | Vision Library | ভিশন লাইব্রেরি |
| 5 | Railway Line | রেললাইন |
| — | Power Sub-Station | পাওয়ার সাব-স্টেশন |
| 6 | Gate-2 | গেট-২ |
| — | Shaheed Minar | শহিদ মিনার |
| 7 | Academic Building | একাডেমিক ভবন |
| 8 | Pond | পুকুর |
| — | Teachers' Quarters | শিক্ষকদের কোয়ার্টার |
| — | Jame Mosque | জামে মসজিদ |
| 9 | Large Playing Field | বড় খেলার মাঠ |
| 10 | Computer Building | কম্পিউটার ভবন |
| — | Girls' Hostel | গার্লস হোস্টেল |
| 11 | Surma Hostel | সুরমা ছাত্রাবাস |
| — | Bicycle Stand | সাইকেল স্ট্যান্ড |
| — | Surma River & Shops | সুরমা নদী ও দোকানপাট |

## 🎓 The institute at a glance

| | |
|---|---|
| **Established** | 1955 |
| **Location** | Technical Road, Baraikandi, South Surma, Sylhet, Bangladesh — ~1 km west of Sylhet Railway Station |
| **EIIN / Code** | 133690 / 61016 |
| **Campus area** | ~20 acres (8.1 hectares) |
| **Students** | ~5,572 |
| **Facilities** | 18 classrooms · 16 workshops · 12 labs · 3 hostels (2 boys', 1 girls') |
| **Technologies (7)** | Civil, Electrical, Mechanical, Computer (CST), Electronics, Power, Electromedical (EMT) — 1st & 2nd shift, ~1,300 seats per intake |
| **Architects** | Mazharul Islam & Stanley Tigerman |
| **Official website** | [sylhet.polytech.gov.bd](https://sylhet.polytech.gov.bd) |

## 🛠️ Tech stack

| Layer | Technology |
|---|---|
| **3D engine** | [Three.js](https://threejs.org/) r128 (WebGL), loaded from CDN |
| **Language** | Vanilla JavaScript — no framework |
| **Markup & styling** | HTML5 + hand-written CSS (glassmorphism UI, responsive layout) |
| **Fonts** | [Hind Siliguri](https://fonts.google.com/specimen/Hind+Siliguri) for Bangla text, via Google Fonts |
| **Scene** | Fully procedural — buildings, roads, fields, pond, railway, trees, and river are generated in code; no external 3D model files |
| **Hosting** | [Vercel](https://vercel.com/) (static deployment) |
| **Build tools** | None 🎉 |

## 🚀 Run it locally

No dependencies to install and nothing to compile.

```bash
# 1. Clone the repository
git clone https://github.com/nrnaimx/spi-campus-3d.git
cd spi-campus-3d

# 2. Serve the folder with any static server, e.g.:
python3 -m http.server 8000
#    …or, if you prefer Node:
#    npx serve .

# 3. Open it in your browser
#    http://localhost:8000
```

> 💡 **Tip:** A local server is recommended (rather than opening `index.html` directly) so the CDN scripts, fonts, and images load exactly as they do in production. An internet connection is needed for the Three.js CDN and Google Fonts.

## 📁 Project structure

```text
spi-campus-3d/
├── index.html            # Page shell — UI panels, control bar, tour chips
├── css/
│   ├── base.css          # Layout, typography, and global styles
│   ├── panels.css        # Info / creator panels and mini-map
│   └── responsive.css    # Mobile and small-screen adjustments
├── js/
│   ├── data.js           # Tour stops, place descriptions, campus facts
│   ├── scene.js          # Renderer, camera, lights, sky, weather
│   ├── materials.js      # Shared colors and materials
│   ├── helpers.js        # Reusable builders (boxes, trees, signs, …)
│   ├── world.js          # The campus itself — buildings, roads, fields
│   ├── minimap.js        # Live top-down campus map
│   └── main.js           # Tour logic, modes, and UI wiring
├── logo.png              # SPI logo
├── bd-govt-logo.png      # Government of Bangladesh emblem (gate signage)
├── logo-gate2.png        # Gate-2 signage logo
├── creator.webp          # Creator profile photo
├── og-preview.webp       # Social-media preview image
├── MAP_NOTES.md          # Notes on how the layout follows the campus map
└── README_BANGLA.txt     # Bangla project notes
```

## 🗺️ A note on accuracy

The layout follows the numbered campus map and satellite imagery as closely as practical — see [`MAP_NOTES.md`](MAP_NOTES.md) for the details. It is a stylized, lovingly made tribute rather than a survey-grade model, so small details (exact building colors, tree positions, signboards) may differ from the real campus. Corrections from students and alumni are very welcome!

## 🤝 Contributing

Found a building in the wrong place, a missing landmark, or a name spelled differently on campus? Contributions are welcome:

1. **Fork** this repository.
2. Create a branch: `git checkout -b fix/my-improvement`
3. Make your change and test it locally (see [Run it locally](#-run-it-locally)).
4. Commit with a clear message and open a **pull request** describing what changed — a photo or map reference helps a lot for layout fixes.

You can also simply [open an issue](https://github.com/nrnaimx/spi-campus-3d/issues) with a suggestion or correction.

## 📄 License

No license file is included in this repository yet. Please contact the author before reusing the code or assets in your own project.

---

<div align="center">

**🌐 Live tour:** [spi-campus-3d.vercel.app](https://spi-campus-3d.vercel.app)

Made by [Naim Rahman](https://www.nrnaim.com)

</div>
