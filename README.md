# VayuMitra — Urban Indian Air Quality & Winter Smog Assistant

> **PromptWars Virtual — Challenge 6**
> An intelligent, bilingual (English / हिंदी) air quality assistant built for urban Indian families, commuters, students, and seniors.

---

## 1. Project Overview & Chosen Vertical

**Vertical:** Urban Indian Families & Multi-Persona Household Switcher.

Urban Indian cities face severe seasonal air quality challenges—especially winter smog episodes driven by temperature inversion, vehicular emissions, biomass burning, and construction dust. **VayuMitra** translates raw pollutant data into actionable, household-specific daily guidance using the official **CPCB National Air Quality Index (NAQI)**, live **Open-Meteo Air Quality** forecasts, and **Google Gemini 2.5 Flash**.

---

## 2. Live Demo & Architecture

```mermaid
flowchart LR
    Client["Next.js Client (React + Tailwind)"] -->|"GET /api/geocode"| Geo["Open-Meteo Geocoding API (India-filtered)"]
    Client -->|"GET /api/aqi"| AQI["Open-Meteo Air Quality API + CPCB NAQI Engine"]
    Client -->|"POST /api/plan"| Plan["Gemini 2.5 Flash (Structured JSON) + Impact Calculator"]
    Client -->|"POST /api/chat"| Chat["Gemini 2.5 Flash (Grounded EN/HI Q&A)"]
```

- **Frontend:** Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, WCAG 2.1 AA accessible UI.
- **Backend:** Next.js Route Handlers with Zod input validation, per-IP sliding-window rate limiting, and `Cache-Control` headers.
- **AI:** Server-side `@google/genai` (`gemini-2.5-flash`) with structured JSON schemas and prompt-injection hygiene.

---

## 3. How It Works (3 Pillars + Direct Impact Engine)

1. **Daily Routine Planner (Pillar 1):** Generates a personalized Morning / Afternoon / Evening schedule based on live CPCB NAQI, household members (children, seniors, respiratory conditions), and commute/ventilation setup—each with a **"Why This Matters"** explanation.
2. **Indoor Air Coach (Pillar 2):** Computes an interactive **Indoor Readiness Score (0–100)** and provides practical purifier/DIY/ventilation tips tailored to the home's cooking fuel and cooling setup.
3. **Choice Impact Simulator (Pillar 3):** Interactive **"What If I Switch?"** toggles (e.g., Induction Cooking, Metro Commute, HEPA Purifier, Work From Home) with instant local math estimating PM2.5 exposure reduction (%) and CO₂ savings (kg/day).
4. **Ask VayuMitra (Grounded Bilingual Chat):** Conversational Q&A in English and हिंदी grounded in the user's live city AQI context, with quick prompt chips.

---

## 4. Sample Inputs for Evaluators

Click any of the **4 built-in evaluator presets** in the Profile Bar to see instant personalization:

1. **Delhi Family (`New Delhi`):** Joint family in Dwarka with elderly grandparent & toddler, LPG kitchen, car commute, AC + purifier.
2. **Mumbai Commuter (`Mumbai`):** Young professional in Andheri, bus/train commute, natural ventilation, no purifier.
3. **Kolkata Student (`Kolkata`):** College student in Salt Lake, bike commute, evaporative cooler, mild asthma.
4. **Bengaluru Senior (`Bengaluru`):** Retired couple in Jayanagar, morning walkers, induction cooking, AC flat with purifier.

You can also search any Indian city (e.g., *Pune*, *Lucknow*, *Jaipur*, *Ahmedabad*, *Patna*) in the city search bar.

---

## 5. Data Sources, Methodology & Assumptions

- **Live Air Quality Data:** [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) (Copernicus CAMS), keyless and always available out-of-the-box.
- **Geocoding:** [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api), filtered to India (`country_code === 'IN'`).
- **CPCB NAQI Calculation:** Official Central Pollution Control Board linear interpolation across 6 categories (*Good* 0–50, *Satisfactory* 51–100, *Moderate* 101–200, *Poor* 201–300, *Very Poor* 301–400, *Severe* 401–500). Overall AQI is the maximum sub-index, and the driving pollutant is reported as the prominent pollutant.
- **Impact Simulator:** Uses transparent educational formulas based on published indoor/outdoor PM2.5 ratios and typical Indian household emission factors.
- **Disclaimer:** VayuMitra is an educational tool only and is not a substitute for professional medical advice.

---

## 6. Tools Used & Human vs. GenAI Breakdown

| Area | GenAI (Google AI Studio / Antigravity / Gemini 2.5 Flash) | Human Engineering |
| :--- | :--- | :--- |
| **Architecture & Scaffolding** | Initial Next.js App Router structure, component boilerplate | Enforced strict TypeScript, security headers, rate limiting, and caching |
| **CPCB NAQI & Impact Math** | Assisted with breakpoint table formatting | Verified official CPCB NAQI breakpoints, linear interpolation, and unit tests |
| **AI Prompts & Schemas** | Generated structured JSON schemas for Routine & Indoor Coach | Separated system instructions from user input, added Zod validation |
| **Testing & QA** | Generated initial Vitest test cases | Reviewed edge cases, ran `npm test`, `npm run lint`, and `npm run build` |

---

## 7. Local Setup & Verification Commands

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env.local
# Add your GEMINI_API_KEY in .env.local

# 3. Run development server
npm run dev

# 4. Run unit tests
npm test

# 5. Run ESLint
npm run lint

# 6. Build for production
npm run build
```
