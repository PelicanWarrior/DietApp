# Diet & Health Tracker PWA

A comprehensive health and wellness tracking application built as a **Progressive Web App (PWA)** that works offline with local data storage. Track your health metrics, monitor food nutrition, manage your pantry, and log exercises—all while keeping your data private on your device.

## ✨ Features

### 🏥 Health Metrics Tracking
- Record blood pressure (systolic/diastolic)
- Track pulse/heart rate
- Monitor weight
- Upload health photos
- Add personal notes
- View historical data with ideal ranges
- Get personalized recommendations based on your profile

### 🍎 Food Scanner & Nutrition
- Scan food barcodes to get nutritional information
- Access OpenFoodFacts database (free, community-sourced)
- **Traffic Light System** (Green/Amber/Red) for quick health assessment
- View nutritional breakdown: calories, protein, carbs, fats, fiber
- Locally cached food data for offline access
- Add items to your pantry

### 🏪 Pantry Management
- Track food items you have at home
- Manage quantities
- Set expiry dates with warnings
- Color-coded alerts:
  - 🟢 Green: Fresh
  - 🟡 Amber: Expiring soon (within 7 days)
  - 🔴 Red: Expired
- Quick reference for nutritional values

### 💪 Exercise Tracking
- Log various exercise types: Running, Walking, Cycling, Swimming, Gym/Strength, Yoga, Sports, Dance, etc.
- Track duration and intensity (Light/Moderate/Vigorous)
- Automatic calorie burn estimation
- Target heart rate zones based on your age
- Safety recommendations based on medical conditions
- Detailed activity history

### 👤 Personalized Profile
- Age, weight, height, gender
- Activity level classification
- Medical conditions (optional)
- Current medications (optional)
- Used to calculate ideal metrics and personalized recommendations

## 🚀 Technology Stack

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS v4
- **Local Storage**: IndexedDB (persistent, survives app updates)
- **PWA**: Service Workers + Vite PWA Plugin
- **APIs**: OpenFoodFacts (barcode data)
- **Package Manager**: npm

## 💾 Data Storage & Offline

This app uses **IndexedDB** for local storage, which means:
- ✅ All data stays on your device
- ✅ Works offline after first load
- ✅ Data persists across app updates
- ✅ No cloud sync or account required
- ✅ No personal data leaves your device

## 📱 PWA Installation

### On Android
1. Open the app in your browser
2. Tap the menu (⋮) → "Install app" or "Add to Home screen"
3. The app appears as a standalone app on your home screen

### On iOS
1. Open the app in Safari
2. Tap Share (⬆️) → "Add to Home Screen"
3. The app appears as a standalone app on your home screen

### On Desktop
1. Open the app in Chrome/Edge
2. Click the install icon in the address bar
3. The app opens in a standalone window

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ 
- npm 9+

### Local Development

```bash
# Clone the repository
git clone https://github.com/yourusername/diet-health-tracker.git
cd diet-health-tracker

# Install dependencies
npm install

# Start development server
npm run dev

# The app opens at http://localhost:5173
```

### Build for Production

```bash
# Build optimized version
npm run build

# Preview production build
npm run preview

# Output is in the `dist/` folder ready for deployment
```

## 📋 Usage Guide

### First Time Setup
1. Create your profile with age, weight, height, gender, and activity level
2. Optionally add medical conditions and medications
3. The app calculates personalized health goals

### Health Metrics
1. Go to "Health" tab
2. Enter your measurements (blood pressure, pulse, weight)
3. Optionally upload a progress photo
4. View historical data and trends
5. The app shows how your metrics compare to ideal ranges

### Food Tracking
1. Go to "Food" tab
2. Enter a barcode number or use the camera to scan
3. Food appears with nutritional information
4. The traffic light shows if it's healthy for your profile
5. Add to pantry if you want to track it at home

### Pantry Management
1. Go to "Pantry" tab
2. See all items you've added
3. Update quantities
4. Set expiry dates
5. Get warnings when items are expiring or expired
6. Remove items when used

### Exercise Logging
1. Go to "Exercise" tab
2. Select exercise type and intensity
3. Enter duration
4. View target heart rate range
5. See estimated calories burned
6. App checks if exercise is suitable for your profile
7. View all past exercises

### Profile Updates
1. Go to "Profile" tab
2. Update any measurements or conditions
3. Changes apply immediately to all recommendations

## 🔒 Privacy & Security

- **No tracking**: This app doesn't track you
- **No analytics**: No usage data is collected
- **No accounts**: No login or account creation required
- **Local only**: All data stays on your device
- **No ads**: No advertisements or monetization
- **Open source**: Code is transparent and verifiable

## 🌐 Deployment

### Deploy to GitHub Pages
```bash
npm run build
# Push the dist/ folder to your GitHub repository
```

### Deploy to Netlify
```bash
npm run build
# Connect your repository to Netlify
# Netlify auto-builds and deploys on push
```

### Deploy to Vercel
```bash
npm run build
# Connect your repository to Vercel
# Vercel auto-builds and deploys
```

## 📊 Data Structure

### IndexedDB Stores
- **userProfile**: User information and goals
- **healthMetrics**: Blood pressure, pulse, weight, photos
- **foodItems**: Cached food data from OpenFoodFacts
- **pantry**: Items you're tracking at home
- **exerciseLogs**: Exercise history

## 🔄 Data Sync & Backups

Currently, all data is local-only. To backup:
1. Export data manually from browser dev tools
2. Future versions may add:
   - Local export/import (CSV, JSON)
   - Google Drive sync (optional)
   - Encrypted cloud backup

## 🛣️ Future Enhancements (Phase 2+)

- [ ] Recipe suggestions from websites
- [ ] Shop integration (Tesco, Sainsbury's) for healthier alternatives
- [ ] Advanced analytics and trend charts
- [ ] Data export (CSV, PDF)
- [ ] Multi-device sync (optional, encrypted)
- [ ] Meal planning
- [ ] Medication reminders
- [ ] Doctor's notes
- [ ] Integration with wearable devices
- [ ] Dark mode
- [ ] Multiple language support

## 🐛 Known Limitations

- **Barcode scanning**: Currently requires manual barcode entry or image upload
- **Food database**: Relies on OpenFoodFacts which is community-maintained
- **Shop alternatives**: Not yet implemented
- **Recipe integration**: Planned for future release
- **Device limit**: Each device has its own independent data

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 📞 Support

For issues, questions, or suggestions:
1. Open an issue on GitHub
2. Check existing issues for similar problems
3. Provide details about your setup and the problem

## 🎯 Project Goals

- **User Privacy**: Keep all data local
- **Offline First**: Work without internet
- **Health Focused**: Provide actionable health insights
- **Easy to Use**: Intuitive interface for all users
- **Accessible**: Work on any device via PWA
- **Maintainable**: Clean, well-documented code

---

**Happy tracking! 🎉**
