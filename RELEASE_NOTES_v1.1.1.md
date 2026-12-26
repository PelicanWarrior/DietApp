# Release Notes v1.1.1

## Overview
This release adds critical edit/delete functionality to health metrics and improves the overall form user experience.

## New Features

### Edit/Delete Buttons on Health Metrics
- **Edit Button (✏️)**: Click the blue "Edit" button on any health metric entry to load its data into the form for editing
- **Delete Button (🗑️)**: Click the red "Delete" button to permanently remove a health metric entry
- Both buttons appear below each metric entry in the history section
- Buttons have hover effects for better interactivity

### Improved Form UI
- Form header now dynamically shows "❤️ Add Metrics" or "❤️ Edit Metrics" based on current mode
- Save button text changes to reflect the action: "✅ Save Metrics" or "💾 Update Metrics"
- Form close button (✕) now properly resets the editing state when clicked
- Improved visual hierarchy with font-semibold on save button

### Better Form Accessibility
- Form now has proper ref assignment (formRef) for consistent scrolling behavior
- Form container scrolls into view smoothly when user clicks edit to ensure all controls are visible
- Save button is now always visible and accessible

## Technical Improvements

### Database Integration
- deleteHealthMetric() function: Removes metric from IndexedDB by ID
- updateHealthMetric() function: Updates existing metric with new values
- Both functions include proper error handling and logging

### React State Management
- editingId state tracks which metric (if any) is being edited
- Form resets completely when closed via the close button
- Photo preview clears when switching between add/edit modes

## Bug Fixes
- Form button cutoff issue resolved with better ref handling
- Close button now properly resets all form state
- Edit mode transitions are smooth and consistent

## User Experience
- Clearer visual feedback on what action will be performed (Add vs Edit)
- Buttons with emoji icons make actions immediately recognizable
- Reverse chronological display of metrics (newest first) makes finding recent data easy

## Files Modified
- `src/pages/HealthMetrics.tsx`: Added edit/delete buttons, improved form UI
- `src/lib/database.ts`: deleteHealthMetric() and updateHealthMetric() functions
- `package.json`: Version bumped to 1.1.1

## Testing Recommendations

### Edit Functionality
1. Add a health metric with blood pressure and weight
2. Click the Edit button (✏️)
3. Verify form opens with existing data filled in
4. Modify the values
5. Click "Update Metrics" and verify changes are saved
6. Verify metric updates in reverse chronological order

### Delete Functionality
1. Add multiple health metrics on different dates
2. Click the Delete button (🗑️) on one entry
3. Verify metric is removed from history
4. Refresh the page to confirm deletion persisted

### Form State Reset
1. Click the ➕ button to open form (Add mode)
2. Click Edit on a metric
3. Click the form close button (✕)
4. Click ➕ again to verify form is in Add mode (not Edit)
5. Verify all fields are blank and photo preview is gone

## Known Limitations
- None identified in this release

## Deployment
- Version incremented from 1.1.0 to 1.1.1
- Ready for deployment to GitHub Pages via GitHub Actions
- All changes tested with local dev build
