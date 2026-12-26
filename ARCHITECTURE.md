# Architecture Guide

This document explains the technical architecture and design decisions behind the Diet & Health Tracker.

## 🏗️ High-Level Overview

```
┌─────────────────────────────────────────┐
│         React Components (UI)           │
│  - Pages (Health, Food, Pantry, etc)    │
│  - Navigation & Routing                 │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│   Utility Functions & Business Logic    │
│  - foodApi.ts (OpenFoodFacts)           │
│  - healthCalculations.ts (Math)         │
│  - helpers.ts (Utilities)               │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      IndexedDB Database Layer           │
│  - userProfile                          │
│  - healthMetrics                        │
│  - foodItems                            │
│  - pantry                               │
│  - exerciseLogs                         │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Browser Storage & Service Worker     │
│  - Local-only data persistence          │
│  - Offline capability                   │
│  - Cache management                     │
└─────────────────────────────────────────┘
```

## 📦 Technology Stack

### Frontend Framework
- **React 18+**: Component-based UI with hooks
- **TypeScript**: Type-safe code prevents runtime errors
- **Vite**: Fast build tool with ESM support

### Styling
- **Tailwind CSS v4**: Utility-first CSS framework
  - Custom components: `.btn-primary`, `.card`, `.traffic-light-*`
  - Responsive design built-in
  - Dark mode support (extendable)

### Data Storage
- **IndexedDB (via idb library)**: Local NoSQL database
  - Persistent across page refreshes
  - Survives app updates
  - ~50MB per site (browser-dependent)
  - Synchronous querying with async API

### PWA & Offline
- **Vite PWA Plugin**: Service worker generation
- **Workbox**: Advanced caching strategies
- **Manifest.webmanifest**: App metadata and icons

### APIs
- **OpenFoodFacts**: Free barcode/nutrition data (150,000+ items)
- **Axios**: HTTP client for API calls

## 🗄️ Database Schema

### Object Stores (Tables)

#### `userProfile`
```typescript
{
  id: string;              // Always "default"
  age: number;             // Years
  weight: number;          // kg
  height: number;          // cm
  gender: "male" | "female";
  activityLevel: "sedentary" | "light" | "moderate" | "very_active";
  medicalConditions: string[];  // e.g., ["hypertension", "diabetes"]
  medications: string[];        // e.g., ["Lisinopril"]
}
```

#### `healthMetrics`
```typescript
{
  id: string;              // Auto-generated timestamp
  date: string;            // ISO 8601 date
  systolic: number;        // Blood pressure upper
  diastolic: number;       // Blood pressure lower
  pulse: number;           // Beats per minute
  weight: number;          // kg
  notes: string;           // Optional
  photoUrl?: string;       // Base64 encoded image
}
```

#### `foodItems`
```typescript
{
  barcode: string;         // Primary key
  name: string;
  calories: number;
  protein: number;         // grams
  carbs: number;           // grams
  fat: number;             // grams
  fiber: number;           // grams
  nutri_score: "a" | "b" | "c" | "d" | "e" | null;
  brands: string;
  image_url?: string;
  fetched_at: number;      // Timestamp for cache validation
}
```

#### `pantry`
```typescript
{
  id: string;              // Auto-generated
  barcode: string;         // Links to foodItems
  quantity: number;        // e.g., 2 bottles
  expiry_date?: string;    // ISO 8601 date
  added_date: string;      // ISO 8601 date
}
```

#### `exerciseLogs`
```typescript
{
  id: string;              // Auto-generated
  date: string;            // ISO 8601 date
  exercise_type: string;   // e.g., "Running", "Cycling"
  duration: number;        // Minutes
  intensity: "light" | "moderate" | "vigorous";
  calories_burned: number;
  notes?: string;
}
```

## 🔄 Data Flow

### User Profile Creation
```
SetupProfile Component
  ↓ (user fills form)
App.tsx (checks if profile exists)
  ↓ (saves via db.saveProfile())
IndexedDB userProfile store
  ↓ (reload pages with user data)
All pages receive userProfile prop
```

