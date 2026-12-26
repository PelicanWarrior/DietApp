# Debugging Guide - Camera & Pantry Issues

## 🔧 How to Debug Issues

### Open Browser Developer Console
1. **Desktop Browser:**
   - Press `F12` or `Ctrl+Shift+I` (Windows) / `Cmd+Option+I` (Mac)
   - Look for the **Console** tab

2. **Mobile Browser:**
   - Chrome: Open Chrome DevTools (usually requires remote debugging)
   - Firefox: Open Firefox Developer Tools
   - Safari (iPhone): Settings → Safari → Advanced → Web Inspector

### Look for Logs
When you use the app, you should see logs in the console like:
```
✓ Database initialized successfully
✓ Pantry event listener registered
✓ Loaded pantry items: [Array]
```

---

## 🎥 Camera Issues

### What Should Happen
1. Click **📷 Camera** button
2. See console log: `"Starting camera..."`
3. Browser asks for camera permission
4. Click **Allow**
5. See video preview from camera

### If Camera Doesn't Open

**Check Console for Error Messages:**

#### ❌ "Permission denied"
```
Camera error details: DOMException: NotAllowedError
```
**Solution:**
1. Check if you granted permission
2. Go to **Settings → [Browser] → Permissions → Camera** 
3. Enable camera for the website
4. Reload page (F5)
5. Try camera again

#### ❌ "No camera device found"
```
Camera error details: DOMException: NotFoundError
```
**Solution:**
1. Check if device has a camera
2. Try another browser
3. Restart device
4. Use manual barcode entry instead

#### ❌ "Camera in use by another app"
```
Camera error details: DOMException: NotReadableError
```
**Solution:**
1. Close other apps using camera (Zoom, Skype, FaceTime, etc.)
2. Close other browser tabs with camera access
3. Close and reopen browser
4. Try camera again

#### ❌ No specific error shown
**Solutions:**
1. Check browser console (F12 → Console)
2. Look for red text with error details
3. Try a different browser
4. Update browser to latest version
5. Use manual barcode entry

---

## 🏪 Add to Pantry Not Working

### What Should Happen
1. Find a food item (enter barcode and search)
2. See food details displayed
3. Click **➕ Add to Pantry**
4. See alert: `"✓ "[Food Name]" added to pantry!"`
5. Go to **Pantry** tab
6. See the item in your pantry list

### If Item Doesn't Appear

**Step 1: Check Console Logs**

Look for these messages (in this order):
```
1. "Add to Pantry clicked for: [Food Name]"
2. "Dispatching event with detail: {...}"
3. "Event dispatched successfully"
4. "Pantry received addToPantry event"
5. "Food item from event: {...}"
6. "Adding to pantry: {...}"
7. "Database result: 1" (or similar number)
8. "Loading pantry items..."
9. "Loaded pantry items: [Array]"
10. "✓ "[Food Name]" added to pantry!"
```

**If You DON'T See These Messages:**

#### ❌ Messages Stop at "Event dispatched successfully"
- **Problem:** Pantry component isn't listening
- **Solution:**
  1. Make sure you're on the Food tab when clicking Add
  2. Refresh page (F5)
  3. Try again

#### ❌ See "Error adding to pantry"
- **Problem:** Database operation failed
- **Solution:**
  1. Check the full error message in console
  2. Refresh page (F5)
  3. Clear browser cache (Settings → Clear browsing data)
  4. Try again

#### ❌ Pantry loads but item not in list
- **Problem:** Database added item, but didn't save properly
- **Solution:**
  1. Refresh page (F5) to reload from database
  2. Check IndexedDB directly (see section below)

---

## 🗄️ Check IndexedDB (Advanced)

### View Database Directly
1. Open **Developer Tools** (F12)
2. Go to **Application** tab (Chrome/Edge) or **Storage** (Firefox)
3. Expand **IndexedDB**
4. Click **diet-app-db**
5. Click **pantry** store

### What You Should See
- **id:** 1, 2, 3, etc. (auto-incrementing)
- **name:** Food name
- **barcode:** EAN/UPC code
- **quantity:** Number (should be 1 when added)
- **addedDate:** Today's date
- **healthRating:** "green", "amber", or "red"
- **calories, protein, etc.:** Nutritional info

### If Pantry Store is Empty
1. Item never got to database
2. Check console for "Adding to pantry" log
3. If that log shows but item not in DB, IndexedDB might be corrupted
4. **Solution:** Clear IndexedDB completely and try again

### How to Clear IndexedDB
1. Developer Tools → Application (or Storage)
2. Right-click on **diet-app-db**
3. Click **Delete**
4. Refresh page (F5)
5. App will recreate database on next use

