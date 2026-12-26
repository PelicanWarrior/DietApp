import { useState, useEffect } from 'react';
import { db, type PantryItem } from '../lib/database';
import { formatDateForDisplay } from '../utils/helpers';

export default function Pantry() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const loadPantry = async () => {
    try {
      console.log('Loading pantry items...');
      setLoading(true);
      const items = await db.getPantryItems();
      console.log('Loaded pantry items:', items);
      setPantryItems(items);
      setLoading(false);
    } catch (err) {
      console.error('Error loading pantry:', err);
      alert(`Error loading pantry: ${err instanceof Error ? err.message : 'Unknown error'}`);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPantry();
  }, []);

  const handleQuantityChange = async (id: number, quantity: number) => {
    if (quantity > 0) {
      await db.updatePantryItem(id, { quantity });
      loadPantry();
    }
  };

  const handleRemove = async (id: number) => {
    if (confirm('Remove this item from pantry?')) {
      await db.removePantryItem(id);
      loadPantry();
    }
  };

  const handleExpiryChange = async (id: number, expiryDate: string) => {
    await db.updatePantryItem(id, { expiryDate });
    loadPantry();
  };

  const getHealthRatingColor = (rating: string): string => {
    switch (rating.toLowerCase()) {
      case 'green':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'amber':
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'red':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const isExpiringSoon = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry >= 0;
  };

  const isExpired = (expiryDate?: string) => {
    if (!expiryDate) return false;
    const expiry = new Date(expiryDate);
    const today = new Date();
    return expiry < today;
  };

  return (
    <div className="p-4 space-y-6 mt-4">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">🏪 Pantry</h2>
        <p className="text-gray-600 mb-4">Track the food items you have at home</p>

        {loading ? (
          <p className="text-gray-500">Loading...</p>
        ) : pantryItems.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-2">Your pantry is empty</p>
            <p className="text-sm text-gray-400">Scan food items to add them here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {pantryItems.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-lg overflow-hidden">
                {/* Header - Always visible */}
                <button
                  onClick={() => setExpandedId(expandedId === item.id ? null : item.id!)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div className="flex items-center gap-3 text-left flex-1">
                    <div className={`w-6 h-6 rounded border-2 ${getHealthRatingColor(item.healthRating)}`}></div>
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                  </div>
                  <span className="text-xl transition-transform" style={{ transform: expandedId === item.id ? 'rotate(180deg)' : 'rotate(0deg)' }}>
                    ▼
                  </span>
                </button>

                {/* Expanded Details */}
                {expandedId === item.id && (
                  <div className="border-t border-gray-200 bg-gray-50 p-4 space-y-3">
                    {/* Basic Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <label className="block text-gray-600 font-medium mb-1">Quantity</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id!, parseInt(e.target.value))}
                          className="w-full px-3 py-2 border border-gray-300 rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-medium mb-1">Expiry Date</label>
                        <input
                          type="date"
                          value={item.expiryDate || ''}
                          onChange={(e) => handleExpiryChange(item.id!, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded"
                        />
                      </div>
                    </div>

                    {/* Nutrition Info */}
                    <div>
                      <p className="text-gray-600 font-medium mb-2 text-sm">📊 Nutrition (per 100g)</p>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {item.calories && (
                          <div className="bg-white p-2 rounded border border-gray-200">
                            <span className="text-gray-600">Calories:</span> <span className="font-semibold">{item.calories}</span>
                          </div>
                        )}
                        {item.protein && (
                          <div className="bg-white p-2 rounded border border-gray-200">
                            <span className="text-gray-600">Protein:</span> <span className="font-semibold">{item.protein}g</span>
                          </div>
                        )}
                        {item.carbs && (
                          <div className="bg-white p-2 rounded border border-gray-200">
                            <span className="text-gray-600">Carbs:</span> <span className="font-semibold">{item.carbs}g</span>
                          </div>
                        )}
                        {item.fat && (
                          <div className="bg-white p-2 rounded border border-gray-200">
                            <span className="text-gray-600">Fat:</span> <span className="font-semibold">{item.fat}g</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Status */}
                    <div>
                      {isExpired(item.expiryDate) && (
                        <p className="text-red-600 font-semibold text-sm mb-2">🚫 EXPIRED</p>
                      )}
                      {isExpiringSoon(item.expiryDate) && !isExpired(item.expiryDate) && (
                        <p className="text-amber-600 font-semibold text-sm mb-2">⚠️ EXPIRING SOON</p>
                      )}
                      <p className="text-gray-600 text-xs">Added: {formatDateForDisplay(item.addedDate)}</p>
                      <p className="text-gray-600 text-xs">Rating: <span className={`font-semibold ${item.healthRating === 'green' ? 'text-green-600' : item.healthRating === 'amber' ? 'text-amber-600' : 'text-red-600'}`}>{item.healthRating.toUpperCase()}</span></p>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemove(item.id!)}
                      className="w-full bg-red-50 hover:bg-red-100 text-red-700 py-2 px-3 rounded font-medium text-sm"
                    >
                      🗑️ Remove from Pantry
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
