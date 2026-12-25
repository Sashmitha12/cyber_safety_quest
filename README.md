# 🛡️ CYBER SAFETY QUEST (G0400)

A high-intensity, futuristic **2D Arcade + Educational Cybersecurity Adventure** built with **HTML5 Canvas, CSS3, and Vanilla JavaScript**. No backend, no paid APIs, and 100% ready for **GitHub Pages** deployment!

🔗 **Live Repository:** https://github.com/Sashmitha12/cyber_safety_quest  
🚀 **GitHub Pages URL:** https://sashmitha12.github.io/cyber_safety_quest/

---

## 🎮 Key Features

- **Hard-Mode Arcade Action:** Control a hovering Cyber Hero inside a neon perspective arena, dodge malware mines, phishing drones, seeker orbs, and telegraphed laser beams while classifying incoming digital behaviors.
- **24 Progressive Playable Phases:**
  - **Level 1 — Cyber Safety Training (Phases 01–10):** Guided tutorial onboarding, single-card focus, visual hints, gradual speed escalation, **≥ 70% accuracy goal**.
  - **Level 2 — Advanced Cyber Threat Arena (Phases 11–24):** Simultaneous data nodes, live **Interactive Threat Pop-Ups** (Phishing Alerts, Fake Login Pages, Suspicious Downloads, Fake Prize Scams, Password Security Labs), competing hazards, **60-second Challenge Timer**, **≥ 80% accuracy goal**, culminating in the **Phase 24 Overlord Firewall AI Boss**!
- **56 Real-World Cybersecurity Behavior Cards:** Balanced 28 SAFE & 28 UNSAFE habits across Passwords, 2FA & OTP, Web Safety / HTTPS, Updates & Malware, Phishing, Privacy, and Network / Wi-Fi.
- **Procedural Web Audio Synthesizer:** Dynamic arcade SFX & ambient cyber pulse with ON/OFF toggle and zero external audio dependencies.
- **Full Desktop & Mobile Support:** Responsive layout, DPR-scaled canvas, keyboard + mouse + pointer drag + large touch buttons.
- **Persistent Progress (`localStorage`):** Tracks Best Score, Best Accuracy, Stars earned across all 24 phases, and Sound preferences.
- **Complete State Machine:** Main Menu, How to Play, Level & 24-Phase Select, Level 1, Level 2, Threat Alert Modal, Pause, Level Completed, Game Over, and Final Victory (`"CYBER HERO UNLOCKED! YOU ARE NOW A CYBER SAFETY CHAMPION!"`).

---

## 🕹️ Controls

| Action | Desktop | Mobile / Touch |
| :--- | :--- | :--- |
| Move Hero | `←` / `→` or `A` / `D` (or hold & drag canvas) | `◀` / `▶` buttons or drag arena |
| Micro-Dodge | `↑` / `↓` or `W` / `S` | Drag / slide vertically |
| Dash Boost | Hold `Shift` | Auto-smooth steering |
| Lock / EMP Pulse | `Spacebar` (clears close mines & re-locks card) | `⚡ PULSE` button |
| Mark **SAFE** | Click `SAFE` or press `1` / `Z` | Large `🛡️ SAFE` button |
| Mark **UNSAFE** | Click `UNSAFE` or press `2` / `X` | Large `⚠️ UNSAFE` button |
| Target Specific Card | Click directly on any falling card | Tap directly on card |
| Pause / Mute | `P` / `Esc` to pause, `M` to mute | HUD `⏸` / `🔊` icons |

---

## 🗺️ All 24 Phases

