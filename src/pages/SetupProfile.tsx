import React, { useState } from 'react';
import { db, type UserProfile } from '../lib/database';

interface SetupProfileProps {
  onProfileCreated: (profile: UserProfile) => void;
  existingProfile?: UserProfile;
}

export default function SetupProfile({ onProfileCreated, existingProfile }: SetupProfileProps) {
  const [formData, setFormData] = useState<Partial<UserProfile>>(
    existingProfile || {
      age: 30,
      weight: 75,
      height: 175,
      gender: 'male',
      activityLevel: 'moderate',
      medicalConditions: [],
      medications: [],
    }
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newCondition, setNewCondition] = useState('');
  const [newMedication, setNewMedication] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'age' || name === 'weight' || name === 'height' ? parseFloat(value) : value,
    });
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setFormData({
        ...formData,
        medicalConditions: [...(formData.medicalConditions || []), newCondition],
      });
      setNewCondition('');
    }
  };

  const addMedication = () => {
    if (newMedication.trim()) {
      setFormData({
        ...formData,
        medications: [...(formData.medications || []), newMedication],
      });
      setNewMedication('');
    }
  };

  const removeCondition = (index: number) => {
    setFormData({
      ...formData,
      medicalConditions: formData.medicalConditions?.filter((_, idx: number) => idx !== index),
    });
  };

  const removeMedication = (index: number) => {
    setFormData({
      ...formData,
      medications: formData.medications?.filter((_, idx: number) => idx !== index),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const profile: UserProfile = {
        id: 1,
        age: formData.age || 30,
        weight: formData.weight || 75,
        height: formData.height || 175,
        gender: (formData.gender as any) || 'male',
        activityLevel: (formData.activityLevel as any) || 'moderate',
        medicalConditions: formData.medicalConditions || [],
        medications: formData.medications || [],
        createdAt: existingProfile?.createdAt || Date.now(),
        updatedAt: Date.now(),
      };

      await db.saveUserProfile(profile);
      onProfileCreated(profile);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to save profile. Please try again.';
      setError(errorMessage);
      console.error('Profile creation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <div className="card bg-white shadow-xl">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {existingProfile ? '👤 Update Profile' : '👤 Create Profile'}
          </h1>
          <p className="text-gray-600 mb-6">Help us understand your health better</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg">
                <p className="font-semibold">Error</p>
                <p>{error}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Weight (kg)</label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleInputChange}
                  step="0.1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Height (cm)</label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Activity Level</label>
              <select
                name="activityLevel"
                value={formData.activityLevel}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="sedentary">Sedentary (little or no exercise)</option>
                <option value="light">Light (1-3 days/week)</option>
                <option value="moderate">Moderate (3-5 days/week)</option>
                <option value="very">Very Active (6-7 days/week)</option>
                <option value="extreme">Extremely Active (physical job)</option>
              </select>
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Conditions (Optional)</h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newCondition}
                  onChange={(e) => setNewCondition(e.target.value)}
                  placeholder="e.g., Diabetes, Hypertension"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  type="button"
                  onClick={addCondition}
                  className="btn-primary"
                >
                  Add
                </button>
              </div>
              {formData.medicalConditions && formData.medicalConditions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.medicalConditions.map((condition: string, index: number) => (
                    <div key={index} className="bg-red-100 text-red-800 px-3 py-1 rounded-full flex items-center gap-2">
                      {condition}
                      <button
                        type="button"
                        onClick={() => removeCondition(index)}
                        className="text-red-600 hover:text-red-800 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Medications (Optional)</h3>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={newMedication}
                  onChange={(e) => setNewMedication(e.target.value)}
                  placeholder="e.g., Metformin, Aspirin"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <button
                  type="button"
                  onClick={addMedication}
                  className="btn-primary"
                >
                  Add
                </button>
              </div>
              {formData.medications && formData.medications.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.medications.map((medication: string, index: number) => (
                    <div key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full flex items-center gap-2">
                      {medication}
                      <button
                        type="button"
                        onClick={() => removeMedication(index)}
                        className="text-blue-600 hover:text-blue-800 font-bold"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary text-lg py-3 mt-8 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
                  Saving...
                </span>
              ) : (
                existingProfile ? 'Update Profile' : 'Create Profile'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
