import React, { useEffect } from 'react';
import { useUserManagement } from '../hooks/useUserManagement';
import { UserSearch } from '../components/users/UserSearch';
import { UsersTableWithModal } from '../components/users/Userstablewithmodal';

/**
 * Page de gestion complète des utilisateurs
 * Intégration avec l'API Payload existante
 * Design cohérent avec l'application (lime, peach, cream, dark)
 */
export const UserManagementPage: React.FC = () => {
  const {
    users,
    loading,
    error,
    total,
    page,
    limit,
    totalPages,
    setPage,
    setLimit,
    refreshUsers,
    updateUser,
    deleteUser,
    unlockUser,
    lockUser,
    search,
    stats,
    statsLoading,
  } = useUserManagement({
    initialLimit: 20,
    initialPage: 1,
  });

  console.log('🔍 lockUser disponible ?', typeof lockUser);

  // Charger les statistiques au montage
  useEffect(() => {
    refreshUsers();
  }, []);

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl md:text-4xl font-bold text-[#1e1e1e]">Gestion des utilisateurs</h1>
        <p className="text-gray-600 mt-2">
          Total: <span className="font-semibold text-[#1e1e1e]">{total}</span> utilisateur{total > 1 ? 's' : ''}
        </p>
      </div>

      {/* Statistiques rapides */}
      {stats && !statsLoading && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-white border-l-4 border-green-500 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Actifs</p>
            <p className="text-2xl font-bold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-white border-l-4 border-[#e1fdce] rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Total</p>
            <p className="text-2xl font-bold text-[#1e1e1e]">{stats.total}</p>
          </div>
          <div className="bg-white border-l-4 border-blue-500 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Récents (30j)</p>
            <p className="text-2xl font-bold text-blue-600">{stats.recent}</p>
          </div>
          <div className="bg-white border-l-4 border-red-500 rounded-lg p-4">
            <p className="text-xs text-gray-600 mb-1">Verrouillés</p>
            <p className="text-2xl font-bold text-red-600">{stats.locked}</p>
          </div>
        </div>
      )}

      {/* Message d'erreur */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4">
          <p className="text-red-700 font-medium">Erreur</p>
          <p className="text-red-600 text-sm mt-1">{error}</p>
        </div>
      )}

      {/* Recherche */}
      <div>
        <UserSearch onSearch={search} loading={loading} />
      </div>

      {/* Tableau */}
      <div>
        <UsersTableWithModal
          users={users}
          loading={loading}
          onDeleteUser={deleteUser}
          onUnlockUser={unlockUser}
          onLockUser={lockUser}
          onRefresh={refreshUsers}
        />
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-4 border-t-2 border-[#f8f5f3]">
          <div className="text-sm text-gray-600">
            Page <span className="font-semibold text-[#1e1e1e]">{page}</span> sur{' '}
            <span className="font-semibold text-[#1e1e1e]">{totalPages}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page === 1 || loading}
              className="px-4 py-2 border-2 border-[#e1fdce] text-[#1e1e1e] font-medium rounded-lg hover:bg-[#f8f5f3] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              ← Précédent
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page === totalPages || loading}
              className="px-4 py-2 bg-[#e1fdce] text-[#1e1e1e] font-medium rounded-lg hover:bg-[#d4f5b8] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Suivant →
            </button>
          </div>

          <select
            value={limit}
            onChange={(e) => setLimit(parseInt(e.target.value))}
            className="px-3 py-2 border-2 border-[#e1fdce] bg-white text-[#1e1e1e] font-medium rounded-lg cursor-pointer hover:border-[#d4f5b8] transition-colors"
          >
            <option value={10}>10 par page</option>
            <option value={20}>20 par page</option>
            <option value={50}>50 par page</option>
            <option value={100}>100 par page</option>
          </select>
        </div>
      )}

      {/* Info supplémentaire */}
      <div className="bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4 text-sm">
        <p className="text-blue-900 font-medium">💡 Conseil</p>
        <p className="text-blue-800 mt-1">
          Cliquez sur 🔒 pour bloquer un compte actif. Cliquez sur 🔓 pour débloquer un compte bloqué. 
          Cliquez sur 🗑️ pour supprimer un utilisateur.
        </p>
      </div>
    </div>
  );
};