import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

export interface HealthMetricsData {
  id?: number;
  date: string;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  pulse?: number;
  weight?: number;
  photoUrl?: string;
  notes?: string;
}

export interface FoodItem {
  id?: number;
  barcode: string;
  name: string;
  calories: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  imageUrl?: string;
  healthRating: 'green' | 'amber' | 'red';
  timestamp: number;
}

export interface PantryItem extends FoodItem {
  quantity: number;
  expiryDate?: string;
  addedDate: string;
}

export interface ExerciseLog {
  id?: number;
  date: string;
  type: string;
  duration: number;
  intensity: 'light' | 'moderate' | 'vigorous';
  calories?: number;
  notes?: string;
}

export interface UserProfile {
  id?: number;
  age: number;
  weight: number;
  height: number;
  gender: 'male' | 'female' | 'other';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'very' | 'extreme';
  medicalConditions?: string[];
  medications?: string[];
  createdAt: number;
  updatedAt: number;
}

export interface DietAppDB extends DBSchema {
  userProfile: {
    key: number;
    value: UserProfile;
  };
  healthMetrics: {
    key: number;
    value: HealthMetricsData;
    indexes: { 'by-date': string };
  };
  foodItems: {
    key: number;
    value: FoodItem;
    indexes: { 'by-barcode': string };
  };
  pantry: {
    key: number;
    value: PantryItem;
    indexes: { 'by-date': string };
  };
  exerciseLogs: {
    key: number;
    value: ExerciseLog;
    indexes: { 'by-date': string };
  };
}

class Database {
  private db: IDBPDatabase<DietAppDB> | null = null;

  async init(): Promise<void> {
    console.log('Initializing database...');
    this.db = await openDB<DietAppDB>('diet-app-db', 1, {
      upgrade(db) {
        console.log('Database upgrade starting...');
        // User Profile
        if (!db.objectStoreNames.contains('userProfile')) {
          db.createObjectStore('userProfile', { keyPath: 'id' });
          console.log('Created userProfile store');
        }

        // Health Metrics
        if (!db.objectStoreNames.contains('healthMetrics')) {
          const healthStore = db.createObjectStore('healthMetrics', {
            keyPath: 'id',
            autoIncrement: true,
          });
          healthStore.createIndex('by-date', 'date');
          console.log('Created healthMetrics store');
        }

        // Food Items Cache
        if (!db.objectStoreNames.contains('foodItems')) {
          const foodStore = db.createObjectStore('foodItems', {
            keyPath: 'id',
            autoIncrement: true,
          });
          foodStore.createIndex('by-barcode', 'barcode', { unique: false });
          console.log('Created foodItems store');
        }

        // Pantry
        if (!db.objectStoreNames.contains('pantry')) {
          const pantryStore = db.createObjectStore('pantry', {
            keyPath: 'id',
            autoIncrement: true,
          });
          pantryStore.createIndex('by-date', 'addedDate');
          console.log('Created pantry store');
        }

        // Exercise Logs
        if (!db.objectStoreNames.contains('exerciseLogs')) {
          const exerciseStore = db.createObjectStore('exerciseLogs', {
            keyPath: 'id',
            autoIncrement: true,
          });
          exerciseStore.createIndex('by-date', 'date');
          console.log('Created exerciseLogs store');
        }
        
        console.log('Database upgrade complete');
      },
    });
    console.log('Database initialized successfully');
  }

  // User Profile
  async getUserProfile(): Promise<UserProfile | undefined> {
    return this.db?.get('userProfile', 1);
  }

  async saveUserProfile(profile: UserProfile): Promise<number> {
    if (!this.db) {
      throw new Error('Database not initialized. Call db.init() first.');
    }
    const result = await this.db.put('userProfile', { ...profile, updatedAt: Date.now() });
    return result;
  }

  // Health Metrics
  async addHealthMetric(data: HealthMetricsData): Promise<number> {
    return this.db?.add('healthMetrics', data) as Promise<number>;
  }

  async getHealthMetrics(limit = 30): Promise<HealthMetricsData[]> {
    return (await this.db?.getAll('healthMetrics'))?.reverse().slice(0, limit) || [];
  }

  async getHealthMetricsByDate(date: string): Promise<HealthMetricsData[]> {
    const index = this.db?.transaction('healthMetrics').store.index('by-date');
    return (await index?.getAll(date)) || [];
  }

  async deleteHealthMetric(id: number): Promise<void> {
    return this.db?.delete('healthMetrics', id);
  }

  async updateHealthMetric(id: number, updates: Partial<HealthMetricsData>): Promise<void> {
    const item = await this.db?.get('healthMetrics', id);
    if (item) {
      await this.db?.put('healthMetrics', { ...item, ...updates });
    }
  }

  // Food Items Cache
  async addFoodItem(item: FoodItem): Promise<number> {
    return this.db?.add('foodItems', item) as Promise<number>;
  }

  async getFoodItemByBarcode(barcode: string): Promise<FoodItem | undefined> {
    const index = this.db?.transaction('foodItems').store.index('by-barcode');
    const results = await index?.getAll(barcode);
    return results?.[0];
  }

  // Pantry
  async addToPantry(item: PantryItem): Promise<number> {
    return this.db?.add('pantry', item) as Promise<number>;
  }

  async getPantryItems(): Promise<PantryItem[]> {
    return (await this.db?.getAll('pantry')) || [];
  }

  async removePantryItem(id: number): Promise<void> {
    return this.db?.delete('pantry', id);
  }

  async updatePantryItem(id: number, updates: Partial<PantryItem>): Promise<void> {
    const item = await this.db?.get('pantry', id);
    if (item) {
      await this.db?.put('pantry', { ...item, ...updates });
    }
  }

  // Exercise Logs
  async addExerciseLog(log: ExerciseLog): Promise<number> {
    return this.db?.add('exerciseLogs', log) as Promise<number>;
  }

  async getExerciseLogs(limit = 30): Promise<ExerciseLog[]> {
    return (await this.db?.getAll('exerciseLogs'))?.reverse().slice(0, limit) || [];
  }

  async getExerciseLogsByDate(date: string): Promise<ExerciseLog[]> {
    const index = this.db?.transaction('exerciseLogs').store.index('by-date');
    return (await index?.getAll(date)) || [];
  }

  async clearAllData(): Promise<void> {
    const tx = this.db?.transaction(['userProfile', 'healthMetrics', 'foodItems', 'pantry', 'exerciseLogs'], 'readwrite');
    await tx?.objectStore('userProfile').clear();
    await tx?.objectStore('healthMetrics').clear();
    await tx?.objectStore('foodItems').clear();
    await tx?.objectStore('pantry').clear();
    await tx?.objectStore('exerciseLogs').clear();
  }
}

export const db = new Database();
