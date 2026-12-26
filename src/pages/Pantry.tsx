import { useState, useEffect } from 'react';
import { db, type PantryItem } from '../lib/database';
import { formatDateForDisplay } from '../utils/helpers';

export default function Pantry() {
  const [pantryItems, setPantryItems] = useState<PantryItem[]>([]);
  const [loading, setLoading] = useState(true);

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

    const handleAddToPantry = async (event: Event) => {
      try {
        console.log('Pantry received addToPantry event');
        const customEvent = event as CustomEvent;
        const foodItem = customEvent.detail;
        
        console.log('Food item from event:', foodItem);

        if (!foodItem || !foodItem.barcode) {
          console.error('Invalid food item:', foodItem);
          alert('Error: Invalid food item data');
          return;
        }

        const pantryItem: PantryItem = {
          ...foodItem,
          quantity: 1,
          addedDate: new Date().toISOString().split('T')[0],
        };

        console.log('Adding to pantry:', pantryItem);
        const result = await db.addToPantry(pantryItem);
        console.log('Database result:', result);
        
        // Reload pantry items
        await loadPantry();
        console.log('Pantry reloaded');

        alert(`✓ "${foodItem.name}" added to pantry!`);
      } catch (err) {
        console.error('Error adding to pantry:', err);
        alert(`Error adding to pantry: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };

    window.addEventListener('addToPantry', handleAddToPantry);
    console.log('Pantry event listener registered');
    
    return () => {
      window.removeEventListener('addToPantry', handleAddToPantry);
      console.log('Pantry event listener removed');
    };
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
          <div className="space-y-3">
            {pantryItems.map((item) => (
              <div
                key={item.id}
                className={`border-l-4 rounded-lg p-4 ${
                  isExpired(item.expiryDate)
                    ? 'border-red-500 bg-red-50'
                    : isExpiringSoon(item.expiryDate)
                      ? 'border-amber-500 bg-amber-50'
                      : 'border-blue-500 bg-blue-50'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <p className="text-xs text-gray-600">Added: {formatDateForDisplay(item.addedDate)}</p>
                  </div>
                  <span className={`traffic-light-badge traffic-light-${item.healthRating}`}>
                    {item.healthRating.toUpperCase()}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                  <div>
                    <label className="text-gray-600">Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => handleQuantityChange(item.id!, parseInt(e.target.value))}
                      className="w-full px-2 py-1 border border-gray-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="text-gray-600">Expiry Date</label>
                    <input
                      type="date"
                      value={item.expiryDate || ''}
                      onChange={(e) => handleExpiryChange(item.id!, e.target.value)}
                      className="w-full px-2 py-1 border border-gray-300 rounded"
                    />
                  </div>
                </div>

                <div className="flex gap-2 text-xs mb-2">
                  {item.calories && (
                    <span className="bg-white px-2 py-1 rounded">{item.calories} cal/100g</span>
                  )}
                  {item.protein && (
                    <span className="bg-white px-2 py-1 rounded">Protein: {item.protein}g</span>
                  )}
                </div>

                {isExpired(item.expiryDate) && (
                  <p className="text-red-600 text-xs font-semibold mb-2">⚠️ EXPIRED</p>
                )}
                {isExpiringSoon(item.expiryDate) && !isExpired(item.expiryDate) && (
                  <p className="text-amber-600 text-xs font-semibold mb-2">⚠️ EXPIRING SOON</p>
                )}

                <button
                  onClick={() => handleRemove(item.id!)}
                  className="w-full btn-secondary py-2 text-sm"
                >
                  🗑️ Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
