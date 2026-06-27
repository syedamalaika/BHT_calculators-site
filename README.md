# Advanced Calculator Suite

![Advanced Calculator Suite](https://img.shields.io/badge/Version-1.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![HTML5](https://img.shields.io/badge/HTML5-%23E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-%231572B6?logo=css3&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-%237952B3?logo=bootstrap&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6-%23F7DF1E?logo=javascript&logoColor=black)

A **premium, modern, fully responsive** web application suite containing **8 specialized calculators**, built as a professional internship project using pure HTML, CSS, Bootstrap 5, and Vanilla JavaScript — no frameworks, no jQuery.

---

## ✨ Features

### 🎨 Design
- Glassmorphism UI with soft shadows and backdrop blur
- Smooth CSS animations (slide-up, fade, wave)
- Button ripple effects on every interaction
- Dark / Light mode toggle with persistent preference
- Fully responsive across Desktop, Tablet, and Mobile
- Premium color palette (`#2563EB` primary, `#38BDF8` accent)

### 🧮 Calculators
| Calculator | Key Features |
|---|---|
| **Standard** | Arithmetic, %, 1/x, x², √, brackets, +/-, keyboard support |
| **Scientific** | sin/cos/tan, inverse trig, log, ln, xʸ, n!, π, e, abs, mod, random, DEG/RAD |
| **Age** | Precise age in Y/M/D/H/Min/Sec, next birthday countdown, leap year, day of birth |
| **Date Difference** | Years/Months/Days/Weeks, working vs. weekend day count |
| **BMI** | Metric & Imperial, progress bar, category color, healthy range, health tips |
| **Percentage** | 4 modes: find %, value of %, increase/decrease, percentage change |
| **Discount** | Original price, discount %, tax %, shipping — final price + total savings |
| **GPA** | Unlimited subjects, credits, A+ → F grades, semester GPA, performance level |

### 📋 History
- All calculations saved to **LocalStorage** automatically
- Search through history in real-time
- Delete individual records or clear all at once
- Export history as **JSON** file

### 💡 UX
- Toast notifications for every action
- Validation on every input with user-friendly error messages
- Dashboard with animated stat cards, live clock, and quick-access buttons
- Smooth section transitions
- ARIA labels for accessibility

---

## 🛠 Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Semantic page structure |
| CSS3 | Glassmorphism styling, animations, dark mode |
| Bootstrap 5 | Responsive grid, nav, pills, badges, modals |
| Vanilla JavaScript ES6 | All calculator logic, DOM manipulation, LocalStorage |
| Google Fonts (Inter) | Premium typography |
| Font Awesome 6 | Icons throughout the UI |

---

## 📁 Folder Structure

```
Advanced-Calculator-Suite/
│
├── index.html              # Main single-page application
│
├── css/
│   └── style.css           # Full custom stylesheet (theme vars, glass, animations)
│
├── js/
│   ├── app.js              # Core app: navigation, theme toggle, toasts, ripple
│   ├── history.js          # LocalStorage CRUD + export
│   ├── standard.js         # Standard calculator logic + keyboard support
│   ├── scientific.js       # Scientific calculator + trig/log evaluation
│   ├── age.js              # Age calculator logic
│   ├── dateDifference.js   # Date difference with working/weekend day count
│   ├── bmi.js              # BMI with metric/imperial + health tips
│   ├── percentage.js       # 4-mode percentage calculator
│   ├── discount.js         # Discount + tax + shipping calculator
│   └── gpa.js              # Dynamic GPA calculator with grade mapping
│
├── assets/
│   ├── icons/              # (Reserved for custom icons)
│   └── images/             # (Reserved for screenshots)
│
└── README.md               # This file
```

---

## ⚙️ Installation

No installation or build tools required. The project runs directly in any modern web browser.

```bash
# 1. Clone or download the project
git clone https://github.com/yourusername/advanced-calculator-suite.git

# 2. Navigate to the project folder
cd advanced-calculator-suite
```

---

## 🚀 How to Run

**Option 1 — Direct Open:**
Simply open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).

**Option 2 — Local Dev Server (recommended to avoid CORS):**
```bash
# Using VS Code Live Server extension: Right-click index.html → "Open with Live Server"

# OR using Python
python -m http.server 8000
# Then visit: http://localhost:8000
```

---

## 📸 Screenshots

> _(Add screenshots of Dashboard, Standard Calculator, Scientific Calculator, BMI, GPA, and History sections here)_

---

## 🔮 Future Improvements

- [ ] Unit Converter (length, weight, temperature, speed)
- [ ] Currency Converter with live exchange rates (via API)
- [ ] Loan / EMI Calculator
- [ ] Tax Calculator
- [ ] PWA (Progressive Web App) offline support
- [ ] Export history as CSV / PDF
- [ ] Custom themes / accent colors
- [ ] Calculator widget embed mode

---

## 📄 License

This project is licensed under the **MIT License** — free to use, modify, and distribute for educational and commercial purposes.

---

## 👨‍💻 Developer Credits

**Project:** Advanced Calculator Suite  
**Type:** Professional Internship Project — ByteHex  
**Stack:** HTML5 · CSS3 · Bootstrap 5 · Vanilla JavaScript ES6  
**Version:** 1.0.0  

> Built with ❤️ for quality, accessibility, and real-world usability.
