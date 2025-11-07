import { useState, useCallback, useEffect } from 'react';
import type { User } from '../types';
import { userManagementService } from '../services/userManagementService';

export const UserManagementPage = (options: { initialPage?: number; initialLimit?: number } = {}) => {
  const { initialPage = 1, initialLimit = 20 } = options;

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(initialPage);
  const [limit, setLimit] = useState(initialLimit);
  const [stats, setStats] = useState<any>(null);
  const [statsLoading, setStatsLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await userManagementService.getUsers({ page, limit });
      setUsers(response.docs);
      setTotal(response.totalDocs);
      setTotalPages(response.totalPages);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur chargement';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [page, limit]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const refreshUsers = useCallback(async () => {
    await fetchUsers();
    try {
      setStatsLoading(true);
      const statsData = await userManagementService.getUserStatistics();
      setStats(statsData);
    } catch (err) {
      console.error('Erreur stats:', err);
    } finally {
      setStatsLoading(false);
    }
  }, [fetchUsers]);

  const updateUser = useCallback(async (userId: number, updates: Partial<User>) => {
    try {
      await userManagementService.updateUser(userId, updates);
      await refreshUsers();
    } catch (err) {
      throw err;
    }
  }, [refreshUsers]);

  const deleteUser = useCallback(async (userId: number) => {
    try {
      await userManagementService.deleteUser(userId);
      await refreshUsers();
    } catch (err) {
      throw err;
    }
  }, [refreshUsers]);

  const unlockUser = useCallback(async (userId: number) => {
    try {
      await userManagementService.unlockUser(userId);
      await refreshUsers();
    } catch (err) {
      throw err;
    }
  }, [refreshUsers]);

  const lockUser = useCallback(async (userId: number) => {
    try {
      await userManagementService.updateUser(userId, {
        lockUntil: new Date(Date.now() + 30 * 60 * 1000) as any,
      });
      await refreshUsers();
    } catch (err) {
      throw err;
    }
  }, [refreshUsers]);

  const search = useCallback(async (term: string) => {
    setPage(1);
    // Implémenter recherche si besoin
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