### Food Scanning Flow
```
FoodScanner Component
  ↓ (user enters barcode)
foodApi.fetchFoodData(barcode)
  ↓ (axios call to OpenFoodFacts)
Check IndexedDB cache (foodItems store)
  ↓ (if stale, fetch API, cache result)
Display nutrition & traffic light
  ↓ (user clicks "Add to Pantry")
db.addToPantry(barcode, quantity)
  ↓
IndexedDB pantry store
```

### Health Metrics Flow
```
HealthMetrics Component
  ↓ (user enters BP, pulse, weight)
healthCalculations.getBPCategory()
  ↓ (calculates ideal ranges from profile)
db.addHealthMetric()
  ↓
IndexedDB healthMetrics store
  ↓
Display current + historical data
  ↓ (highlight deviations from ideal)
```

## 🧮 Key Calculations

### BMI (Body Mass Index)
```
BMI = weight(kg) / (height(m) ^ 2)
- <18.5: Underweight
- 18.5-24.9: Normal
- 25-29.9: Overweight
- ≥30: Obese
```

### Ideal Weight Range
```
Normal BMI range: 18.5-24.9
Lower = 18.5 * height^2
Upper = 24.9 * height^2
```

### Blood Pressure Categories
```
- Normal: <120 / <80
- Elevated: 120-129 / <80
- Hypertension Stage 1: 130-139 / 80-89
- Hypertension Stage 2: ≥140 / ≥90
- Crisis: >180 / >120
```

### Calorie Burn (Exercise)
```
Mifflin-St Jeor equation (BMR):
Men: (10 × weight) + (6.25 × height) - (5 × age) + 5
Women: (10 × weight) + (6.25 × height) - (5 × age) - 161

Activity multiplier:
- Sedentary: 1.2
- Light: 1.375
- Moderate: 1.55
- Very Active: 1.725

Exercise intensity multiplier:
- Light: 0.5
- Moderate: 1.0
- Vigorous: 1.5

Calories burned = BMR × intensity multiplier
```

### Heart Rate Zones
```
Max HR = 220 - age
- Warm-up: 50-60% of Max HR
- Fat burn: 60-70% of Max HR
- Cardio: 70-80% of Max HR
- Peak: 80-90% of Max HR
```

### Nutri-Score (Food Rating)
```
OpenFoodFacts Nutri-Score:
- A (Green): Best nutritional quality
- B (Green): Good
- C (Amber): Fair
- D (Amber): Poor
- E (Red): Worst
```

## 🔌 External APIs

### OpenFoodFacts
**Endpoint**: `https://world.openfoodfacts.org/api/v3/product/{barcode}.json`

**Rate Limit**: ~1 req/sec (no API key needed)

**Cache Strategy**:
- Vite PWA caches responses for 7 days
- Browser IndexedDB also caches
- Stale-while-revalidate approach

**Data Returned**:
```json
{
  "product": {
    "name": "...",
    "nutriments": {
      "energy_value": 100,
      "fat": 2.5,
      "carbohydrates": 15,
      "protein": 8,
      "fiber": 1
    },
    "nutriscore_grade": "a",
    "brands": "...",
    "image_front_url": "..."
  }
}
```

**Future APIs** (Phase 2):
- Tesco API (requires key)
- Sainsbury's API (requires key)
- Recipe websites (via web scraping)

## 🔐 Security & Privacy

### Local Storage Only
- No data leaves the device
- No login/authentication needed
- No personal identifiers sent to servers

### Safe API Usage
- Only fetches public barcode data
- No authentication tokens stored
- Uses HTTPS for all API calls

### Service Worker Security
- Downloaded over HTTPS
- Cannot access cross-origin data
- Sandboxed execution environment

### Data Encryption
- Future enhancement: Optional password protection
- Currently no encryption (device physically secure)

## 📊 State Management

This app uses **React hooks** for state:
- `useState`: Local component state
- `useEffect`: Side effects (IndexedDB queries)
- Props drilling: Passes userProfile down

**Future enhancement**: Redux or Zustand for complex state

## ⚡ Performance Optimizations

### Build Time
- Vite reduces build time by 10x vs CRA
- Esbuild for JS minification
- Terser for further compression

