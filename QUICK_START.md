# Quick Start Guide - v1.1.0

## 🏥 Health Metrics Page

### View Your History
1. Tap **Health** in the navigation
2. See all your previous entries displayed
3. Most recent entries appear at the top
4. Each entry shows: Date, BP, Pulse, Weight, Notes, Photos (if added)

### Add New Metrics
1. Click the **➕** button (floating blue button, bottom-right)
2. The form slides up with these fields:
   - **Date** - which day you're recording (defaults to today)
   - **Blood Pressure** - Systolic and Diastolic (e.g., 120/80)
   - **Pulse** - beats per minute (e.g., 72)
   - **Weight** - in kg (e.g., 70)
   - **Photo** - upload a picture (optional)
   - **Notes** - any additional info (optional)
3. Click **Save Metrics**
4. Form closes automatically ✓

### Tips
- **Leave fields blank** if you don't have data for that day
- **Photos are optional** - only upload if needed
- **Notes are helpful** - e.g., "Feeling great", "After exercise", etc.

---

## 🍎 Food Scanner Page

### Search by Barcode
1. Tap **Food** in the navigation
2. Enter a barcode number in the input field
3. Click **Search**
4. See nutritional info and health rating (green/amber/red)
5. Click **Add to Pantry** to save it

### Use Camera
1. Click **📷 Camera** button
2. If permission dialog appears, tap **Allow**
3. Point camera at barcode
4. *(Note: Automatic barcode detection requires setup)*
5. If camera doesn't work, go back and enter barcode manually

### View Food Details
Before adding to pantry, you can see:
- **Food name** and barcode
- **Health rating** - traffic light system
- **Calories per 100g**
- **Nutrients** - Protein, Carbs, Fat, Fiber
- **Product image** (if available)

---

## 🏪 Pantry Page

### View Your Items
1. Tap **Pantry** in the navigation
2. See all food items you've added
3. Each item shows:
   - Name and health rating
   - Calories and nutrients
   - Quantity and expiry date
   - Warnings if expiring soon or expired

### Manage Items
- **Change quantity** - Edit the number field
- **Set expiry date** - Pick a date from the calendar
- **Remove item** - Click the 🗑️ button

### Status Colors
- 🟢 **Green border** - Item is good
- 🟠 **Amber border** - Expiring within 7 days
- 🔴 **Red border** - Item has expired

---

## 💪 Exercise Page

Track your workouts:
1. Tap **Exercise** in the navigation
2. Add exercise activities with:
   - Duration (minutes)
   - Intensity (low/moderate/high)
   - Notes about the activity
3. View history of workouts
4. See calories burned estimates

---

## 👤 Profile Page

Update your information:
1. Tap **Profile** in the navigation (or during setup)
2. Enter/Update:
   - Name
   - Age
   - Gender
   - Height
   - Weight
3. Click **Save**

The app uses this info to calculate:
- Ideal blood pressure ranges
- Healthy weight ranges
- Normal pulse ranges
- Calorie estimates

---

## 🔧 Troubleshooting

### Camera Not Working
**Problem:** Camera button doesn't open camera
**Solution:** 
1. Check browser permissions (allow camera)
2. Use manual barcode entry instead
3. Try a different browser if on mobile
4. Check console for error messages (F12)

### Add to Pantry Not Working
**Problem:** Click button but nothing happens
**Solution:**
1. Make sure you have internet (for checking pantry)
2. Check browser console for errors (F12 → Console)
3. Try refreshing the page (F5)
4. Clear browser cache if persists

### Data Not Showing
**Problem:** Saved metrics don't appear in history
**Solution:**
1. Refresh the page (F5)
2. Check browser console for errors (F12)
3. Make sure IndexedDB is enabled
4. Try a different browser

### App Slow or Freezing
**Problem:** App takes long time to load or respond
**Solution:**
1. Close other browser tabs
2. Clear browser cache
3. Check internet connection
4. Try reloading the page (F5)

---

## 📊 Data Storage

All your data is stored **locally on your device** using IndexedDB:
- ✅ Works offline
- ✅ Data persists between sessions
- ✅ Updates don't delete data
- ⚠️ Clearing browser data will delete everything
- ⚠️ Not synced to other devices

### Backup Recommendations
Your data is stored in browser storage. To keep it safe:
1. Take screenshots of important entries
2. Export data regularly (manual method)
3. Use same device consistently
4. Don't clear browser cache

---

## 🌐 Offline Capability

This app is a **PWA** (Progressive Web App):
- Works without internet
- Uses cached data
- Syncs when online
- Installable as app on mobile

### Install as App (Mobile)
**Android:**
1. Open Chrome browser
2. Go to app URL
3. Tap menu (three dots)
4. Tap **"Install app"**

**iPhone:**
1. Open in Safari
2. Tap Share button
3. Tap **"Add to Home Screen"**

---

## 📱 Mobile Tips

- **Small screen?** Forms are optimized for mobile
- **Landscape mode?** Still works but portrait is better
- **Touch targets** - All buttons are easy to tap
- **Keyboard** - Hides automatically when done typing
- **Photos** - Use camera roll or take new photos

---

## 🆘 Get Help

If something isn't working:
1. **Check browser console** - F12 → Console tab
2. **Look for error messages** - Red text in console
3. **Try another browser** - Chrome, Firefox, Safari
4. **Clear cache** - Settings → Clear browsing data
5. **Refresh page** - F5 or Ctrl+R

If problem persists:
- Note the error message
- Check GitHub issues page
- Create a new GitHub issue with details

---

## 📈 Version Information

- **Current Version:** 1.1.0
- **Updated:** December 26, 2026
- **Last Check:** App should auto-update from GitHub
- **Changes:** See RELEASE_NOTES_v1.1.0.md

---

## 🎯 Quick Tips

✨ **Pro Tips:**
- Add notes daily for better tracking
- Review history weekly to spot trends
- Photos help remember context
- Keep expiry dates updated for pantry items
- Use exercise log to stay motivated

🔐 **Privacy & Security:**
- All data stored locally (not sent to servers)
- No personal data leaves your device
- Safe to use on public WiFi (no cloud sync)
- Clear browser cache to remove all data

⚡ **Performance:**
- App gets faster each time you use it (caching)
- Takes ~1-2 seconds to load first time
- Instant loads after first use (offline capable)
- Works great on 3G/4G/5G connections
