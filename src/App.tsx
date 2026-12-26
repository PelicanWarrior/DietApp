import { useEffect, useState } from 'react';
import { db, type UserProfile } from './lib/database';
import Navigation from './components/Navigation';
import SetupProfile from './pages/SetupProfile';
import HealthMetrics from './pages/HealthMetrics';
import FoodScanner from './pages/FoodScanner';
import Pantry from './pages/Pantry';
import Exercise from './pages/Exercise';
import './index.css';

type Page = 'health' | 'food' | 'pantry' | 'exercise' | 'profile';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('health');
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        await db.init();
        const profile = await db.getUserProfile();
        setUserProfile(profile || null);
      } catch (error) {
        console.error('Error initializing app:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeApp();
  }, []);

  // Global event listener for Add to Pantry
  useEffect(() => {
    const handleAddToPantry = async (event: Event) => {
      try {
        console.log('App level: Pantry received addToPantry event');
        const customEvent = event as CustomEvent;
        const foodItem = customEvent.detail;
        
        console.log('Food item from event:', foodItem);

        if (!foodItem || !foodItem.barcode) {
          console.error('Invalid food item:', foodItem);
          alert('Error: Invalid food item data');
          return;
        }

        const pantryItem = {
          ...foodItem,
          quantity: 1,
          addedDate: new Date().toISOString().split('T')[0],
        };

        console.log('Adding to pantry:', pantryItem);
        const result = await db.addToPantry(pantryItem);
        console.log('Database result:', result);

        alert(`✓ "${foodItem.name}" added to pantry!`);
      } catch (err) {
        console.error('Error adding to pantry:', err);
        alert(`Error adding to pantry: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    };

    window.addEventListener('addToPantry', handleAddToPantry);
    console.log('App level: Pantry event listener registered');
    
    return () => {
      window.removeEventListener('addToPantry', handleAddToPantry);
      console.log('App level: Pantry event listener removed');
    };
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!userProfile) {
    return <SetupProfile onProfileCreated={(profile) => setUserProfile(profile)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="max-w-4xl mx-auto">
        {currentPage === 'health' && <HealthMetrics userProfile={userProfile} />}
        {currentPage === 'food' && <FoodScanner />}
        {currentPage === 'pantry' && <Pantry />}
        {currentPage === 'exercise' && <Exercise userProfile={userProfile} />}
        {currentPage === 'profile' && (
          <SetupProfile
            onProfileCreated={(profile) => {
              setUserProfile(profile);
              setCurrentPage('health');
            }}
            existingProfile={userProfile}
          />
        )}
      </div>
      <Navigation currentPage={currentPage} onPageChange={setCurrentPage} />
    </div>
  );
}

export default App;
