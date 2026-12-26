# Repository Structure

Complete guide to the Diet & Health Tracker repository layout and file organization.

## 📁 Directory Tree

```
diet-health-tracker/
├── 📄 README.md                      # Main project documentation
├── 📄 QUICKSTART.md                  # Get started in 5 minutes
├── 📄 DEPLOYMENT.md                  # How to deploy to various platforms
├── 📄 CONTRIBUTING.md                # Guidelines for contributors
├── 📄 ARCHITECTURE.md                # Technical architecture deep-dive
├── 📄 API.md                         # Complete API reference
├── 📄 LICENSE                        # MIT License
├── 📄 package.json                   # Node.js dependencies and scripts
├── 📄 tsconfig.json                  # TypeScript configuration
├── 📄 tsconfig.app.json              # TypeScript app-specific config
├── 📄 tsconfig.node.json             # TypeScript Node.js config
├── 📄 vite.config.ts                 # Vite build configuration
├── 📄 tailwind.config.js             # Tailwind CSS v4 configuration
├── 📄 postcss.config.js              # PostCSS configuration
├── 📄 .oxlintrc.json                 # ESLint configuration
├── 📄 .gitignore                     # Git ignore rules
├── 📁 .github/
│   └── 📁 workflows/
│       └── deploy.yml                # GitHub Actions deployment workflow
├── 📁 public/
│   ├── 📁 icons/                     # PWA app icons (192x192, 512x512, etc)
│   │   ├── icon-192x192.png
│   │   ├── icon-512x512.png
│   │   └── icon-apple-touch-180x180.png
│   └── manifest.webmanifest          # PWA manifest (auto-generated)
├── 📁 src/
│   ├── 📄 main.tsx                   # App entry point
│   ├── 📄 App.tsx                    # Main app component & router
│   ├── 📄 index.css                  # Tailwind CSS & global styles
│   ├── 📁 lib/
│   │   └── database.ts               # IndexedDB database layer & types
│   ├── 📁 components/
│   │   └── Navigation.tsx            # Bottom navigation component
│   ├── 📁 pages/
│   │   ├── SetupProfile.tsx          # User profile creation & editing
│   │   ├── HealthMetrics.tsx         # Blood pressure, pulse, weight tracking
│   │   ├── FoodScanner.tsx           # Barcode scanning & nutrition lookup
│   │   ├── Pantry.tsx                # Pantry/cupboard management
│   │   └── Exercise.tsx              # Exercise logging & tracking
│   ├── 📁 utils/
│   │   ├── foodApi.ts                # OpenFoodFacts API integration
│   │   ├── healthCalculations.ts     # Health metric calculations
│   │   └── helpers.ts                # Utility functions
│   └── 📁 assets/
│       ├── hero.png
│       ├── react.svg
│       └── vite.svg
├── 📁 dist/                          # Built production files (auto-generated)
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── sw.js                         # Service worker
│   ├── workbox-*.js                  # Workbox libraries
│   └── 📁 assets/
│       ├── index-*.css               # Minified CSS
│       ├── index-*.js                # Minified JavaScript
│       └── workbox-*.js
├── 📁 node_modules/                  # Installed dependencies (git-ignored)
└── 📄 package-lock.json              # Exact dependency versions

```

## 📋 File Descriptions

### Documentation

| File | Purpose |
|------|---------|
| README.md | Main project documentation with features, setup, and usage |
| QUICKSTART.md | 5-minute guide to get started quickly |
| DEPLOYMENT.md | Comprehensive deployment guide for GitHub Pages, Netlify, Vercel, self-hosted |
| CONTRIBUTING.md | Guidelines for contributing bug fixes and features |
| ARCHITECTURE.md | Technical deep-dive into design decisions and architecture |
| API.md | Complete API reference for database, food, and health calculations |
| LICENSE | MIT open-source license |

### Configuration Files

| File | Purpose |
|------|---------|
| package.json | Node.js project metadata, dependencies, and scripts |
| tsconfig.json | TypeScript compiler options |
| tsconfig.app.json | App-specific TypeScript settings |
| tsconfig.node.json | Node.js-specific TypeScript settings |
| vite.config.ts | Vite bundler configuration, PWA plugin setup |
| tailwind.config.js | Tailwind CSS v4 theme customization |
| postcss.config.js | PostCSS with Tailwind CSS processing |
| .oxlintrc.json | ESLint configuration for code quality |
| .gitignore | Files to exclude from git (node_modules, dist, etc) |

