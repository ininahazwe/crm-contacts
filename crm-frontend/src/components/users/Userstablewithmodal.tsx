import React, { useState } from 'react';
import { formatDateTime, getRelativeTime } from '../../utils/formatters';
import type { User } from '../../types';
import { LockUserModal } from './Lockusermodal';

interface UsersTableProps {
  users: User[];
  loading?: boolean;
  onUpdateUser?: (userId: number, updates: Partial<User>) => Promise<void>;
  onDeleteUser?: (userId: number) => Promise<void>;
  onUnlockUser?: (userId: number) => Promise<void>;
  onLockUser?: (userId: number, durationDays?: number) => Promise<void>;
  onRefresh?: () => Promise<void>;
}

/**
 * Tableau de gestion des utilisateurs avec modal de blocage
 * Version améliorée avec une meilleure UX
 */
export const UsersTableWithModal: React.FC<UsersTableProps> = ({
  users,
  loading = false,
  onUpdateUser,
  onDeleteUser,
  onUnlockUser,
  onLockUser,
  onRefresh,
}) => {
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [lockModalOpen, setLockModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const handleDelete = async (userId: number, email: string) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer ${email} ?`)) {
      try {
        setActionLoading(userId);
        await onDeleteUser?.(userId);
        await onRefresh?.();
      } finally {
        setActionLoading(null);
      }
    }
  };

  const handleUnlock = async (userId: number) => {
    try {
      setActionLoading(userId);
      await onUnlockUser?.(userId);
      await onRefresh?.();
    } finally {
      setActionLoading(null);
    }
  };

  const handleOpenLockModal = (user: User) => {
    setSelectedUser(user);
    setLockModalOpen(true);
  };

  const handleConfirmLock = async (durationDays: number, reason: string) => {
    if (!selectedUser) return;
    
    console.log('🔍 [handleConfirmLock] Début du blocage');
    console.log('🔍 UserId:', selectedUser.id);
    console.log('🔍 Durée:', durationDays, 'jours');
    console.log('🔍 onLockUser type:', typeof onLockUser);
    
    try {
      setActionLoading(selectedUser.id);
      
      console.log('🔍 Appel de onLockUser...');
      await onLockUser?.(selectedUser.id, durationDays);
      console.log('✅ onLockUser réussi !');
      
      console.log('🔍 Appel de onRefresh...');
      await onRefresh?.();
      console.log('✅ onRefresh réussi !');
      
      if (reason) {
        console.log(`🔍 Blocage de ${selectedUser.email}: ${reason}`);
      }
      
      // ✅ FIX: Fermer le modal après succès
      setLockModalOpen(false);
      setSelectedUser(null);
    } catch (err) {
      console.error('❌ Erreur dans handleConfirmLock:', err);
      alert('Erreur lors du blocage: ' + (err instanceof Error ? err.message : 'Erreur inconnue'));
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-[#f8f5f3] h-16 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="bg-[#f8f5f3] border-2 border-[#e1fdce] rounded-lg p-8 text-center">
        <p className="text-[#1e1e1e] font-medium">Aucun utilisateur trouvé</p>
        <p className="text-gray-600 text-sm mt-2">Essayez d'affiner votre recherche</p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-2">
        {users.map((user) => {
          const isLocked = user.lockUntil && new Date(user.lockUntil) > new Date();
          
          return (
            <div
              key={user.id}
              className="bg-white border-l-4 border-[#e1fdce] rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {/* Infos utilisateur */}
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#e1fdce] to-[#ffd9cb] flex items-center justify-center text-[#1e1e1e] font-bold">
                    {user.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium text-[#1e1e1e]">{user.email}</p>
                    <p className="text-xs text-gray-500">ID: {user.id}</p>
                  </div>
                </div>

                {/* Dates */}
                <div className="flex flex-col justify-center">
                  <p className="text-xs text-gray-500">Ajouté</p>
                  <p className="text-sm font-medium text-[#1e1e1e]">
                    {formatDateTime(user.createdAt)}
                  </p>
                </div>

                {/* Mise à jour */}
                <div className="flex flex-col justify-center">
                  <p className="text-xs text-gray-500">Mis à jour</p>
                  <p className="text-sm text-[#1e1e1e]">
                    {getRelativeTime(user.updatedAt)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2">
                  {/* Badge de statut */}
                  {isLocked ? (
                    <span className="px-3 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full">
                      🔒 Verrouillé
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                      ✓ Actif
                    </span>
                  )}

                  {/* Bouton déverrouiller / verrouiller */}
                  {isLocked ? (
                    <button
                      onClick={() => handleUnlock(user.id)}
                      disabled={actionLoading === user.id}
                      className="px-3 py-1 text-xs bg-[#e1fdce] hover:bg-[#d4f5b8] text-[#1e1e1e] font-medium rounded transition-colors disabled:opacity-50"
                      title="Déverrouiller cet utilisateur"
                    >
                      🔓
                    </button>
                  ) : (
                    <button
                      onClick={() => handleOpenLockModal(user)}
                      disabled={actionLoading === user.id}
                      className="px-3 py-1 text-xs bg-orange-100 hover:bg-orange-200 text-orange-700 font-medium rounded transition-colors disabled:opacity-50"
                      title="Bloquer cet utilisateur"
                    >
                      🔐
                    </button>
                  )}

                  {/* Bouton supprimer */}
                  <button
                    onClick={() => handleDelete(user.id, user.email)}
                    disabled={actionLoading === user.id}
                    className="px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 font-medium rounded transition-colors disabled:opacity-50"
                    title="Supprimer cet utilisateur"
                  >
                    🗑️
                  </button>
                </div>
              </div>

              {/* Info de tentatives échouées ou date de blocage */}
              {user.loginAttempts && user.loginAttempts > 0 && user.loginAttempts < 99 && (
                <div className="mt-2 pt-2 border-t border-[#f8f5f3]">
                  <p className="text-xs text-orange-600">
                    ⚠️ {user.loginAttempts} tentative(s) échouée(s)
                  </p>
                </div>
              )}
              
              {isLocked && user.lockUntil && (
                <div className="mt-2 pt-2 border-t border-[#f8f5f3]">
                  <p className="text-xs text-red-600">
                    🔒 Bloqué jusqu'au {new Date(user.lockUntil).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                    {user.loginAttempts === 99 && (
                      <span className="ml-2 text-xs bg-red-200 text-red-800 px-2 py-0.5 rounded">
                        Blocage manuel
                      </span>
                    )}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Modal de blocage */}
      {selectedUser && (
        <LockUserModal
          isOpen={lockModalOpen}
          onClose={() => {
            setLockModalOpen(false);
            setSelectedUser(null);
          }}
          userEmail={selectedUser.email}
          onConfirm={handleConfirmLock}
        />
      )}²
    </>
  );
};