import React, { useState, useEffect } from 'react';
import { db, type ExerciseLog, type UserProfile } from '../lib/database';
import { getCurrentDateString, formatDateForDisplay } from '../utils/helpers';
import { getNormalPulseRange } from '../utils/healthCalculations';

interface ExerciseProps {
  userProfile: UserProfile;
}

export default function Exercise({ userProfile }: ExerciseProps) {
  const [exerciseLogs, setExerciseLogs] = useState<ExerciseLog[]>([]);
  const [formData, setFormData] = useState<Partial<ExerciseLog>>({
    date: getCurrentDateString(),
    type: 'Running',
    duration: 30,
    intensity: 'moderate',
  });

  const loadExerciseLogs = async () => {
    const logs = await db.getExerciseLogs(20);
    setExerciseLogs(logs);
  };

  useEffect(() => {
    loadExerciseLogs();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'duration' ? parseFloat(value) : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const log: ExerciseLog = {
      date: formData.date || getCurrentDateString(),
      type: formData.type || 'Exercise',
      duration: formData.duration || 30,
      intensity: (formData.intensity as any) || 'moderate',
      calories: calculateCaloriesBurned(formData.type || '', formData.duration || 30),
      notes: formData.notes,
    };

    await db.addExerciseLog(log);
    loadExerciseLogs();

    setFormData({
      date: getCurrentDateString(),
      type: 'Running',
      duration: 30,
      intensity: 'moderate',
      notes: '',
    });
  };

  const calculateCaloriesBurned = (exerciseType: string, durationMinutes: number): number => {
    // Rough estimates for calories burned per minute based on body weight ~70kg
    const calorieRates: Record<string, number> = {
      'Walking': 3.5,
      'Running': 10,
      'Cycling': 8,
      'Swimming': 10,
      'Gym/Strength': 6,
      'Yoga': 3,
      'Tennis': 8,
      'Basketball': 9,
      'Football': 10,
      'Dance': 7,
    };

    const rate = calorieRates[exerciseType] || 5;
    return Math.round(rate * durationMinutes);
  };

  const getSuitability = (exerciseType: string, intensity: string): { suitable: boolean; reason: string } => {
    // Simple rules - can be expanded based on user profile
    if (userProfile.medicalConditions?.includes('Heart Disease') && intensity === 'vigorous') {
      return { suitable: false, reason: 'High intensity not recommended with heart condition' };
    }

    if (userProfile.medicalConditions?.includes('Arthritis') && ['Running', 'Basketball', 'Football'].includes(exerciseType)) {
      return { suitable: true, reason: 'Consider low-impact alternatives or modify intensity' };
    }

    return { suitable: true, reason: 'Suitable for your profile' };
  };

  const pulseRange = getNormalPulseRange(userProfile.age);
  const suitability = getSuitability(formData.type || '', formData.intensity || 'moderate');

  const exerciseOptions = [
    'Walking',
    'Running',
    'Cycling',
    'Swimming',
    'Gym/Strength',
    'Yoga',
    'Tennis',
    'Basketball',
    'Football',
    'Dance',
    'Hiking',
    'Other',
  ];

  return (
    <div className="p-4 space-y-6 mt-4">
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">💪 Exercise</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Exercise Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            >
              {exerciseOptions.map((exercise) => (
                <option key={exercise} value={exercise}>
                  {exercise}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Duration (minutes)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Intensity</label>
              <select
                name="intensity"
                value={formData.intensity}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="light">Light</option>
                <option value="moderate">Moderate</option>
                <option value="vigorous">Vigorous</option>
              </select>
            </div>
          </div>

          <div className="bg-blue-50 border-l-4 border-blue-500 p-3 rounded">
            <p className="text-sm text-gray-900">
              <strong>Target Heart Rate ({formData.intensity || 'moderate'} intensity):</strong>
            </p>
            <p className="text-sm text-gray-700">
              {formData.intensity === 'light' && `${pulseRange.moderate.min}-${pulseRange.moderate.max} bpm`}
              {formData.intensity === 'moderate' && `${pulseRange.moderate.min}-${pulseRange.moderate.max} bpm`}
              {formData.intensity === 'vigorous' && `${pulseRange.vigorous.min}-${pulseRange.vigorous.max} bpm`}
            </p>
            {!suitability.suitable && (
              <p className="text-sm text-red-600 font-semibold mt-1">⚠️ {suitability.reason}</p>
            )}
          </div>

          <div className="bg-green-50 border-l-4 border-green-500 p-3 rounded">
            <p className="text-sm text-gray-900">
              <strong>Estimated Calories Burned:</strong>
            </p>
            <p className="text-lg font-bold text-green-600">
              {calculateCaloriesBurned(formData.type || '', formData.duration || 30)} kcal
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes || ''}
              onChange={handleInputChange}
              placeholder="How did you feel? Any pain or discomfort?"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg"
            />
          </div>

          <button type="submit" className="w-full btn-primary py-3 text-lg">
            ✅ Save Exercise
          </button>
        </form>
      </div>

      <div className="card">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Activity History</h3>
        <div className="space-y-3">
          {exerciseLogs.length === 0 ? (
            <p className="text-gray-500">No exercises recorded yet</p>
          ) : (
            exerciseLogs.map((log) => (
              <div key={log.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-900">{log.type}</p>
                    <p className="text-xs text-gray-600">{formatDateForDisplay(log.date)}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    log.intensity === 'light' ? 'bg-green-100 text-green-800' :
                    log.intensity === 'moderate' ? 'bg-amber-100 text-amber-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {log.intensity.charAt(0).toUpperCase() + log.intensity.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <span className="text-gray-600">Duration: </span>
                    <span className="font-semibold">{log.duration} min</span>
                  </div>
                  {log.calories && (
                    <div>
                      <span className="text-gray-600">Calories: </span>
                      <span className="font-semibold">{log.calories} kcal</span>
                    </div>
                  )}
                </div>

                {log.notes && <p className="text-gray-600 text-sm mt-2">{log.notes}</p>}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Tips</h3>
        <ul className="space-y-2 text-sm text-gray-600">
          <li>• Start with low intensity and gradually increase</li>
          <li>• Aim for at least 150 minutes of moderate exercise per week</li>
          <li>• Monitor your heart rate during exercise</li>
          <li>• Stay hydrated before, during, and after exercise</li>
          <li>• Stop if you experience chest pain or extreme shortness of breath</li>
        </ul>
      </div>
    </div>
  );
}