### Source Code (src/)

#### Main Entry Points
- **main.tsx**: Renders React app to DOM, registers service worker
- **App.tsx**: Main component, handles routing, page switching, profile management
- **index.css**: Tailwind CSS import and global styles

#### Database Layer (lib/)
- **database.ts**: 
  - IndexedDB schema definition (5 object stores)
  - Database initialization
  - CRUD operations for all data types
  - TypeScript interfaces for type safety

#### Components (components/)
- **Navigation.tsx**: Bottom navigation bar for page switching

#### Pages (pages/)
Each page is a full-featured component:

- **SetupProfile.tsx**: 
  - User profile creation and editing
  - Age, weight, height, gender, activity level
  - Medical conditions and medications
  - Initial onboarding flow

- **HealthMetrics.tsx**:
  - Input fields for blood pressure, pulse, weight
  - Photo upload capability
  - Historical data display
  - Comparison to ideal ranges
  - Trend visualization

- **FoodScanner.tsx**:
  - Barcode input (manual text entry)
  - Nutrition lookup via OpenFoodFacts API
  - Traffic light health rating display
  - Add to pantry functionality

- **Pantry.tsx**:
  - Display all pantry items
  - Quantity management
  - Expiry date tracking
  - Color-coded expiry warnings
  - Delete items

- **Exercise.tsx**:
  - Select exercise type
  - Input duration and intensity
  - Automatic calorie burn calculation
  - Target heart rate display
  - Suitability check based on medical conditions
  - Exercise history

#### Utilities (utils/)

- **foodApi.ts**:
  - Fetch food data from OpenFoodFacts API
  - Parse nutritional information
  - Calculate health rating (traffic light)
  - API caching strategy

- **healthCalculations.ts**:
  - BMI and category calculation
  - Ideal weight range
  - Blood pressure categories
  - Daily calorie needs (Mifflin-St Jeor)
  - Calorie burn for exercises
  - Heart rate zones
  - Exercise safety checks

- **helpers.ts**:
  - Date formatting functions
  - Image to Base64 conversion
  - Camera permission requests

### Public Assets (public/)