---

## 🧪 Testing Checklist

### Camera Test
- [ ] Open Food tab
- [ ] Open Console (F12)
- [ ] Click 📷 Camera
- [ ] See "Starting camera..." in console
- [ ] Check if permission dialog appears
- [ ] If error, read the error message
- [ ] Screenshot console if you need help

### Pantry Test
- [ ] Enter barcode (or use: 5000112637400 for Coca-Cola)
- [ ] Click Search
- [ ] See food info displayed
- [ ] Open Console (F12)
- [ ] Click Add to Pantry
- [ ] Check console for all 10 steps (see above)
- [ ] Go to Pantry tab
- [ ] Verify item appears in list
- [ ] Screenshot console if issues found

### Database Test
- [ ] Developer Tools → Application → IndexedDB → diet-app-db
- [ ] Check pantry store
- [ ] Verify items are there
- [ ] Check item has: name, barcode, quantity, addedDate
- [ ] Screenshot if data looks wrong

---

## 📋 Info to Provide if Asking for Help

If something still doesn't work, provide:

1. **What you were doing:**
   - e.g., "Tried to add Coca-Cola to pantry"

2. **What happened:**
   - e.g., "Alert said added, but nothing shows in Pantry tab"

3. **Error from console:**
   - Copy the red error text from Console tab (F12)
   - Include full error message and line number

4. **Steps you tried:**
   - e.g., "Refreshed page, cleared cache, tried different browser"

5. **Device/Browser:**
   - Device: iPhone/Android/PC
   - Browser: Chrome/Safari/Firefox
   - Version: (optional but helpful)

6. **Screenshots:**
   - Screenshot of error message
   - Screenshot of console (F12 → Console)
   - Screenshot of IndexedDB (F12 → Application → IndexedDB)

---

## 🚀 Quick Fixes to Try First

**Before everything else:**
1. ✅ Refresh page: `F5` or `Ctrl+R`
2. ✅ Clear cache: **Settings → Clear browsing data**
3. ✅ Restart app: Close browser completely and reopen
4. ✅ Try different browser: Chrome, Firefox, Safari, Edge
5. ✅ Restart device: Turn phone/computer off and on

**If still not working:**
1. ✅ Clear IndexedDB completely
2. ✅ Check console for specific error messages
3. ✅ Check browser permissions
4. ✅ Update browser to latest version

---

## 📝 Console Log Glossary

| Message | Means |
|---------|-------|
| `✓ Database initialized successfully` | App is ready |
| `✓ Pantry event listener registered` | Pantry is listening for items |
| `Camera error details: NotAllowedError` | Camera permission denied |
| `Camera stream obtained: MediaStream` | Camera working correctly |
| `Loaded pantry items: Array(5)` | 5 items in pantry |
| `Database result: 1` | Item saved with ID 1 |
| `Error adding to pantry` | Database operation failed |

---

## 🔗 Resources

- **MDN Camera API:** https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- **IndexedDB Guide:** https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- **Browser Console Tips:** https://developer.mozilla.org/en-US/docs/Tools/Browser_Console

---

## 💡 Pro Tips

- **Keep console open while testing** - You'll see logs in real-time
- **Copy errors to notepad** - Easier to understand and share
- **Clear cache between tests** - Prevents old cached code from interfering
- **Test in private/incognito mode** - Fresh start without cached data
- **Use Chrome on desktop** - Developer tools work best there

---

## 🎓 What the Logs Tell You

### Camera Startup Sequence (What to Expect)
```
1. "Starting camera..." - User clicked button
2. "Requesting camera with constraints: {...}" - Asking for camera
3. "Camera stream obtained: MediaStream" - Success!
4. "Video element updated with stream" - Video showing

OR errors if something went wrong:
"Camera error details: DOMException: NotAllowedError"
"Permission denied. Please allow camera access in browser settings."
```

### Pantry Add Sequence (What to Expect)
```
1. "Add to Pantry clicked for: Coca-Cola" - Button clicked
2. "Dispatching event with detail: {...}" - Sending to Pantry
3. "Event dispatched successfully" - Event sent
4. "Pantry received addToPantry event" - Pantry got it
5. "Food item from event: {...}" - Has all data
6. "Adding to pantry: {...}" - Saving to DB
7. "Database result: 1" - Saved with ID 1
8. "Loading pantry items..." - Refreshing list
9. "Loaded pantry items: Array(1)" - 1 item loaded
10. "✓ 'Coca-Cola' added to pantry!" - Success!

If any step is missing, something failed at that point.
```

---

**Version:** v1.1.0  
**Last Updated:** December 26, 2026  
**Status:** Debugging improvements in progress
