export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function getBMICategory(bmi: number): {
  category: string;
  color: string;
} {
  if (bmi < 18.5) {
    return { category: 'Underweight', color: 'blue' };
  } else if (bmi < 25) {
    return { category: 'Normal weight', color: 'green' };
  } else if (bmi < 30) {
    return { category: 'Overweight', color: 'amber' };
  } else {
    return { category: 'Obese', color: 'red' };
  }
}

export function getIdealBloodPressure(): {
  systolic: { min: number; max: number };
  diastolic: { min: number; max: number };
} {
  return {
    systolic: { min: 90, max: 120 },
    diastolic: { min: 60, max: 80 },
  };
}

export function getBloodPressureCategory(systolic: number, diastolic: number): {
  category: string;
  color: string;
} {
  if (systolic < 90 && diastolic < 60) {
    return { category: 'Low', color: 'blue' };
  } else if (systolic < 120 && diastolic < 80) {
    return { category: 'Normal', color: 'green' };
  } else if (systolic < 130 && diastolic < 80) {
    return { category: 'Elevated', color: 'yellow' };
  } else if (systolic < 140 || diastolic < 90) {
    return { category: 'High Blood Pressure (Stage 1)', color: 'amber' };
  } else {
    return { category: 'High Blood Pressure (Stage 2)', color: 'red' };
  }
}

export function getIdealWeightRange(heightCm: number): {
  min: number;
  max: number;
} {
  const heightM = heightCm / 100;
  return {
    min: Math.round(18.5 * heightM * heightM),
    max: Math.round(24.9 * heightM * heightM),
  };
}

export function getNormalPulseRange(age: number): {
  resting: { min: number; max: number };
  moderate: { min: number; max: number };
  vigorous: { min: number; max: number };
} {
  const maxHeartRate = 220 - age;
  return {
    resting: { min: 60, max: 100 },
    moderate: {
      min: Math.round(maxHeartRate * 0.5),
      max: Math.round(maxHeartRate * 0.7),
    },
    vigorous: {
      min: Math.round(maxHeartRate * 0.7),
      max: Math.round(maxHeartRate * 0.85),
    },
  };
}

export function calculateDailyCalorieNeeds(
  age: number,
  weight: number,
  height: number,
  gender: 'male' | 'female' | 'other',
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very' | 'extreme'
): number {
  // Mifflin-St Jeor equation
  let bmr: number;

  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  const activityMultipliers: Record<string, number> = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    very: 1.725,
    extreme: 1.9,
  };

  return Math.round(bmr * (activityMultipliers[activityLevel] || 1.2));
}
