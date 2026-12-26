import { } from 'react';

type Page = 'health' | 'food' | 'pantry' | 'exercise' | 'profile';

interface NavigationProps {
  currentPage: Page;
  onPageChange: (page: Page) => void;
}

export default function Navigation({ currentPage, onPageChange }: NavigationProps) {
  const pages: Array<{ id: Page; label: string; icon: string }> = [
    { id: 'health', label: 'Health', icon: '❤️' },
    { id: 'food', label: 'Food', icon: '🍎' },
    { id: 'pantry', label: 'Pantry', icon: '🏪' },
    { id: 'exercise', label: 'Exercise', icon: '💪' },
    { id: 'profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg">
      <div className="max-w-4xl mx-auto flex justify-around">
        {pages.map((page) => (
          <button
            key={page.id}
            onClick={() => onPageChange(page.id)}
            className={`flex-1 py-3 px-2 text-center transition font-medium text-sm flex flex-col items-center gap-1 ${
              currentPage === page.id
                ? 'text-blue-600 border-t-4 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="text-xl">{page.icon}</span>
            <span>{page.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
