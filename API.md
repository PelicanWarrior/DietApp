# API Reference

Complete documentation of the Diet & Health Tracker's internal APIs and external integrations.

## 📚 Table of Contents

1. [Database API](#database-api)
2. [Food API](#food-api)
3. [Health Calculations API](#health-calculations-api)
4. [Helper Functions](#helper-functions)
5. [External APIs](#external-apis)

---

## 🗄️ Database API

Located in `src/lib/database.ts`

All database operations use the `idb` library wrapper for async IndexedDB access.

### Initialization

```typescript
import { db } from '@/lib/database';

// Initialize on app start (call once)
await db.init();
```

### User Profile

#### Save Profile
```typescript
await db.saveProfile({
  age: 30,
  weight: 75,
  height: 180,
  gender: 'male',
  activityLevel: 'moderate',
  medicalConditions: ['hypertension'],
  medications: ['Lisinopril']
});
```

#### Get Profile
```typescript
const profile = await db.getProfile();
// Returns: UserProfile | null
```

#### Update Profile
```typescript
await db.updateProfile({
  ...existingProfile,
  weight: 72  // Update weight
});
```

### Health Metrics

#### Add Metric
```typescript
await db.addHealthMetric({
  date: new Date().toISOString(),
  systolic: 120,
  diastolic: 80,
  pulse: 72,
  weight: 75,
  notes: 'Morning measurement'
  // photoUrl?: 'data:image/jpeg;base64,...'
});
```

#### Get All Metrics
```typescript
const metrics = await db.getHealthMetrics();
// Returns: HealthMetric[] (sorted by date, newest first)
```

#### Get Recent Metrics
```typescript
const recentMetrics = await db.getHealthMetrics(7);
// Returns: Last 7 days of metrics
```

#### Delete Metric
```typescript
await db.deleteHealthMetric(metricId);
```

### Food Items

#### Add or Update Food
```typescript
await db.addFoodItem({
  barcode: '5000112637962',
  name: 'Coca-Cola',
  calories: 42,
  protein: 0,
  carbs: 10.6,
  fat: 0,
  fiber: 0,
  nutri_score: 'e'
});
```

#### Get Food by Barcode
```typescript
const food = await db.getFoodItem('5000112637962');
// Returns: FoodItem | null
```

#### Get All Food Cache
```typescript
const allFood = await db.getAllFoodItems();
// Returns: FoodItem[]
```

### Pantry

#### Add to Pantry
```typescript
await db.addToPantry({
  barcode: '5000112637962',
  quantity: 2,
  expiry_date: '2024-12-31'
});
```

#### Get Pantry Items
```typescript
const pantryItems = await db.getPantry();
// Returns: PantryItem[] (includes associated food data)
```

#### Update Pantry Item
```typescript
await db.updatePantryItem(pantryItemId, {
  quantity: 1,
  expiry_date: '2024-12-15'
});
```

#### Delete from Pantry
```typescript
await db.deletePantryItem(pantryItemId);
```

#### Clear Expired Items
```typescript
await db.clearExpiredItems();
// Returns: number of deleted items
```

### Exercise Logs

#### Log Exercise
```typescript
await db.addExerciseLog({
  date: new Date().toISOString(),
  exercise_type: 'Running',
  duration: 30,
  intensity: 'moderate',
  calories_burned: 300,
  notes: '5km run in park'
});
```

#### Get Exercise Logs
```typescript
const logs = await db.getExerciseLogs();
// Returns: ExerciseLog[] (sorted by date, newest first)
```

#### Get Logs by Type
```typescript
const runningLogs = await db.getExerciseLogsByType('Running');
// Returns: ExerciseLog[]
```

#### Delete Log
```typescript
await db.deleteExerciseLog(logId);
```

### Database Management

#### Clear All Data
```typescript
// Use with caution! Deletes everything
await db.clearAllData();
```

#### Export Data
```typescript
const data = await db.exportAllData();
// Returns: JSON-serializable object with all stores
```

---

## 🍎 Food API

Located in `src/utils/foodApi.ts`

Integrates with OpenFoodFacts API for barcode data.

### Fetch Food Data

```typescript
import { fetchFoodData } from '@/utils/foodApi';

const foodData = await fetchFoodData('5000112637962');
// Returns: FoodItem or null if not found

// Result:
{
  barcode: '5000112637962',
  name: 'Coca-Cola',
  calories: 42,
  protein: 0,
  carbs: 10.6,
  fat: 0,
  fiber: 0,
  nutri_score: 'e',
  brands: 'Coca-Cola Company',
  image_url: 'https://...'
}
```

### Get Health Rating

```typescript
import { getHealthRating } from '@/utils/foodApi';

const rating = getHealthRating('e');
// Returns: { color: 'red', label: 'Poor' }

// Ratings:
// A, B -> green "Good"
// C, D -> amber "Fair"
// E    -> red "Poor"
// null -> gray "Unknown"
```

### Error Handling

```typescript
try {
  const food = await fetchFoodData(barcode);
  if (!food) {
    console.log('Barcode not found in database');
  }
} catch (error) {
  console.error('API error:', error);
  // Network error or rate limit
}
```

---

## 🏥 Health Calculations API

Located in `src/utils/healthCalculations.ts`

All functions take `userProfile` as first parameter.

### BMI Calculation

```typescript
import { calculateBMI, getBMICategory } from '@/utils/healthCalculations';

const bmi = calculateBMI(profile);
// Returns: number (e.g., 23.1)

const category = getBMICategory(bmi);
// Returns: 'underweight' | 'normal' | 'overweight' | 'obese'
```

### Ideal Weight

```typescript
import { getIdealWeightRange } from '@/utils/healthCalculations';

const { min, max } = getIdealWeightRange(profile);
// Returns: { min: 59.4, max: 79.2 } (kg)
```

### Blood Pressure Categories

```typescript
import { getBPCategory } from '@/utils/healthCalculations';

const category = getBPCategory(120, 80);
// Returns: 'normal' | 'elevated' | 'stage1' | 'stage2' | 'crisis'

// Ranges:
// normal: <120 and <80
// elevated: 120-129 and <80
// stage1: 130-139 or 80-89
// stage2: >=140 or >=90
// crisis: >180 or >120
```

### Daily Calorie Needs

```typescript
import { getDailyCalorieNeeds } from '@/utils/healthCalculations';

const calories = getDailyCalorieNeeds(profile);
// Returns: number (e.g., 2400)

// Calculation uses Mifflin-St Jeor equation with activity multiplier
```

### Exercise Calorie Burn

```typescript
import { getCaloriesBurned } from '@/utils/healthCalculations';

const burned = getCaloriesBurned(profile, 30, 'moderate');
// Arguments: (profile, duration in minutes, intensity)
// Returns: number (e.g., 300)

// Intensity: 'light' | 'moderate' | 'vigorous'
```

### Heart Rate Zones

```typescript
import { getHeartRateZones } from '@/utils/healthCalculations';

const zones = getHeartRateZones(profile);
// Returns:
{
  maxHR: 190,
  warmup: { min: 95, max: 114 },
  fatBurn: { min: 114, max: 133 },
  cardio: { min: 133, max: 152 },
  peak: { min: 152, max: 171 }
}
```

### Exercise Safety Check

```typescript
import { canDoExercise } from '@/utils/healthCalculations';

const canDo = canDoExercise(profile, 'Running');
// Returns: { safe: boolean, reason?: string }

// Checks for contraindications:
// - Joint problems -> No impact exercises
// - Hypertension -> High intensity warning
// - Diabetes -> Monitor hydration warning
```

---

## 🛠️ Helper Functions

Located in `src/utils/helpers.ts`

### Date Formatting

```typescript
import { formatDate, formatTime } from '@/utils/helpers';

const dateStr = formatDate('2024-01-15T10:30:00Z');
// Returns: '15 Jan 2024'

const timeStr = formatTime('2024-01-15T10:30:00Z');
// Returns: '10:30'
```

### Image Processing

```typescript
import { imageToBase64 } from '@/utils/helpers';

const base64 = await imageToBase64(file);
// Arguments: File object from input
// Returns: 'data:image/jpeg;base64,...'
```

### Camera Permission

```typescript
import { requestCameraPermission } from '@/utils/helpers';

const hasPermission = await requestCameraPermission();
// Returns: boolean

// Use before accessing camera
```

---

## 🌐 External APIs

### OpenFoodFacts

**Base URL**: `https://world.openfoodfacts.org/api/v3`

#### Get Product by Barcode

**Endpoint**: `GET /product/{barcode}.json`

**Example**:
```bash
curl https://world.openfoodfacts.org/api/v3/product/5000112637962.json
```

**Response**:
```json
{
  "product": {
    "id": "5000112637962",
    "name": "Coca-Cola",
    "brands": "Coca-Cola Company",
    "categories": "Beverages, Soft drinks",
    "nutriments": {
      "energy_value": 42,
      "carbohydrates": 10.6,
      "fat": 0,
      "proteins": 0,
      "fiber": 0
    },
    "nutriscore_grade": "e",
    "image_front_url": "https://..."
  }
}
```

**Rate Limits**: ~1 request/second

**Caching**:
- Vite PWA: 7 days
- IndexedDB: Checked on each request

**Error Handling**:
```typescript
// 404: Barcode not found
// 429: Rate limited (retry after 1-60 seconds)
// 5xx: Server error (use cached data if available)
```

### Future APIs

#### Tesco Search API
```
Requires API key
GET https://dev.tescolabs.com/product?q={foodName}
Returns: Price, availability, store location
```

#### Sainsbury's API
```
Requires authentication
Similar structure to Tesco
Alternative food sources in nearby stores
```

#### Recipe APIs
```
Spoonacular: https://api.spoonacular.com/recipes/search
Edamam: https://api.edamam.com/

Returns: Recipe suggestions based on pantry items
```

---

## 🔐 API Security

### No Authentication Required
- IndexedDB: Local browser storage only
- OpenFoodFacts: Public API, no key needed
- All requests over HTTPS

### Error Handling Best Practices
```typescript
try {
  const data = await fetchFoodData(barcode);
} catch (error) {
  if (error instanceof TypeError) {
    // Network error
  } else if (error instanceof SyntaxError) {
    // JSON parse error
  } else {
    // Unknown error
  }
}
```

### Rate Limiting
- OpenFoodFacts: 1 req/second
- Implement delays between requests
- Use caching to avoid repeat calls

---

## 📊 Data Validation

### Profile Validation
```typescript
// Age: 1-120
// Weight: 20-300 kg
// Height: 100-250 cm
// Gender: 'male' | 'female'
// Activity: 'sedentary' | 'light' | 'moderate' | 'very_active'
```

### Health Metrics Validation
```typescript
// Systolic: 60-300 mmHg
// Diastolic: 40-150 mmHg
// Pulse: 30-200 bpm
// Weight: 20-300 kg
```

### Barcode Format
```typescript
// Format: Numeric string
// Length: 8-18 digits
// Examples: 
//   EAN-13: 5000112637962
//   UPC-A: 012000050127
```

---

## 🎓 Usage Examples

### Complete Health Tracking Example

```typescript
import { db } from '@/lib/database';
import { fetchFoodData } from '@/utils/foodApi';
import { 
  getDailyCalorieNeeds, 
  getCaloriesBurned 
} from '@/utils/healthCalculations';

// Initialize
await db.init();

// Get profile
const profile = await db.getProfile();

// Log morning health metrics
await db.addHealthMetric({
  date: new Date().toISOString(),
  systolic: 120,
  diastolic: 80,
  pulse: 72,
  weight: 75
});

// Scan food
const food = await fetchFoodData('5000112637962');
if (food) {
  await db.addToPantry({
    barcode: food.barcode,
    quantity: 2
  });
}

// Log exercise
const caloriesBurned = getCaloriesBurned(profile, 30, 'moderate');
await db.addExerciseLog({
  date: new Date().toISOString(),
  exercise_type: 'Running',
  duration: 30,
  intensity: 'moderate',
  calories_burned: caloriesBurned
});

// Get today's metrics
const todayMetrics = await db.getHealthMetrics(1);
const pantryItems = await db.getPantry();
const exerciseLogs = await db.getExerciseLogs();
```

---

## 🐛 Common Errors & Solutions

### "ECONNREFUSED: OpenFoodFacts"
- Offline or no internet
- Solution: Use cached data, work offline

### "QuotaExceededError" in IndexedDB
- Storage quota exceeded (~50MB)
- Solution: Clear old data or export and clear all

### "Barcode not found"
- Item not in OpenFoodFacts database
- Solution: Manual data entry for custom items

### "Service Worker not registering"
- Browser doesn't support PWA
- Solution: Use modern browser (Chrome, Edge, Safari 11.1+)

---

## 📝 TypeScript Interfaces

All types are defined in `src/lib/database.ts`:

```typescript
interface UserProfile {
  id: string;
  age: number;
  weight: number;
  height: number;
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very_active';
  medicalConditions: string[];
  medications: string[];
}

interface HealthMetric {
  id?: string;
  date: string;
  systolic: number;
  diastolic: number;
  pulse: number;
  weight: number;
  notes?: string;
  photoUrl?: string;
}

interface FoodItem {
  barcode: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  nutri_score: 'a' | 'b' | 'c' | 'd' | 'e' | null;
  brands?: string;
  image_url?: string;
  fetched_at: number;
}

interface PantryItem {
  id?: string;
  barcode: string;
  quantity: number;
  expiry_date?: string;
  added_date: string;
}

interface ExerciseLog {
  id?: string;
  date: string;
  exercise_type: string;
  duration: number;
  intensity: 'light' | 'moderate' | 'vigorous';
  calories_burned: number;
  notes?: string;
}
```

---

**Need help with the APIs? Open an issue or see CONTRIBUTING.md! 🚀**
