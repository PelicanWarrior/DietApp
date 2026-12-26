import React, { useState, useEffect } from 'react';
import { db, type HealthMetricsData, type UserProfile } from '../lib/database';
import { getCurrentDateString, formatDateForDisplay, imageToBase64 } from '../utils/helpers';
import { getBloodPressureCategory } from '../utils/healthCalculations';

interface HealthMetricsProps {
  userProfile: UserProfile;
}

export default function HealthMetrics({ userProfile: _userProfile }: HealthMetricsProps) {
  const [metrics, setMetrics] = useState<Partial<HealthMetricsData>>({
    date: getCurrentDateString(),
  });
  const [savedMetrics, setSavedMetrics] = useState<HealthMetricsData[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const historyRef = React.useRef<HTMLDivElement>(null);
  const formRef = React.useRef<HTMLDivElement>(null);

  const loadMetrics = async () => {
    const data = await db.getHealthMetrics(10);
    console.log('Loaded metrics from DB:', data);
    setSavedMetrics(data);
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const base64 = await imageToBase64(file);
      setPhotoPreview(base64);
      setMetrics({ ...metrics, photoUrl: base64 });
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setMetrics({
      ...metrics,
      [name]: name === 'bloodPressureSystolic' || name === 'bloodPressureDiastolic' || name === 'pulse' || name === 'weight'
        ? (value ? parseFloat(value) : undefined)
        : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data: HealthMetricsData = {
      id: editingId || undefined,
      date: metrics.date || getCurrentDateString(),
      bloodPressureSystolic: metrics.bloodPressureSystolic,
      bloodPressureDiastolic: metrics.bloodPressureDiastolic,
      pulse: metrics.pulse,
      weight: metrics.weight,
      photoUrl: metrics.photoUrl,
      notes: metrics.notes,
    };

    try {
      if (editingId) {
        // Update existing
        console.log('Updating metrics:', data);
        await db.updateHealthMetric(editingId, data);
        console.log('Metrics updated');
        setSuccessMessage('✓ Metrics updated successfully!');
      } else {
        // Add new
        console.log('Saving metrics:', data);
        const saveResult = await db.addHealthMetric(data);
        console.log('Save result:', saveResult);
        setSuccessMessage('✓ Metrics saved successfully!');
      }
      
      // Reload metrics from database
      const updated = await db.getHealthMetrics(10);
      console.log('Metrics after save:', updated);
      setSavedMetrics(updated);
      setMetrics({ date: getCurrentDateString() });
      setPhotoPreview(null);
      setEditingId(null);
      
      setTimeout(() => setSuccessMessage(null), 3000);
      
      // Close the form
      setShowForm(false);
      
      // Scroll to history after a short delay to let the data load
      setTimeout(() => {
        historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 500);
    } catch (err) {
      console.error('Error saving metrics:', err);
      setSuccessMessage('❌ Error saving metrics. Please try again.');
      setTimeout(() => setSuccessMessage(null), 3000);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this entry?')) {
      try {
        console.log('Deleting metric:', id);
        await db.deleteHealthMetric(id);
        console.log('Metric deleted');
        
        // Reload metrics
        const updated = await db.getHealthMetrics(10);
        setSavedMetrics(updated);
        setSuccessMessage('✓ Entry deleted successfully!');
        setTimeout(() => setSuccessMessage(null), 3000);
      } catch (err) {
        console.error('Error deleting metric:', err);
        alert('Error deleting entry. Please try again.');
      }
    }
  };

  const handleEdit = (metric: HealthMetricsData) => {
    setMetrics({
      date: metric.date,
      bloodPressureSystolic: metric.bloodPressureSystolic,
      bloodPressureDiastolic: metric.bloodPressureDiastolic,
      pulse: metric.pulse,
      weight: metric.weight,
      photoUrl: metric.photoUrl,
      notes: metric.notes,
    });
    setPhotoPreview(metric.photoUrl || null);
    setEditingId(metric.id!);
    setShowForm(true);
    
    // Scroll to form
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  };

  return (
    <div className="p-4 space-y-6 mt-4">
      {/* History Section - Show First */}
      <div className="card" ref={historyRef}>
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Health History</h3>
        <div className="space-y-4">
          {savedMetrics.length === 0 ? (
            <p className="text-gray-500">No metrics recorded yet. Click the ➕ button to add metrics.</p>
          ) : (
            savedMetrics.map((metric) => (
              <div key={metric.id} className="border border-gray-200 rounded-lg p-4 bg-gradient-to-br from-blue-50 to-transparent">
                <p className="font-bold text-lg text-gray-900 mb-3">{formatDateForDisplay(metric.date)}</p>
                <div className="mt-3 space-y-2">
                  {metric.bloodPressureSystolic !== undefined && metric.bloodPressureSystolic !== null && (
                    <div className="flex justify-between items-center bg-white p-2 rounded">
                      <span className="text-gray-700 font-medium">🩺 Blood Pressure:</span>
                      <span className={`font-bold text-lg ${
                        getBloodPressureCategory(metric.bloodPressureSystolic, metric.bloodPressureDiastolic || 0).color === 'green' ? 'text-green-600' :
                        getBloodPressureCategory(metric.bloodPressureSystolic, metric.bloodPressureDiastolic || 0).color === 'amber' ? 'text-amber-600' :
                        'text-red-600'
                      }`}>
                        {metric.bloodPressureSystolic}/{metric.bloodPressureDiastolic || 0} mmHg
                      </span>
                    </div>
                  )}
                  {metric.pulse !== undefined && metric.pulse !== null && (
                    <div className="flex justify-between items-center bg-white p-2 rounded">
                      <span className="text-gray-700 font-medium">❤️ Pulse:</span>
                      <span className="font-bold text-lg text-blue-600">{metric.pulse} bpm</span>
                    </div>
                  )}
                  {metric.weight !== undefined && metric.weight !== null && (
                    <div className="flex justify-between items-center bg-white p-2 rounded">
                      <span className="text-gray-700 font-medium">⚖️ Weight:</span>
                      <span className="font-bold text-lg text-purple-600">{metric.weight} kg</span>
                    </div>
                  )}
                  {metric.notes && (
                    <div className="bg-yellow-50 p-2 rounded border border-yellow-200">
                      <p className="text-gray-700"><span className="font-medium">📝 Notes:</span> {metric.notes}</p>
                    </div>
                  )}
                  {metric.photoUrl && (
                    <div className="bg-white p-2 rounded">
                      <p className="text-gray-700 font-medium mb-2">📸 Photo:</p>
                      <img src={metric.photoUrl} alt="Health metric" className="max-h-40 rounded border border-gray-200" />
                    </div>
                  )}
                </div>
                
                {/* Edit and Delete Buttons */}
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleEdit(metric)}
                    className="flex-1 bg-blue-50 hover:bg-blue-100 text-blue-700 py-2 px-3 rounded font-medium flex items-center justify-center gap-2"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(metric.id!)}
                    className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 py-2 px-3 rounded font-medium flex items-center justify-center gap-2"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Metrics Button - Floating */}
      <button
        onClick={() => setShowForm(!showForm)}
        className="fixed bottom-24 right-4 w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg font-bold text-xl hover:bg-blue-700 transition z-10"
        title={showForm ? 'Close form' : 'Add metrics'}
      >
        {showForm ? '✕' : '➕'}
      </button>

      {/* Collapsible Form */}
      {showForm && (
        <div className="card mb-20" ref={formRef}>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">❤️ {editingId ? 'Edit' : 'Add'} Metrics</h2>
            <button
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
                setMetrics({ date: getCurrentDateString() });
                setPhotoPreview(null);
              }}
              className="text-2xl text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {successMessage && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                name="date"
                value={metrics.date}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure (Systolic)</label>
                <input
                  type="number"
                  name="bloodPressureSystolic"
                  value={metrics.bloodPressureSystolic || ''}
                  onChange={handleInputChange}
                  placeholder="e.g., 120"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Blood Pressure (Diastolic)</label>
                <input
                  type="number"
                  name="bloodPressureDiastolic"
                  value={metrics.bloodPressureDiastolic || ''}
                  onChange={handleInputChange}
                  placeholder="e.g., 80"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Pulse (bpm)</label>
              <input
                type="number"
                name="pulse"
                value={metrics.pulse || ''}
                onChange={handleInputChange}
                placeholder="e.g., 72"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
              <input
                type="number"
                name="weight"
                value={metrics.weight || ''}
                onChange={handleInputChange}
                placeholder="e.g., 70"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">📸 Upload Photo</label>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
              {photoPreview && (
                <img src={photoPreview} alt="Preview" className="mt-2 max-h-48 rounded-lg" />
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
              <textarea
                name="notes"
                value={metrics.notes || ''}
                onChange={handleInputChange}
                placeholder="Any additional notes..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>

            <button type="submit" className="w-full btn-primary py-3 text-lg font-semibold">
              {editingId ? '💾 Update Metrics' : '✅ Save Metrics'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
