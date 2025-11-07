import api from './api';
import type { User } from '../types';

export interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface UserFilters {
  search?: string;
  limit?: number;
  page?: number;
  sort?: string;
  depth?: number;
}

/**
 * Service de gestion des utilisateurs
 * Utilise les endpoints Payload CMS natifs
 */
export const userManagementService = {
  /**
   * Récupérer la liste des utilisateurs avec pagination et filtrage
   */
  async getUsers(filters: UserFilters = {}): Promise<PaginatedResponse<User>> {
    try {
      const {
        search = '',
        limit = 20,
        page = 1,
        sort = '-createdAt',
        depth = 0,
      } = filters;

      const params = new URLSearchParams();
      params.append('limit', limit.toString());
      params.append('page', page.toString());
      params.append('sort', sort);
      params.append('depth', depth.toString());

      if (search) {
        params.append('where[email][contains]', search);
      }

      const response = await api.get<PaginatedResponse<User>>(
        `/users?${params.toString()}`
      );
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      throw error;
    }
  },

  /**
   * Récupérer un utilisateur spécifique
   */
  async getUser(userId: number): Promise<User> {
    try {
      const response = await api.get<User>(`/users/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'utilisateur ${userId}:`, error);
      throw error;
    }
  },

  /**
   * Mettre à jour un utilisateur
   */
  async updateUser(userId: number, userData: Partial<User>): Promise<User> {
    try {
      const response = await api.patch<User>(`/users/${userId}`, userData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de l'utilisateur ${userId}:`, error);
      throw error;
    }
  },

  /**
   * Supprimer un utilisateur
   */
  async deleteUser(userId: number): Promise<void> {
    try {
      await api.delete(`/users/${userId}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'utilisateur ${userId}:`, error);
      throw error;
    }
  },

  /**
   * Créer un nouvel utilisateur
   */
  async createUser(userData: {
    email: string;
    password: string;
    [key: string]: any;
  }): Promise<User> {
    try {
      const response = await api.post<User>('/users', userData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw error;
    }
  },

  /**
   * Réinitialiser le mot de passe d'un utilisateur
   */
  async resetUserPassword(userId: number): Promise<any> {
    try {
      const response = await api.post(`/users/${userId}/forgot-password`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la réinitialisation du mot de passe:', error);
      throw error;
    }
  },

  /**
   * Déverrouiller un utilisateur
   */
  async unlockUser(userId: number): Promise<User> {
    try {
      const response = await api.patch<User>(`/users/${userId}`, {
        loginAttempts: 0,
        lockUntil: null,
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors du déverrouillage de l\'utilisateur:', error);
      throw error;
    }
  },

  /**
   * Bloquer manuellement un utilisateur
   */
  async lockUser(userId: number, durationDays: number = 30): Promise<User> {
    try {
      const lockUntil = new Date();
      lockUntil.setDate(lockUntil.getDate() + durationDays);
      
      const response = await api.patch<{ doc: User; message: string }>(`/users/${userId}`, {
        lockUntil: lockUntil.toISOString(),
        loginAttempts: 99,
      });
      
      return response.data.doc;
    } catch (error) {
      console.error("Erreur lors du verrouillage de l'utilisateur:", error);
      throw error;
    }
  },

  /**
   * Exporter les utilisateurs en CSV
   */
  async exportUsers(filters: UserFilters = {}): Promise<Blob> {
    try {
      const { limit = 1000, page = 1 } = filters;
      const params = new URLSearchParams();
      params.append('limit', limit.toString());
      params.append('page', page.toString());

      const response = await api.get(`/users?${params.toString()}`, {
        responseType: 'blob',
        headers: {
          'Accept': 'text/csv',
        },
      });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'export:', error);
      throw error;
    }
  },

  /**
   * Obtenir les statistiques des utilisateurs
   * Utilise le champ isLocked ajouté par le hook afterRead
   */
  async getUserStatistics(): Promise<{
    total: number;
    active: number;
    recent: number;
    locked: number;
  }> {
    try {
      const response = await this.getUsers({ limit: 1000, page: 1 });
      
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const stats = {
        total: response.totalDocs,
        active: response.docs.filter(u => !(u as any).isLocked).length,
        recent: response.docs.filter(u => 
          new Date(u.createdAt) > thirtyDaysAgo
        ).length,
        locked: response.docs.filter(u => (u as any).isLocked).length,
      };

      return stats;
    } catch (error) {
      console.error('Erreur lors du calcul des statistiques:', error);
      throw error;
    }
  },
};