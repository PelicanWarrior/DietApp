# Quick Start Guide

Get your Diet & Health Tracker app running in minutes!

## 🚀 5-Minute Quickstart

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/diet-health-tracker.git
cd diet-health-tracker
npm install
```

### 2. Start Development Server
```bash
npm run dev
```

The app opens at **http://localhost:5173** ✨

### 3. Create Your Profile
- Enter your age, weight (kg), height (cm)
- Select gender and activity level
- Optionally add medical conditions
- Click "Save Profile"

### 4. Try Each Feature

#### 🏥 Health Metrics
1. Click "Health" in bottom navigation
2. Enter blood pressure (e.g., 120/80)
3. Enter pulse (e.g., 72 bpm)
4. Enter weight (e.g., 70 kg)
5. Click "Add Measurement"
6. See your metrics compared to ideal ranges

#### 🍎 Food Scanner
1. Click "Food" in bottom navigation
2. Try this test barcode: **5000112637962** (Coca-Cola)
3. App fetches nutrition data
4. See traffic light rating (green/amber/red)
5. Click "Add to Pantry" to save

#### 🏪 Pantry
1. Click "Pantry" in bottom navigation
2. See items you've added
3. Update quantities (e.g., 2 bottles)
4. Set expiry dates
5. Get warnings for expiring items (amber/red)

#### 💪 Exercise
1. Click "Exercise" in bottom navigation
2. Select exercise type (e.g., Running)
3. Enter duration (e.g., 30 minutes)
4. Select intensity (e.g., Moderate)
5. Click "Log Exercise"
6. See calories burned and target heart rate

#### 👤 Profile
1. Click "Profile" in bottom navigation
2. Update any measurements
3. Changes apply immediately

## 📱 Test on Mobile

### Android Phone
```bash
# In development (phone on same WiFi)
# Use your computer's IP instead of localhost
http://192.168.1.100:5173
```

### iOS Device
```bash
# Same as Android
http://192.168.1.100:5173
```

### Desktop App
1. Run dev server
2. Chrome/Edge shows install prompt
3. Click install icon in address bar

## 🧪 Test Data

### Sample Barcodes
- **5000112637962** - Coca-Cola (1 bottle)
- **8711000742022** - Heinz Tomato Ketchup
- **4006381333670** - Ritter Sport Chocolate
- **5000182145829** - Cadbury Milk Chocolate

**Note**: Barcodes must exist in OpenFoodFacts database

### Create Test Profile
```
Age: 30
Weight: 75 kg
Height: 180 cm
Gender: Male
Activity: Moderate
Medical Conditions: None
```

## 🔧 Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Check for lint errors
npm run lint

# Type checking
npm run type-check
```

## 📂 Project Structure
```
src/
  ├── App.tsx                 # Main app & routing
  ├── pages/
  │   ├── SetupProfile.tsx    # First-time setup
  │   ├── HealthMetrics.tsx   # Blood pressure, pulse, weight
  │   ├── FoodScanner.tsx     # Barcode scanning
  │   ├── Pantry.tsx          # Manage food items
  │   └── Exercise.tsx        # Exercise logging
  ├── components/
  │   └── Navigation.tsx      # Bottom navigation bar
  ├── lib/
  │   └── database.ts         # IndexedDB setup & queries
  ├── utils/
  │   ├── foodApi.ts          # OpenFoodFacts API
  │   ├── healthCalculations.ts # Health math functions
  │   └── helpers.ts          # Utility functions
  └── index.css               # Tailwind styles
```

## 💾 Data Persistence

All data is stored locally in IndexedDB:
- ✅ Survives browser restart
- ✅ Survives app update
- ✅ No internet connection needed (after first load)
- ✅ No login required

To view stored data:
1. Open browser DevTools (F12)
2. Go to Application → IndexedDB → dietapp
3. View any database

To backup data manually:
1. DevTools → Application → IndexedDB → dietapp
2. Right-click any database
3. Export as JSON (browser-dependent)

## 🐛 Common Issues

### "App not loading"
- Check browser console (F12)
- Try hard refresh (Ctrl+Shift+R)
- Clear site data: Settings → Clear browsing data

### "Food barcode not found"
- Barcode might not exist in OpenFoodFacts
- Try another barcode
- Manual entry in future versions

### "Data disappeared after update"
- Shouldn't happen with IndexedDB
- Check DevTools → Application → IndexedDB
- Try different browser

### "Slow on mobile"
- IndexedDB queries might be slower on some devices
- Offline cache speeds up repeat visits
- Clear old data periodically

## 🎓 Learning Resources

### PWA Technology
- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Google PWA Guide](https://web.dev/progressive-web-apps/)

### React & TypeScript
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Tailwind CSS
- [Tailwind CSS v4 Docs](https://tailwindcss.com/docs)

### IndexedDB
- [MDN: IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [idb Library Docs](https://github.com/jakearchibald/idb)

## 📋 Checklist for GitHub Upload

Before pushing to GitHub:

- [ ] Remove any personal data from test profiles
- [ ] Update author name in package.json
- [ ] Update GitHub username in URLs
- [ ] Test build: `npm run build`
- [ ] No TypeScript errors: `npm run type-check`
- [ ] Linter passes: `npm run lint`
- [ ] `.gitignore` excludes node_modules and dist/
- [ ] README.md updated if needed
- [ ] CONTRIBUTING.md filled out
- [ ] LICENSE file included

```bash
# Final check before push
git status
npm run lint
npm run type-check
npm run build
```

## 🚀 Next Steps

1. **Install on Phone**
   - Android: Menu → Install app
   - iOS: Share → Add to Home Screen

2. **Use for Real**
   - Create your actual profile
   - Start logging health metrics
   - Scan food to understand nutrition

3. **Share & Get Feedback**
   - Deploy to GitHub Pages
   - Get feedback from friends
   - Report issues and suggestions

4. **Contribute**
   - Fix bugs
   - Add features
   - Improve docs
   - See CONTRIBUTING.md

## 💡 Pro Tips

1. **Scan barcodes in stores** - Build your pantry while shopping
2. **Daily weigh-ins** - See trends over weeks
3. **Log exercise immediately** - Don't forget later
4. **Update profile yearly** - Keeps recommendations accurate
5. **Backup data** - Export periodically via DevTools

## 🎉 You're Ready!

```bash
npm run dev
# Start tracking your health! 💪
```

---

**Questions? See README.md, DEPLOYMENT.md, or open an issue on GitHub! 🚀**
