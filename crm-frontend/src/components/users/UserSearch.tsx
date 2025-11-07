import React, { useState, useEffect } from 'react';

interface UserSearchProps {
  onSearch: (term: string) => Promise<void>;
  loading?: boolean;
}

/**
 * Composant de recherche utilisateur
 * Utilise le design existant (lime, peach, cream, dark)
 */
export const UserSearch: React.FC<UserSearchProps> = ({
  onSearch,
  loading = false,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  /**
   * Effectuer la recherche avec debounce
   */
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (searchTerm || searchTerm === '') {
        setIsSearching(true);
        try {
          await onSearch(searchTerm);
        } finally {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, onSearch]);

  return (
    <div className="flex gap-3">
      <div className="flex-1 relative">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Rechercher un utilisateur (email)..."
          disabled={loading || isSearching}
          className="w-full px-4 py-2.5 bg-[#f8f5f3] border-2 border-[#e1fdce] rounded-lg text-[#1e1e1e] placeholder-gray-400 focus:outline-none focus:border-[#d4f5b8] transition-colors disabled:opacity-50"
        />
        {isSearching && (
          <div className="absolute right-3 top-2.5 animate-spin text-[#e1fdce]">
            ⟳
          </div>
        )}
      </div>
      
      {searchTerm && (
        <button
          onClick={() => setSearchTerm('')}
          className="px-4 py-2.5 bg-[#ffd9cb] hover:bg-[#ffc5ae] text-[#1e1e1e] font-medium rounded-lg transition-colors disabled:opacity-50"
          disabled={loading}
        >
          ✕ Réinitialiser
        </button>
      )}
    </div>
  );
};