### Runtime
- Code splitting: Routes loaded on demand
- CSS purging: Only used styles included (~22KB)
- Service worker caching: Instant load after install

### Memory
- Photos stored as compressed Base64
- Pantry items indexed by barcode for fast lookup
- IndexedDB transactions are transient

## 🧪 Testing Strategy

### Manual Testing
- Covered in QUICKSTART.md
- Test each page independently
- Try offline mode

### Automated Testing (Future)
- Vitest for unit tests
- React Testing Library for components
- Cypress for E2E tests

## 🐛 Error Handling

### API Failures
- Try/catch wraps OpenFoodFacts calls
- Fallback: User can enter data manually
- Offline: Cached data used

### Database Errors
- IndexedDB quota exceeded: Compress or delete old data
- Corrupt database: Recovered via browser reset
- Transaction conflicts: Retry with idb library

### Type Safety
- TypeScript catches errors at compile time
- All interfaces defined in database.ts
- Stricter: `noImplicitAny: true` in tsconfig

## 🔄 Data Sync & Backup

### Current (MVP)
- No automatic sync
- All data local only

### Future Enhancements
1. **Export/Import**
   - JSON export via browser download
   - CSV export for spreadsheets
   - Import to restore

2. **Google Drive Sync** (optional)
   - Encrypted sync
   - Multiple devices
   - Version history

3. **Automatic Backups**
   - Daily snapshots
   - 30-day retention
   - User-initiated restore

## 📱 Progressive Enhancement

The app works in layers:

1. **Core** (Works everywhere)
   - React components
   - Form validation
   - Local state

2. **Progressive** (Enhanced on capable browsers)
   - IndexedDB for persistent storage
   - Service workers for offline

3. **Advanced** (Nice-to-have)
   - Camera for photo upload
   - Barcode scanning with jsQR
   - PWA install prompts

## 🎨 Styling Architecture

### Tailwind Configuration
- Extends default Tailwind
- Custom traffic-light colors
- Custom components (`.btn-primary`, `.card`)

### Responsive Design
- Mobile-first approach
- Breakpoints: sm, md, lg, xl
- Touch-friendly UI

### Accessibility
- Semantic HTML (`<button>`, `<form>`)
- Color contrast for traffic light system
- Keyboard navigation support

## 🚀 Deployment Architecture

### Local Development
```
npm run dev
  ↓
Vite dev server on port 5173
  ↓
HMR (hot module reload)
  ↓
Instant browser refresh
```

### Production Build
```
npm run build
  ↓
TypeScript compilation check
  ↓
Vite bundle optimization
  ↓
Service worker generation
  ↓
dist/ folder ready for deployment
```

### Hosting Options
- GitHub Pages (static)
- Netlify (auto-deploy)
- Vercel (optimized)
- Self-hosted (Nginx/Apache)

## 📈 Scalability Considerations

### Current Limits
- IndexedDB: ~50MB per site
- Users can store ~1000 health metrics
- Pantry items limited by storage

### Future Improvements
- Data compression
- Automatic archival of old data
- Pagination for history views

## 🔗 Module Dependencies

```
App.tsx
├── pages/SetupProfile.tsx
├── pages/HealthMetrics.tsx
│   └── utils/healthCalculations.ts
├── pages/FoodScanner.tsx
│   └── utils/foodApi.ts
├── pages/Pantry.tsx
├── pages/Exercise.tsx
│   └── utils/healthCalculations.ts
└── components/Navigation.tsx

lib/database.ts (imported by all pages)
utils/helpers.ts (imported as needed)
```

## 🎓 Learning Resources

### Architecture Patterns
- [React Hooks Pattern](https://react.dev/reference/react/hooks)
- [PWA Architecture](https://web.dev/progressive-web-apps/)
- [IndexedDB Design](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)

### Best Practices
- [Clean Code](https://www.oreilly.com/library/view/clean-code-a/9780136083238/)
- [Design Patterns](https://refactoring.guru/design-patterns)

---

**Questions about architecture? Open an issue or see CONTRIBUTING.md! 🏗️**
