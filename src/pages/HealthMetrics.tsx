import React, { useState, useEffect } from 'react';
import { db, type HealthMetricsData, type UserProfile } from '../lib/database';
import { getCurrentDateString, formatDateForDisplay, imageToBase64 } from '../utils/helpers';
import { getIdealBloodPressure, getBloodPressureCategory, getIdealWeightRange, getNormalPulseRange } from '../utils/healthCalculations';

interface HealthMetricsProps {
  userProfile: UserProfile;
}

export default function HealthMetrics({ userProfile }: HealthMetricsProps) {
  const [metrics, setMetrics] = useState<Partial<HealthMetricsData>>({
    date: getCurrentDateString(),
  });
  const [savedMetrics, setSavedMetrics] = useState<HealthMetricsData[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const historyRef = React.useRef<HTMLDivElement>(null);

  const loadMetrics = async () => {
    const data = await db.getHealthMetrics(10);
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
      date: metrics.date || getCurrentDateString(),
      bloodPressureSystolic: metrics.bloodPressureSystolic,
      bloodPressureDiastolic: metrics.bloodPressureDiastolic,
      pulse: metrics.pulse,
      weight: metrics.weight,
      photoUrl: metrics.photoUrl,
      notes: metrics.notes,
    };

    await db.addHealthMetric(data);
    await loadMetrics();
    setMetrics({ date: getCurrentDateString() });
    setPhotoPreview(null);
    
    // Show success message
    setSuccessMessage('✓ Metrics saved successfully!');
    setTimeout(() => setSuccessMessage(null), 3000);
    
    // Scroll to history after a short delay to let the data load
    setTimeout(() => {
      historyRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 500);
  };

  const idealBP = getIdealBloodPressure();
  const weightRange = getIdealWeightRange(userProfile.height);
  const pulseRange = getNormalPulseRange(userProfile.age);

  return (
    <div className="p-4 space-y-6 mt-4">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">❤️ Health Metrics</h2>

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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Pressure (Systolic) mmHg
              </label>
              <input
                type="number"
                name="bloodPressureSystolic"
                value={metrics.bloodPressureSystolic || ''}
                onChange={handleInputChange}
                placeholder="e.g., 120"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">Ideal: {idealBP.systolic.min}-{idealBP.systolic.max}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Pressure (Diastolic) mmHg
              </label>
              <input
                type="number"
                name="bloodPressureDiastolic"
                value={metrics.bloodPressureDiastolic || ''}
                onChange={handleInputChange}
                placeholder="e.g., 80"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
              <p className="text-xs text-gray-500 mt-1">Ideal: {idealBP.diastolic.min}-{idealBP.diastolic.max}</p>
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
            <p className="text-xs text-gray-500 mt-1">Resting range: {pulseRange.resting.min}-{pulseRange.resting.max}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
            <input
              type="number"
              name="weight"
              value={metrics.weight || ''}
              onChange={handleInputChange}
              placeholder="e.g., 75"
              step="0.1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
            <p className="text-xs text-gray-500 mt-1">Ideal range: {weightRange.min}-{weightRange.max} kg</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="w-full"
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

          <button type="submit" className="w-full btn-primary py-3 text-lg">
            Save Metrics
          </button>
        </form>
      </div>

      <div className="card" ref={historyRef}>
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 History</h3>
        <div className="space-y-3">
          {savedMetrics.length === 0 ? (
            <p className="text-gray-500">No metrics recorded yet</p>
          ) : (
            savedMetrics.map((metric) => (
              <div key={metric.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <p className="font-semibold text-gray-900">{formatDateForDisplay(metric.date)}</p>
                <div className="mt-3 space-y-2">
                  {metric.bloodPressureSystolic !== undefined && metric.bloodPressureSystolic !== null && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Blood Pressure:</span>
                      <span className={`font-semibold text-lg ${
                        getBloodPressureCategory(metric.bloodPressureSystolic, metric.bloodPressureDiastolic || 0).color === 'green' ? 'text-green-600' :
                        getBloodPressureCategory(metric.bloodPressureSystolic, metric.bloodPressureDiastolic || 0).color === 'amber' ? 'text-amber-600' :
                        'text-red-600'
                      }`}>
                        {metric.bloodPressureSystolic}/{metric.bloodPressureDiastolic || 0} mmHg
                      </span>
                    </div>
                  )}
                  {metric.pulse !== undefined && metric.pulse !== null && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Pulse:</span>
                      <span className="font-semibold">{metric.pulse} bpm</span>
                    </div>
                  )}
                  {metric.weight !== undefined && metric.weight !== null && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Weight:</span>
                      <span className="font-semibold">{metric.weight} kg</span>
                    </div>
                  )}
                </div>
                {metric.notes && <p className="text-gray-600 text-sm mt-2">📝 {metric.notes}</p>}
                {metric.photoUrl && <img src={metric.photoUrl} alt="Health metric" className="mt-2 max-h-32 rounded" />}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