- **icons/**: PWA app icons
  - 192x192.png: Android home screen
  - 512x512.png: Splash screens, play store
  - apple-touch-180x180.png: iOS home screen
  
- **manifest.webmanifest**: Generated by Vite PWA plugin
  - App name, description, icons
  - Theme colors, display mode
  - Shortcut definitions

### Production Build (dist/)

Generated by `npm run build`:
- **index.html**: Minified with inline CSS
- **sw.js**: Service worker for offline support
- **workbox-*.js**: Workbox libraries for caching
- **assets/index-*.css**: Minified Tailwind CSS (~22KB gzipped)
- **assets/index-*.js**: Minified React app (~100KB gzipped)
- **manifest.webmanifest**: Auto-generated by PWA plugin

## 🔄 Data Flow in Files

```
User Interaction (UI)
        ↓
pages/* or components/*
        ↓
Calls db.* functions or api.*
        ↓
lib/database.ts or utils/*.ts
        ↓
IndexedDB or External APIs
        ↓
Data stored/retrieved
        ↓
Components re-render
        ↓
UI updates
```

## 📦 Dependencies Map

### Production Dependencies
```
React 18.3.1
  ├── react-dom 18.3.1
  └── Used by App.tsx and all components

Tailwind CSS 4.3.5
  ├── @tailwindcss/postcss 4.3.5
  ├── autoprefixer 10.7.1
  └── postcss 8.5.35

IndexedDB
  └── idb 8.0.4 (wrapper library)
      └── Used by lib/database.ts

Food Barcode Data
  └── axios 1.23.0 → OpenFoodFacts API

Exercise & Health
  └── Health calculations built-in (no external lib)

PWA Support
  ├── vite-plugin-pwa 2.0.0
  ├── workbox-window 7.4.1
  └── Service worker auto-generated

Future
  └── jsqr 1.4.0 (for camera barcode scanning)
```

### Development Dependencies
```
Vite 8.4.5
  └── @vitejs/plugin-react 6.4.0
      └── Fast React development

TypeScript 7.1.2
  ├── @types/react 19.3.4
  ├── @types/react-dom 19.3.0
  └── Type-safe code

Code Quality
  └── oxlint 1.98.0 (linter)
```

## 🔐 Key Files by Concern

### For Data Persistence
- Primary: `lib/database.ts`
- Backup: `vite.config.ts` (PWA caching)

### For User Health Calculations
- Primary: `utils/healthCalculations.ts`
- Used by: `pages/HealthMetrics.tsx`, `pages/Exercise.tsx`

### For Food Nutrition Data
- Primary: `utils/foodApi.ts`, `src/pages/FoodScanner.tsx`
- Database: `lib/database.ts` (foodItems, pantry stores)

### For PWA/Offline
- Primary: `vite.config.ts`
- Manifest: `public/manifest.webmanifest`
- Icons: `public/icons/`

### For Styling
- CSS: `src/index.css`
- Config: `tailwind.config.js`, `postcss.config.js`

### For CI/CD
- Deployment: `.github/workflows/deploy.yml`

## 🎯 File Sizes (Approximate)

| File | Size | Purpose |
|------|------|---------|
| database.ts | 4KB | Database schema & CRUD |
| App.tsx | 2KB | Routing & state |
| HealthMetrics.tsx | 5KB | Health tracking UI |
| FoodScanner.tsx | 4KB | Barcode scanning UI |
| Pantry.tsx | 4KB | Pantry management UI |
| Exercise.tsx | 5KB | Exercise logging UI |
| SetupProfile.tsx | 4KB | Profile setup UI |
| foodApi.ts | 2KB | API integration |
| healthCalculations.ts | 3KB | Calculation functions |
| helpers.ts | 2KB | Utility functions |
| Navigation.tsx | 1KB | Navigation UI |
| index.css | 2KB | Global styles |

**Total Source**: ~40KB (uncompressed)
**Production Build**: ~122KB gzipped (100KB JS + 5KB CSS + 17KB other)

## 🔄 Git Workflow

```
.gitignore excludes:
├── node_modules/              # Dependencies (run npm install)
├── dist/                       # Build output (run npm run build)
├── .DS_Store                   # macOS files
├── *.local                     # Vite development files
└── .vscode/                    # Editor settings (optional)

Included in git:
├── src/                        # All source code
├── public/                     # Icons and manifest
├── Configuration files         # tsconfig, vite.config, etc
├── package.json + package-lock.json
└── Documentation              # README, guides, etc
```

## 📈 Project Growth

### Current Features (MVP)
- ✅ All 5 main pages fully functional
- ✅ Local-only data storage
- ✅ PWA installable
- ✅ Offline support
- ✅ OpenFoodFacts integration

### Phase 2 (Planned)
- Real barcode camera scanning
- Shop API integration
- Recipe suggestions
- Advanced charts

### Phase 3 (Future)
- Cloud sync (optional)
- Multiple device support
- Meal planning
- Wearable integration

## 🧪 Testing Files (Future)

When adding tests, create:
```
src/
├── __tests__/
│   ├── App.test.tsx
│   ├── pages/
│   ├── components/
│   ├── utils/
│   └── lib/
└── setupTests.ts
```

## 🚀 For Developers

### Finding Files by Feature
1. **Food tracking** → `pages/FoodScanner.tsx`, `utils/foodApi.ts`, `pages/Pantry.tsx`
2. **Health metrics** → `pages/HealthMetrics.tsx`, `utils/healthCalculations.ts`
3. **Exercise** → `pages/Exercise.tsx`, `utils/healthCalculations.ts`
4. **Data** → `lib/database.ts`
5. **UI** → `src/index.css`, `components/`, `pages/`
6. **PWA** → `vite.config.ts`, `public/manifest.webmanifest`

### For PR Reviews
- Changes to business logic → Review `utils/`
- UI changes → Review `pages/`, `components/`, `src/index.css`
- Data changes → Review `lib/database.ts`
- Build changes → Review `vite.config.ts`, `tsconfig.json`

---

**Happy exploring! For more details, see ARCHITECTURE.md or API.md 🗂️**
