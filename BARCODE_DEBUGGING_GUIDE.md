# Barcode Scanning Debugging Guide

## Quick Test Steps

Since the barcode scanning isn't detecting anything, let's debug step by step:

### Step 1: Check Browser Console
1. Open your app in a web browser
2. Open Developer Tools (F12 or Ctrl+Shift+I)
3. Go to the "Console" tab
4. Look for any error messages (they appear in red)

### Step 2: Navigate to Food Scanner
1. Click on the Food Scanner tab
2. Click the "📷 Camera" button
3. Allow camera access when prompted
4. **Look at the console** - You should see logs like:
   - "useEffect: Camera shown, starting scan in 500ms..."
   - "useEffect: Starting barcode scanning now"
   - "Starting barcode scanning..."

### Step 3: Check Video Status
1. With the camera open, **click the "🔍 Debug: Check Video Status" button**
2. Look at the console output - should show:
   - "Manual scan button clicked"
   - "Video width: [number]" (should be > 0)
   - "Video height: [number]" (should be > 0)
   - "Video readyState: [number]" (should be 4 = HAVE_ENOUGH_DATA)

### Step 4: Expected Console Output When Scanning
Every 10 scan attempts (every 5 seconds), you should see:
```
Scan attempt 10 - Decoded, code found: false
Scan attempt 20 - Decoded, code found: false
...
(or "Decoded, code found: true" if barcode is detected)
```

## Possible Issues and Solutions

### Issue 1: "Video width: 0" or "Video height: 0"
**Problem**: Video dimensions are zero - camera isn't properly initialized

**Solutions**:
- Try refreshing the page
- Check if browser has camera permission
- Try a different browser
- Close other apps using the camera

### Issue 2: "Video readyState: 1" or less (not 4)
**Problem**: Video isn't ready yet

**Solutions**:
- Wait longer before pointing barcode at camera
- Try refreshing and waiting 2-3 seconds before scanning
- Check camera permissions

### Issue 3: Canvas has no width/height
**Problem**: Canvas isn't being sized properly

**Solutions**:
- Check console for canvas dimension logs
- Should match video dimensions (not 640x480 default)

### Issue 4: "Decoded, code found: true" but nothing happens
**Problem**: Barcode is detected but food search isn't working

**Solutions**:
- Check if barcode is in the food database
- Try a different barcode that you know exists
- Check if there are any errors in the "Search" logic

## What Should Happen

**Complete successful flow:**
1. Click Camera → see "📡 Scanning for barcodes..."
2. Camera loads → see video feed
3. Click Debug button → see "Video width: 1280, height: 720, readyState: 4"
4. Point barcode at camera → after a moment, see "✅ Detected: [barcode_number]"
5. App searches for food → see food product appear below
6. Can click "Add to Pantry" to save it

## Testing With QR Codes

If barcode scanning isn't working:
1. Try a **QR code** instead - jsQR is specifically designed for QR codes
2. Generate a test QR code at: https://www.qr-code-generator.com/
3. Take a screenshot of the QR code on another device
4. Hold it in front of your camera

## Detailed Log Analysis

Look for these patterns in console:

### Good Logs (working):
```
useEffect: Camera shown, starting scan in 500ms...
useEffect: Starting barcode scanning now
Starting barcode scanning...
Canvas dimensions: 1280 x 720
Video dimensions: 1280 x 720
Image data: 3686400 bytes
Scan attempt 10 - Decoded, code found: false
✅ BARCODE DETECTED: 5901234123457
```

### Bad Logs (not working):
```
Scan attempt 10 - Missing refs  ← Canvas/video not found
Scan attempt 10 - Video not ready. ReadyState: 1  ← Video not loaded
Scan attempt 10 - Decoded, code found: false  ← Scanning but no detection
```

## Browser Compatibility

Barcode scanning requires:
- **Chrome/Edge**: ✅ Fully supported
- **Firefox**: ✅ Fully supported  
- **Safari**: ✅ Supported (iOS 11+)
- **Mobile Browsers**: ✅ Supported on Android and iOS

## Network/API Issues

If barcode is detected but product not found:
1. Check Network tab in Dev Tools
2. Look for API calls to `barcode.rest` or food database API
3. Check if network response has status 200 (success)
4. If getting 404 - barcode doesn't exist in database

## Still Not Working?

If none of these steps help:
1. **Share the console logs** when camera is running
2. **Show what video dimensions appear** (from Debug button)
3. **Try with a QR code** to see if QR detection works
4. **Clear browser cache** and reload
5. Try **in a different browser**

## Technical Details

### jsQR Library
- Specifically designed for QR codes
- May have trouble with:
  - 1D barcodes (UPC, EAN)
  - Very small barcodes
  - Blurry camera feed
  - Poor lighting

### Canvas Drawing
- Requires video to be `readyState === 4` (HAVE_ENOUGH_DATA)
- Video dimensions must be > 0
- Image data size = width × height × 4 (RGBA)

### Scan Loop
- Runs every 500ms
- Checks video state before processing
- Logs only every 10 attempts to avoid console spam
- Stops when camera is closed
