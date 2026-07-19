# Aetheria Calc | Premium Tactile Calculator

A modern, professional, and fully responsive web-based Basic Calculator application built using semantic HTML5, vanilla CSS3, and pure JavaScript. Designed with clean dark-mode aesthetics, tactile micro-animations, real-time expression preview, and hardware keyboard mappings.

## 🚀 Features

- **Semantic HTML5:** Structured for accessibility with complete ARIA role mapping.
- **Modern Dark-Mode Design:** Premium interface with slate obsidian, neon/amber accents, glowing indicators, and glassmorphic panels.
- **Real-Time Result Preview:** Evaluates the mathematical formula dynamically as you type and displays the preview below the expression.
- **Standard Precedence Evaluator (BODMAS/PEMDAS):** Evaluates multi-operator expressions honoring standard algebraic order of operations rather than strict left-to-right.
- **Robust Input Protection:** Prevents duplicate operators, invalid decimal sequences, and handles division-by-zero gracefully with localized error banners.
- **Tactile Button Feedback:** Click animations on click, plus simulated button press animations when using the hardware keyboard.
- **Full Hardware Keyboard Bindings:**
  - `0`-`9` for digits.
  - `.` for decimals.
  - `+`, `-`, `*` (or `x`), `/` for operators.
  - `%` for percentages.
  - `Enter` or `=` for result evaluation.
  - `Backspace` to delete the last character or backtrack through operators.
  - `Escape` or `Delete` to clear all state (AC).

---

## 📁 Project Structure

```text
image/
├── index.html   # Main layout structure & keyboard grid
├── style.css    # Typography, squircles, interactive glow, layout, and responsiveness
└── script.js    # Input states, precedence math evaluator, and keyboard listener
```

---

## 🛠️ How to Run the Project

No dependencies, server setups, or build steps are required. Simply open `index.html` directly in any web browser:

1. Double-click the `index.html` file or open it using your web browser:
   - **Chrome / Edge / Firefox:** `File -> Open File` and select `index.html`.

---

## 🎨 Design Systems & Typography

- **Fonts:** Outfits (for display and digits) and Inter (for labels/status).
- **Colors:** Deep matte carbon (`#171821`), obsidian shadow (`#0f1015`), indigo/purple operators (`#5e5ce6`), and soft warning reds (`#ff3b30`).
