import React, { useState, useRef } from 'react';
import { db, type FoodItem } from '../lib/database';
import { searchFoodByBarcode, calculateHealthRating, formatProductData } from '../utils/foodApi';

export default function FoodScanner() {
  const [barcode, setBarcode] = useState('');
  const [currentFood, setCurrentFood] = useState<FoodItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcode.trim()) return;

    setLoading(true);
    setError('');
    setCurrentFood(null);

    try {
      // Check if already in cache
      let foodItem = await db.getFoodItemByBarcode(barcode);

      if (!foodItem) {
        // Fetch from API
        const product = await searchFoodByBarcode(barcode);
        if (!product) {
          setError('Food not found. Try another barcode.');
          setLoading(false);
          return;
        }

        // Calculate health rating
        const healthRating = calculateHealthRating(product);
        const formatted = formatProductData(product, healthRating);

        // Save to cache
        await db.addFoodItem(formatted);
        foodItem = formatted;
      }

      setCurrentFood(foodItem);
      setBarcode('');
    } catch (err) {
      setError('Error scanning barcode. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowCamera(true);
      }
    } catch (err) {
      setError('Camera not available. Please check permissions or enter barcode manually.');
      console.error('Camera error:', err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
    }
    setShowCamera(false);
  };

  const capturePhoto = async () => {
    if (canvasRef.current && videoRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

      setError('Barcode detection requires additional setup. Please enter barcode manually or upload image.');
    }
  };

  return (
    <div className="p-4 space-y-6 mt-4">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">🍎 Food Scanner</h2>

        <form onSubmit={handleBarcodeSubmit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Barcode</label>
            <input
              type="text"
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="Enter or scan barcode..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div className="flex gap-2">
            <button type="submit" disabled={loading} className="flex-1 btn-primary py-2">
              {loading ? 'Searching...' : 'Search'}
            </button>
            <button
              type="button"
              onClick={showCamera ? stopCamera : startCamera}
              className="flex-1 btn-secondary py-2"
            >
              {showCamera ? '❌ Close Camera' : '📷 Camera'}
            </button>
          </div>
        </form>

        {showCamera && (
          <div className="mt-4 space-y-2">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-full border border-gray-300 rounded-lg"
            />
            <canvas ref={canvasRef} className="hidden" width={640} height={480} />
            <button
              type="button"
              onClick={capturePhoto}
              className="w-full btn-secondary py-2"
            >
              📸 Capture
            </button>
          </div>
        )}

        {error && <div className="bg-red-100 text-red-800 p-3 rounded-lg text-sm">{error}</div>}
      </div>

      {currentFood && (
        <div className="card">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{currentFood.name}</h3>
              <p className="text-gray-600 text-sm">Barcode: {currentFood.barcode}</p>
            </div>
            <div className={`traffic-light-badge traffic-light-${currentFood.healthRating}`}>
              {currentFood.healthRating.toUpperCase()}
            </div>
          </div>

          {currentFood.imageUrl && (
            <img
              src={currentFood.imageUrl}
              alt={currentFood.name}
              className="w-full max-h-48 object-cover rounded-lg mb-4"
            />
          )}

          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-gray-600 text-sm">Calories (per 100g)</p>
                <p className="text-2xl font-bold text-gray-900">{currentFood.calories}</p>
              </div>
              {currentFood.protein && (
                <div>
                  <p className="text-gray-600 text-sm">Protein</p>
                  <p className="text-2xl font-bold text-gray-900">{currentFood.protein}g</p>
                </div>
              )}
              {currentFood.carbs && (
                <div>
                  <p className="text-gray-600 text-sm">Carbs</p>
                  <p className="text-2xl font-bold text-gray-900">{currentFood.carbs}g</p>
                </div>
              )}
              {currentFood.fat && (
                <div>
                  <p className="text-gray-600 text-sm">Fat</p>
                  <p className="text-2xl font-bold text-gray-900">{currentFood.fat}g</p>
                </div>
              )}
              {currentFood.fiber && (
                <div>
                  <p className="text-gray-600 text-sm">Fiber</p>
                  <p className="text-2xl font-bold text-gray-900">{currentFood.fiber}g</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              try {
                // Dispatch event for Pantry component to listen to
                window.dispatchEvent(new CustomEvent('addToPantry', { detail: currentFood }));
                setError('');
                // Show feedback that it was added
                alert(`✓ "${currentFood.name}" added to pantry!`);
                setCurrentFood(null);
                setBarcode('');
              } catch (err) {
                setError('Failed to add to pantry. Please try again.');
                console.error(err);
              }
            }}
            className="w-full btn-primary py-3"
          >
            ➕ Add to Pantry
          </button>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">📖 How it works</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Enter a barcode number or use the camera to scan</li>
          <li>• The app fetches nutritional data from OpenFoodFacts</li>
          <li>• Foods are rated with a traffic light system (green/amber/red)</li>
          <li>• Add items to your pantry to track what you have at home</li>
          <li>• Foods are cached locally for quick access later</li>
        </ul>
      </div>
    </div>
  );
}
