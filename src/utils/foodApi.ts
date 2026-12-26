import axios from 'axios';

interface OpenFoodFactsProduct {
  code: string;
  product_name: string;
  energy_100g?: number;
  proteins_100g?: number;
  carbohydrates_100g?: number;
  fat_100g?: number;
  fiber_100g?: number;
  image_front_url?: string;
  nutrient_levels?: {
    salt?: 'low' | 'moderate' | 'high';
    fat?: 'low' | 'moderate' | 'high';
    'saturated-fat'?: 'low' | 'moderate' | 'high';
    sugars?: 'low' | 'moderate' | 'high';
  };
  nutriscore_grade?: 'a' | 'b' | 'c' | 'd' | 'e';
}

export const OFF_API_BASE = 'https://world.openfoodfacts.org/api/v0';

export async function searchFoodByBarcode(barcode: string): Promise<OpenFoodFactsProduct | null> {
  try {
    const response = await axios.get(
      `${OFF_API_BASE}/product/${barcode}.json`
    );

    if (response.data.status === 1) {
      return response.data.product;
    }
    return null;
  } catch (error) {
    console.error('Error fetching food data:', error);
    return null;
  }
}

export function calculateHealthRating(
  product: OpenFoodFactsProduct
): 'green' | 'amber' | 'red' {
  // Basic scoring based on Nutri-Score
  const nutriScore = product.nutriscore_grade;

  if (nutriScore === 'a' || nutriScore === 'b') {
    return 'green';
  } else if (nutriScore === 'c' || nutriScore === 'd') {
    return 'amber';
  } else {
    return 'red';
  }
}

export function calculateCalories(product: OpenFoodFactsProduct): number {
  // OpenFoodFacts stores energy in kJ, convert to kcal
  if (product.energy_100g) {
    return Math.round(product.energy_100g / 4.184);
  }
  return 0;
}

export function formatProductData(product: OpenFoodFactsProduct, healthRating: 'green' | 'amber' | 'red') {
  return {
    barcode: product.code,
    name: product.product_name || 'Unknown Product',
    calories: calculateCalories(product),
    protein: product.proteins_100g,
    carbs: product.carbohydrates_100g,
    fat: product.fat_100g,
    fiber: product.fiber_100g,
    imageUrl: product.image_front_url,
    healthRating,
    timestamp: Date.now(),
  };
}
