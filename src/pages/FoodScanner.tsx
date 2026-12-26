import React, { useState, useRef, useEffect } from 'react';
import jsQR from 'jsqr';
import { BarcodeDetector } from 'barcode-detector';
import { db, type FoodItem } from '../lib/database';
import { searchFoodByBarcode, calculateHealthRating, formatProductData } from '../utils/foodApi';

export default function FoodScanner() {
  const [barcode, setBarcode] = useState('');
  const [currentFood, setCurrentFood] = useState<FoodItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showCamera, setShowCamera] = useState(false);
  const [detectedBarcode, setDetectedBarcode] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scanIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start barcode scanning when camera is opened
  useEffect(() => {
    if (showCamera && videoRef.current) {
      console.log('useEffect: Camera shown, starting scan in 500ms...');
      // Wait for video to fully load before starting scan
      const timer = setTimeout(() => {
        console.log('useEffect: Starting barcode scanning now');
        startBarcodeScanning();
      }, 500);
      
      return () => clearTimeout(timer);
    }
    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
        scanIntervalRef.current = null;
      }
    };
  }, [showCamera]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleBarcodeSubmit();
  };

  const startCamera = async () => {
    try {
      console.log('Starting camera...');
      setError('');
      setShowCamera(true); // Set this FIRST so the element renders
      
      const constraints = {
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      };
      
      console.log('Requesting camera with constraints:', constraints);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      
      console.log('Camera stream obtained:', stream);
      
      // Wait a tick for React to render the video element
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          console.log('Video element updated with stream');
        } else {
          console.error('Video ref not available after render');
          setError('Camera element not ready. Please try again.');
          setShowCamera(false);
        }
      }, 0);
    } catch (err) {
      console.error('Camera error details:', err);
      let errorMsg = 'Camera not available. ';
      
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError') {
          errorMsg += 'Permission denied. Please allow camera access in browser settings.';
        } else if (err.name === 'NotFoundError') {
          errorMsg += 'No camera device found on this device.';
        } else if (err.name === 'NotReadableError') {
          errorMsg += 'Camera is in use by another app. Close other apps and try again.';
        } else {
          errorMsg += err.message;
        }
      } else {
        errorMsg += 'Please enter barcode manually.';
      }
      
      setError(errorMsg);
      setShowCamera(false);
    }
  };

  const stopCamera = () => {
    // Stop barcode scanning
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }

    // Stop camera stream
    if (videoRef.current && videoRef.current.srcObject) {
      (videoRef.current.srcObject as MediaStream).getTracks().forEach((track) => track.stop());
    }
    setShowCamera(false);
    setDetectedBarcode('');
  };

  const startBarcodeScanning = () => {
    console.log('Starting barcode scanning...');
    let scanCount = 0;
    let detector: any = null;
    
    // Initialize BarcodeDetector for 1D/2D barcodes
    try {
      detector = new BarcodeDetector({ 
        formats: ['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'codabar', 'data_matrix', 'pdf417'] 
      });
      console.log('BarcodeDetector initialized successfully');
    } catch (err) {
      console.warn('BarcodeDetector not available, using jsQR only:', err);
      detector = null;
    }
    
    // Scan every 500ms
    scanIntervalRef.current = setInterval(async () => {
      scanCount++;
      
      if (!canvasRef.current || !videoRef.current) {
        if (scanCount === 1) console.log('Scan attempt', scanCount, '- Missing refs');
        return;
      }

      const readyState = videoRef.current.readyState;
      if (readyState !== HTMLMediaElement.HAVE_ENOUGH_DATA) {
        if (scanCount % 10 === 0) {
          console.log('Scan attempt', scanCount, '- Video not ready. ReadyState:', readyState);
        }
        return;
      }

      try {
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) {
          console.error('Could not get canvas context');
          return;
        }

        // Set canvas size to match video
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;

        if (scanCount === 1) {
          console.log('Canvas dimensions:', canvasRef.current.width, 'x', canvasRef.current.height);
          console.log('Video dimensions:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
        }

        // Draw video frame to canvas
        ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);

        // Get image data
        const imageData = ctx.getImageData(0, 0, canvasRef.current.width, canvasRef.current.height);
        
        if (scanCount === 1) {
          console.log('Image data:', imageData.data.length, 'bytes');
        }

        let barcodeFound = null;

        // Try BarcodeDetector first (supports 1D and 2D barcodes)
        if (detector) {
          try {
            const detectedCodes = await detector.detect(canvasRef.current);
            if (detectedCodes && detectedCodes.length > 0) {
              barcodeFound = detectedCodes[0].rawValue;
              console.log('✅ BarcodeDetector found:', detectedCodes[0].format, '=', barcodeFound);
            }
          } catch (err) {
            if (scanCount === 1) console.log('BarcodeDetector error:', err);
          }
        }

        // If BarcodeDetector didn't find anything, try jsQR for QR codes
        if (!barcodeFound) {
          const code = jsQR(imageData.data, imageData.width, imageData.height, { inversionAttempts: 'dontInvert' });
          if (code && code.data) {
            barcodeFound = code.data;
            if (scanCount % 10 === 0 || barcodeFound) {
              console.log('✅ jsQR found:', barcodeFound);
            }
          }
        }

        if (scanCount % 10 === 0 && !barcodeFound) {
          console.log('Scan attempt', scanCount, '- Decoded, barcode found:', false);
        }

        if (barcodeFound) {
          console.log('✅ BARCODE DETECTED:', barcodeFound);
          setDetectedBarcode(barcodeFound);
          setBarcode(barcodeFound);
          
          // Auto-search after detecting barcode
          setTimeout(() => {
            handleBarcodeSubmit(barcodeFound);
          }, 500);
        }
      } catch (err) {
        console.error('Error during barcode scan:', err);
      }
    }, 500);
  };

  const handleBarcodeSubmit = async (scannedCode?: string) => {
    const codeToSearch = scannedCode || barcode;
    
    if (!codeToSearch.trim()) return;

    setLoading(true);
    setError('');
    setCurrentFood(null);

    try {
      // Check if already in cache
      let foodItem = await db.getFoodItemByBarcode(codeToSearch);

      if (!foodItem) {
        // Fetch from API
        const product = await searchFoodByBarcode(codeToSearch);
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
      setDetectedBarcode('');
    } catch (err) {
      setError('Error scanning barcode. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 space-y-6 mt-4">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">🍎 Food Scanner</h2>

        <form onSubmit={handleFormSubmit} className="space-y-3">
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
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-sm text-blue-800">
              📡 Scanning for barcodes... Point camera at a barcode
            </div>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full border border-gray-300 rounded-lg bg-black"
              style={{ aspectRatio: '16/9' }}
            />
            <canvas ref={canvasRef} className="hidden" width={640} height={480} />
            
            <div className="flex gap-2">
              <button
                type="button"
                onClick={async () => {
                  if (videoRef.current && canvasRef.current) {
                    console.log('Manual scan: Drawing canvas...');
                    const ctx = canvasRef.current.getContext('2d');
                    if (!ctx) return;
                    
                    canvasRef.current.width = videoRef.current.videoWidth;
                    canvasRef.current.height = videoRef.current.videoHeight;
                    ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
                    
                    console.log('Manual scan: Canvas ready, attempting detection...');
                    
                    // Test BarcodeDetector
                    try {
                      const detector = new BarcodeDetector({ 
                        formats: ['qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39'] 
                      });
                      const codes = await detector.detect(canvasRef.current);
                      console.log('BarcodeDetector result:', codes);
                      if (codes.length > 0) {
                        setDetectedBarcode(codes[0].rawValue);
                        setBarcode(codes[0].rawValue);
                      } else {
                        console.log('No barcode detected');
                      }
                    } catch (err) {
                      console.error('BarcodeDetector error:', err);
                    }
                  }
                }}
                className="flex-1 bg-purple-50 hover:bg-purple-100 text-purple-700 py-2 px-3 rounded font-medium text-sm"
              >
                📸 Manual Scan
              </button>
              <button
                type="button"
                onClick={() => {
                  if (videoRef.current) {
                    console.log('Debug: Video status');
                    console.log('  Width:', videoRef.current.videoWidth);
                    console.log('  Height:', videoRef.current.videoHeight);
                    console.log('  ReadyState:', videoRef.current.readyState);
                    console.log('  Has srcObject:', !!videoRef.current.srcObject);
                  }
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-2 px-3 rounded font-medium text-sm"
              >
                🔍 Debug
              </button>
            </div>

            {detectedBarcode && (
              <div className="bg-green-100 border border-green-400 p-3 rounded-lg text-sm text-green-800">
                ✅ Detected: {detectedBarcode}
              </div>
            )}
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
                console.log('Add to Pantry clicked for:', currentFood.name);
                console.log('Dispatching event with detail:', currentFood);
                
                // Create and dispatch event
                const event = new CustomEvent('addToPantry', { 
                  detail: currentFood,
                  bubbles: true
                });
                
                window.dispatchEvent(event);
                console.log('Event dispatched successfully');
                
                setError('');
                setCurrentFood(null);
                setBarcode('');
                
              } catch (err) {
                console.error('Error in Add to Pantry:', err);
                setError('Failed to add to pantry. Please try again.');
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
