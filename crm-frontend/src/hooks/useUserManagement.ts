import { useState, useCallback, useEffect } from 'react';
import type { User } from '../types';
import { userManagementService } from '../services/userManagementService';

interface UseUserManagementOptions {
  initialPage?: number;
  initialLimit?: number;
  autoFetch?: boolean;
}

interface UseUserManagementReturn {
  users: User[];
  loading: boolean;
  error: string | null;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  setPage: (page: number) => void;
  setLimit: (limit: number) => void;
  refreshUsers: () => Promise<void>;
  updateUser: (userId: number, updates: Partial<User>) => Promise<void>;
  deleteUser: (userId: number) => Promise<void>;
  unlockUser: (userId: number) => Promise<void>;
  lockUser: (userId: number, durationDays?: number) => Promise<void>;
  search: (searchTerm: string) => Promise<void>;
  stats: {
    total: number;
    active: number;
    recent: number;
    locked: number;
  } | null;
  statsLoading: boolean;
}

/**
 * Hook personnalisé pour gérer les utilisateurs
 * Fonctionne avec l'API Payload existante
 */
export const useUserManagement = (
  options: UseUserManagementOptions = {}
): UseUserManagementReturn => {
  const {
    initialPage = 1,
    initialLimit = 20,
    autoFetch = true,
  } = options;

  // État principaux
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [searchTerm, setSearchTerm] = useState('');

  // État des statistiques
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  /**
   * Récupérer les utilisateurs
   */
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await userManagementService.getUsers({
        page,
        limit,
        search: searchTerm,
      });

      setUsers(response.docs);
      setTotal(response.totalDocs);
      setTotalPages(response.totalPages);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur lors du chargement';
      setError(message);
      console.error('Erreur fetchUsers:', err);
    } finally {
      setLoading(false);
    }
  }, [page, limit, searchTerm]);

  /**
   * Charger les utilisateurs au montage et quand les filtres changent
   */
  useEffect(() => {
    if (autoFetch) {
      fetchUsers();
    }
  }, [fetchUsers, autoFetch]);

  /**
   * Charger les statistiques
   */
  const fetchStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const statsData = await userManagementService.getUserStatistics();
      console.log('📊 Stats après blocage:', statsData);
      setStats(statsData);
    } catch (err) {
      console.error('Erreur lors du chargement des stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  /**
   * Rafraîchir les données
   */
  const refreshUsers = useCallback(async () => {
    await fetchUsers();
    await fetchStats();
  }, [fetchUsers]);

  /**
   * Mettre à jour un utilisateur
   */
  const updateUser = useCallback(
    async (userId: number, updates: Partial<User>) => {
      try {
        setLoading(true);
        const updatedUser = await userManagementService.updateUser(userId, updates);
        setUsers(users.map(u => u.id === userId ? updatedUser : u));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur lors de la mise à jour';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Supprimer un utilisateur
   */
  const deleteUser = useCallback(
    async (userId: number) => {
      try {
        setLoading(true);
        await userManagementService.deleteUser(userId);
        setUsers(users.filter(u => u.id !== userId));
        setTotal(prev => prev - 1);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur lors de la suppression';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Déverrouiller un utilisateur
   */
  const unlockUser = useCallback(
    async (userId: number) => {
      try {
        setLoading(true);
        const unlockedUser = await userManagementService.unlockUser(userId);
        setUsers(users.map(u => u.id === userId ? unlockedUser : u));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur lors du déverrouillage';
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Bloquer un utilisateur manuellement
   */
  const lockUser = useCallback(
    async (userId: number, durationDays: number = 30) => {
      console.log('🔒 [lockUser] Début - userId:', userId, 'duration:', durationDays);
      try {
        setLoading(true);
        console.log('🔒 [lockUser] Appel service...');
        const lockedUser = await userManagementService.lockUser(userId, durationDays);
        console.log('🔒 [lockUser] Réponse service:', lockedUser);
        setUsers(users.map(u => u.id === userId ? lockedUser : u));
        console.log('🔒 [lockUser] State mis à jour');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Erreur lors du blocage';
        console.error('🔒 [lockUser] ERREUR:', message, err);
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [users]
  );

  /**
   * Effectuer une recherche
   */
  const search = useCallback(async (term: string) => {
    setSearchTerm(term);
    setPage(1);
  }, []);

  return {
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
  };
};