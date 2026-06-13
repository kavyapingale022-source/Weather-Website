# 🌤️ Atmosphere Glass — Modern Weather Dashboard

> A hyper-modern, cinematic weather dashboard built with glassmorphism aesthetics, dynamic particle backgrounds, and real-time meteorological data.

![Atmosphere Glass Preview](https://img.shields.io/badge/Status-Live-brightgreen?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## ✨ Features

- 🌍 **Automatic Location Detection** — Uses the browser Geolocation API to auto-detect your location with a 5-second smart fallback.
- 🔍 **City Search with Autocomplete** — Real-time search suggestions powered by the Open-Meteo Geocoding API.
- 🌡️ **Live Weather Data** — Fetches current conditions, hourly forecasts, and 7-day outlooks from Open-Meteo (no API key needed).
- 📊 **Interactive Temperature Graph** — A smooth cubic Bezier curve SVG timeline showing the next 12 hours with hover tooltips.
- 🎨 **Dynamic Themes** — Background gradients and particle animations automatically adapt to weather conditions:
  - ☀️ Clear — Sun ray flare glow
  - ☁️ Cloudy — Drifting cloud particles
  - 🌧️ Rainy — Animated rainfall drops
  - ❄️ Snowy — Floating snowflakes
  - ⛈️ Stormy — Heavy rain + lightning flash
- 📱 **Fully Responsive** — Desktop (12-column), Tablet (8-column), and Mobile (1-column) grid layouts.
- 🖥️ **Glassmorphism UI** — `backdrop-filter: blur(20px)` panels, translucent borders, and inner-glow highlights inspired by the Atmosphere Glass design system.

---

## 🚀 Live Demo

> [**Open Atmosphere Glass →**](https://kavyapingale022-source.github.io/Weather-Website/)

---

## 🛠️ Tech Stack

| Layer       | Technology                                 |
|-------------|---------------------------------------------|
| Structure   | HTML5 (Semantic elements)                   |
| Styling     | Vanilla CSS3 (Custom Properties, Grid, Flexbox) |
| Logic       | Vanilla JavaScript (ES6+)                  |
| Icons       | [Lucide Icons](https://lucide.dev/)         |
| Weather API | [Open-Meteo](https://open-meteo.com/) (Free, no key required) |
| Geocoding   | [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) |
| Reverse Geo | [BigDataCloud](https://www.bigdatacloud.com/free-api/free-reverse-geocode-to-city-api) |
| Fonts       | [Inter — Google Fonts](https://fonts.google.com/specimen/Inter) |

---

## 📂 Project Structure

```
Weather-Website/
├── index.html      # Main HTML layout with semantic structure
├── style.css       # Full design system, glassmorphic styles, animations
├── app.js          # Application logic, API calls, SVG graph renderer
└── DESIGN.md       # Atmosphere Glass design specification (colors, typography, spacing)
```

---

## 🎨 Design System

The UI is built on the **Atmosphere Glass** design specification defined in `DESIGN.md`:

| Token           | Value        | Usage                        |
|-----------------|--------------|------------------------------|
| Background      | `#0F1115`    | Core dark canvas             |
| Surface         | `#161B22`    | Card surfaces                |
| Amber Accent    | `#FFB800`    | Sunshine, heat alerts, today |
| Soft Blue       | `#0094FF`    | Rain, humidity, cool temps   |
| Font Family     | Inter         | All text — 300 to 700 weight |
| Border Radius   | `1.5rem`     | Primary glass panel corners  |
| Glass Blur      | `20px`       | `backdrop-filter` value      |

---

## ⚡ Running Locally

No build tools or package manager required. Just clone and serve:

```bash
# 1. Clone the repository
git clone https://github.com/kavyapingale022-source/Weather-Website.git

# 2. Enter the directory
cd Weather-Website

# 3. Serve with Python (or any static file server)
python -m http.server 8000

# 4. Open in your browser
# http://localhost:8000
```

---

## 🌐 Deploy to GitHub Pages

1. Go to your repository **Settings** on GitHub
2. Click **Pages** in the left sidebar
3. Under **Branch**, select `main` and folder `/root`
4. Click **Save** — your site will be live at:
   `https://kavyapingale022-source.github.io/Weather-Website/`

---

## 📸 Screenshots

| Desktop Dashboard | Mobile View |
|---|---|
| Glassmorphic hero panel with floating icon | Responsive stacked layout with swipeable forecast |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">
  Made with ❤️ by <a href="https://github.com/kavyapingale022-source">kavyapingale022-source</a>
</div>
