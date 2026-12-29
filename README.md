<div align="center">

# SkinWise

### AI-Assisted Skincare Recommendation App (Web & Android)

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Capacitor](https://img.shields.io/badge/Capacitor-6.2-119EFF?style=flat-square&logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Edge-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)

SkinWise collects a 6-step skincare profile (plus an optional face photo validated on-device with TensorFlow.js BlazeFace) and calls a Supabase Edge Function backed by Gemini 2.5 Flash to return budget-aware Indian skincare product suggestions.

[Download APK](#android-apk-download) · [Features](#features) · [Tech Stack](#tech-stack) · [Setup](#getting-started) · [Android Build](#building-the-android-apk)

</div>

---

## Android APK Download
- **Latest release:** [SkinWise v1.0.0 (Android)](https://github.com/Sjjcnr/SkinWise/releases/tag/v1.0.0) (`SkinWise-v1.0.0.apk`, ~4.75 MB)
- **Requirements:** Android 5.1+ (`minSdk 22`, `targetSdk 34`, `compileSdk 34`) and an active internet connection (needed for Supabase auth/history, AI recommendations, and initial BlazeFace model download).
- **Signing note:** Signed with the default Android debug signing key, so Android will prompt to allow installs from unknown sources.

## Features
- **6-Step Skin Assessment Quiz:** Basic info (age range, gender), skin type, multi-select concerns, climate & allergies, skin goals & budget range (`budget`, `mid`, `premium`, `luxury` in INR), and an optional face photo step.
- **On-Device Face Photo Checks (`useFaceDetection.js`):** Runs resolution (`>= 800 px` width), Rec. 709 luminance, Laplacian blur variance, single-face count, occlusion probability, and oval-bounds checks before submitting a photo. Includes a file upload fallback.
- **AI Product Recommendations (`supabase/functions/get-recommendations`):** Calls Google Gemini 2.5 Flash (directly via `GEMINI_API_KEY` or via `LOVABLE_API_KEY` gateway) to return 5 products with key ingredients, approximate INR prices, usage instructions, allergy awareness, and purchase links (enriched via `FIRECRAWL_API_KEY` or falling back to Amazon India search URLs).
- **Auth, History, Favorites & Feedback:** Email/password authentication via Supabase Auth, protected routes, saved assessment history, favorite products, per-product feedback, and light/dark theme toggle.
- **Android Native Integrations (Capacitor 6):** Hardware back-button navigation (`@capacitor/app`), Chrome Custom Tabs for external store links (`@capacitor/browser`), status bar & splash styling (`@capacitor/status-bar`, `@capacitor/splash-screen`), and runtime `CAMERA` permission for WebView `getUserMedia`.

> **Disclaimer:** Recommendations are AI-generated suggestions and are not medical advice. Consult a dermatologist for clinical skin concerns.

## Tech Stack
| Layer | Technologies |
|---|---|
| **Frontend** | React `18.3.1`, JavaScript, Vite `5.4.19`, React Router DOM `6.30`, Tailwind CSS `3.4.17`, shadcn/ui (Radix UI), Lucide React, Recharts, TanStack Query `5.83`, React Hook Form + Zod |
| **Client-Side CV** | `@tensorflow/tfjs` `4.22.0` + `@tensorflow-models/blazeface` `0.1.0` |
| **Backend** | Supabase (`@supabase/supabase-js` `2.89.0`) — Auth, PostgreSQL with Row Level Security, and Deno Edge Function (`get-recommendations`) |
| **AI & Search (Edge)** | Google Gemini 2.5 Flash (`GEMINI_API_KEY` or `LOVABLE_API_KEY`), optional Firecrawl search (`FIRECRAWL_API_KEY`) |
| **Android Wrapper** | Capacitor `6.2.4` (`@capacitor/android`, `app`, `browser`, `splash-screen`, `status-bar`) |

## Getting Started (Web)

### Prerequisites
- Node.js 18+ (or Bun)
- A Supabase project with the database tables (`skin_assessments`, `recommendations`, etc.) and the `get-recommendations` Edge Function deployed

### 1. Install Dependencies
```bash
git clone https://github.com/Sjjcnr/SkinWise.git
cd SkinWise
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the repository root (already gitignored — never commit it):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

> `src/integrations/supabase/client.js` specifically reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.

On the Supabase Edge Function side (`supabase/functions/get-recommendations/index.js`), configure:
- `GEMINI_API_KEY` (or `LOVABLE_API_KEY`) — required for generating recommendations
- `FIRECRAWL_API_KEY` — optional (falls back to Amazon India search links when unset)

### 3. Run Locally
```bash
npm run dev
```
The Vite dev server is configured in `vite.config.js` to listen on `http://127.0.0.1:8080`.

### 4. Production Web Build
```bash
npm run build
npm run preview
```

## Building the Android APK
Prerequisites: JDK 17/21, Android SDK (`compileSdk 34`), and a valid `.env` file in the project root.

```bash
npm install
npm run build
npx cap sync android
cd android && ./gradlew assembleRelease
```

The signed APK is written to `android/app/build/outputs/apk/release/app-release.apk`. `dist/`, `.env`, and `android/app/src/main/assets/public/` are gitignored so local environment config and compiled bundles are not pushed to GitHub.

## Project Structure
```text
SkinWise/
├── android/                       # Capacitor 6 native Android project
├── capacitor.config.json          # Capacitor app ID, plugins & splash config
├── src/
│   ├── App.jsx                    # Router, providers & native back-button/status-bar bridge
│   ├── lib/native.js              # Capacitor Browser helper for external product links
│   ├── contexts/AuthContext.jsx   # Supabase Auth session provider
│   ├── hooks/
│   │   ├── useAssessment.js       # 6-step quiz state & validation
│   │   └── useFaceDetection.js    # BlazeFace, luminance, blur & oval gating
│   ├── integrations/supabase/     # Supabase client & types
│   ├── pages/                     # Index, Auth, Quiz, Results, History, Favorites, Profile, FaceCapturePage
│   └── components/                # FaceCapture, quiz steps, and shadcn/ui components
├── supabase/
│   ├── config.toml                # Supabase project configuration
│   ├── functions/get-recommendations/index.js
│   └── migrations/                # SQL migrations
├── .github/workflows/supabase-keepalive.yml
└── vite.config.js
```

## Contributing
Issues and pull requests are welcome. Please fork the repository, create a feature branch, and open a PR with a clear description of the change.

## License
ISC License (per project metadata; no separate `LICENSE` file is currently included in the repository).