| Phase | Sector Name | Level | Focus | Target Acc |
| :---: | :--- | :---: | :--- | :---: |
| 01 | `BOOT SEQUENCE` | 1 | Password Basics (Hints ON) | ≥ 70% |
| 02 | `TWO-FACTOR GATE` | 1 | 2FA & OTP Protection | ≥ 70% |
| 03 | `ENCRYPTED TUNNEL` | 1 | HTTPS & Safe Browsing | ≥ 70% |
| 04 | `PATCH PROTOCOL` | 1 | Updates & Trusted Stores + Mines | ≥ 70% |
| 05 | `LINK SCANNER` | 1 | Suspicious URLs | ≥ 70% |
| 06 | `INBOX FIREWALL` | 1 | Unknown Attachments + Drones | ≥ 70% |
| 07 | `PRIVACY VAULT` | 1 | Personal Data & Oversharing | ≥ 70% |
| 08 | `WI-FI SENTINEL` | 1 | Public Wi-Fi & MITM Risks | ≥ 70% |
| 09 | `APP MARKET GUARD` | 1 | Dual Cards + App Trust | ≥ 70% |
| 10 | `TRAINING CAPSTONE` | 1 | Level 1 Final Exam | ≥ 70% |
| 11 | `PHISHING STORM` | 2 | Dual Nodes + Phishing Pop-Ups | ≥ 80% |
| 12 | `SPOOFED DOMAIN` | 2 | Fake Login URLs + Lasers | ≥ 80% |
| 13 | `TROJAN SWARM` | 2 | Suspicious Downloads + Seekers | ≥ 80% |
| 14 | `JACKPOT TRAP` | 2 | Fake Prize & QR Scams | ≥ 80% |
| 15 | `ENTROPY FORGE` | 2 | Password Strength Lab | ≥ 80% |
| 16 | `OTP INTERCEPT` | 2 | Triple Nodes + Social Engineering | ≥ 80% |
| 17 | `ZERO-DAY RIFT` | 2 | High-Speed Vulnerability Wave | ≥ 80% |
| 18 | `MITM CORRIDOR` | 2 | Public Wi-Fi Ambush | ≥ 80% |
| 19 | `RANSOMWARE LAB` | 2 | Attachment Barrage + Twin Alerts | ≥ 80% |
| 20 | `DEEPFAKE MIRAGE` | 2 | Impersonation & Privacy | ≥ 80% |
| 21 | `DARKNET CROSSFIRE` | 2 | Multi-Hazard Crossfire | ≥ 80% |
| 22 | `BOTNET OVERDRIVE` | 2 | Ultra-Speed Cascade | ≥ 80% |
| 23 | `BLACK ICE GAUNTLET` | 2 | Elite Pre-Boss Trial | ≥ 80% |
| 24 | `CORE OVERLORD` 👑 | 2 | Final Rogue AI Firewall Boss | ≥ 80% |

---

## 📁 Project Structure

```text
CYBER_SAFETY_QUEST/
├── index.html                    # Single-screen canvas arena & UI overlays
├── README.md                     # Documentation
├── LICENSE                       # MIT License
├── .nojekyll                     # Disable Jekyll on GitHub Pages
├── .github/workflows/pages.yml   # GitHub Pages auto-deploy workflow
├── assets/
│   ├── icons/                    # Favicon, shield, and alert SVGs
│   └── sprites/                  # Hero emblem SVG
├── css/
│   ├── theme.css                 # Neon palette tokens & base resets
│   ├── layout.css                # Responsive desktop/mobile layout
│   ├── components.css            # Buttons, modals, phase grid, cards
│   ├── hud.css                   # Top HUD, boss bar, active card banner
│   └── animations.css            # Glitch title, pulses, flash effects
├── js/
│   ├── config.js                 # Constants, difficulty tuning, states
│   ├── storage.js                # Safe localStorage progress tracking
│   ├── audio.js                  # Procedural Web Audio synthesizer
│   ├── engine.js                 # Fixed-timestep loop & state machine
│   ├── main.js                   # Bootstrapping & event listeners
│   ├── data/
│   │   ├── behaviors.js          # 56 SAFE/UNSAFE cyber behaviors
│   │   ├── challenges.js         # Interactive threat pop-ups & password lab
│   │   └── phases.js             # 24 handcrafted phases
│   ├── entities/
│   │   ├── hero.js               # Animated cyber hero sprite
│   │   ├── behaviorCard.js       # Falling behavior nodes & reticles
│   │   ├── hazard.js             # Mines, drones, seekers, lasers, power-ups
│   │   └── particles.js          # Explosions, shockwaves, beams, popups
│   ├── systems/
│   │   ├── background.js         # Parallax neon arena & binary streams
│   │   ├── collision.js          # Circle/AABB hitboxes & target locking
│   │   ├── input.js              # Keyboard, pointer, and touch controls
│   │   └── spawner.js            # Wave director & anti-overlap lanes
│   └── ui/
│       ├── hudController.js      # Live HUD updates & feedback toasts
│       └── screenController.js   # Menus, 24-phase grid & modals
└── tests/
    └── game-logic.test.js        # Automated Node verification suite
```

---

## ▶️ Run Locally

Because the game uses ES modules, serve it via any static server:

```bash
# Using Python 3
python -m http.server 8080

# Or using Node
npx serve .
```

Then open `http://localhost:8080`.

## ✅ Run Automated Verification Tests

```bash
node tests/game-logic.test.js
```

## 🌐 GitHub Pages Deployment

1. Push to the `main` branch of `https://github.com/Sashmitha12/cyber_safety_quest.git`.
2. In GitHub repository settings, go to **Settings → Pages**.
3. Set Source to **GitHub Actions** (uses `.github/workflows/pages.yml`) **or** **Deploy from a branch → `main` / `(root)`**.
4. Visit `https://sashmitha12.github.io/cyber_safety_quest/` and play!

---

Built with ❤️ by **Sashmitha12** (`sashmitha7011@gmail.com`).
