import api from './api';
import type { User } from '../types';

/**
 * Format de pagination Strapi
 */
export interface StrapiPaginatedResponse<T> {
  data: T[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    };
  };
}

/**
 * Service de gestion des utilisateurs Strapi
 * 
 * Endpoints:
 * - GET /api/users (avec pagination/filtres)
 * - GET /api/users/:id
 * - PUT /api/users/:id
 * - DELETE /api/users/:id
 * - POST /api/users (admin)
 * - POST /api/users/:id/lock (custom)
 * - POST /api/users/:id/unlock (custom)
 */
export const userManagementService = {
  /**
   * Récupérer la liste des utilisateurs avec pagination
   * 
   * Strapi utilise un format différent :
   * - pagination[pageSize]=20
   * - pagination[page]=1
   * - filters[email][$contains]=test
   * - sort=createdAt:desc
   */
  async getUsers(options: {
    page?: number;
    limit?: number;
    search?: string;
    sort?: string;
  } = {}): Promise<StrapiPaginatedResponse<User>> {
    try {
      const page = options.page || 1;
      const pageSize = options.limit || 20;
      const search = options.search || '';
      const sort = options.sort || '-createdAt';

      console.log(`📥 [UserMgmt] Récupération utilisateurs (page ${page}, limit ${pageSize})`);

      const params = new URLSearchParams();
      params.append('pagination[pageSize]', pageSize.toString());
      params.append('pagination[page]', page.toString());
      params.append('sort', sort);

      // Filtre de recherche sur email
      if (search) {
        params.append('filters[email][$contains]', search);
      }

      const response = await api.get<StrapiPaginatedResponse<User>>(
        `/users?${params.toString()}`
      );

      console.log(
        `✅ [UserMgmt] ${response.data.data.length} utilisateurs récupérés, ` +
        `total: ${response.data.meta.pagination.total}`
      );

      return response.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la récupération des utilisateurs';
      console.error('❌ [UserMgmt] Erreur getUsers:', message);
      throw new Error(message);
    }
  },

  /**
   * Récupérer un utilisateur par ID
   */
  async getUser(userId: number): Promise<User> {
    try {
      console.log(`📥 [UserMgmt] Récupération utilisateur ID ${userId}`);

      const response = await api.get<{ data: User }>(`/users/${userId}`);
      console.log(`✅ [UserMgmt] Utilisateur récupéré: ${response.data.data.email}`);

      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Utilisateur non trouvé';
      console.error(`❌ [UserMgmt] Erreur getUser ${userId}:`, message);
      throw new Error(message);
    }
  },

  /**
   * Mettre à jour un utilisateur
   */
  async updateUser(userId: number, updates: Partial<User>): Promise<User> {
    try {
      console.log(`📝 [UserMgmt] Mise à jour utilisateur ID ${userId}`);

      const response = await api.put<{ data: User }>(`/users/${userId}`, {
        data: updates,
      });

      console.log(`✅ [UserMgmt] Utilisateur mis à jour`);
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la mise à jour';
      console.error(`❌ [UserMgmt] Erreur updateUser ${userId}:`, message);
      throw new Error(message);
    }
  },

  /**
   * Supprimer un utilisateur
   */
  async deleteUser(userId: number): Promise<void> {
    try {
      console.log(`🗑️  [UserMgmt] Suppression utilisateur ID ${userId}`);

      await api.delete(`/users/${userId}`);
      console.log(`✅ [UserMgmt] Utilisateur supprimé`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la suppression';
      console.error(`❌ [UserMgmt] Erreur deleteUser ${userId}:`, message);
      throw new Error(message);
    }
  },

  /**
   * Créer un nouvel utilisateur (admin)
   */
  async createUser(userData: {
    email: string;
    username?: string;
    password: string;
    [key: string]: any;
  }): Promise<User> {
    try {
      console.log(`➕ [UserMgmt] Création nouvel utilisateur: ${userData.email}`);

      const response = await api.post<{ data: User }>('/users', {
        data: userData,
      });

      console.log(`✅ [UserMgmt] Utilisateur créé`);
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de la création';
      console.error('❌ [UserMgmt] Erreur createUser:', message);
      throw new Error(message);
    }
  },

  /**
   * Verrouiller un utilisateur
   * Endpoint custom POST /api/users/:id/lock
   */
  async lockUser(userId: number, durationDays: number = 30): Promise<User> {
    try {
      console.log(`🔒 [UserMgmt] Verrouillage utilisateur ID ${userId} (${durationDays}j)`);

      const response = await api.post<{ data: User }>(`/users/${userId}/lock`, {
        durationDays,
      });

      console.log(`✅ [UserMgmt] Utilisateur verrouillé jusqu'au ${response.data.data.lockUntil}`);
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors du verrouillage';
      console.error(`❌ [UserMgmt] Erreur lockUser ${userId}:`, message);
      throw new Error(message);
    }
  },

  /**
   * Déverrouiller un utilisateur
   * Endpoint custom POST /api/users/:id/unlock
   */
  async unlockUser(userId: number): Promise<User> {
    try {
      console.log(`🔓 [UserMgmt] Déverrouillage utilisateur ID ${userId}`);

      const response = await api.post<{ data: User }>(`/users/${userId}/unlock`, {});

      console.log(`✅ [UserMgmt] Utilisateur déverrouillé`);
      return response.data.data;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors du déverrouillage';
      console.error(`❌ [UserMgmt] Erreur unlockUser ${userId}:`, message);
      throw new Error(message);
    }
  },

  /**
   * Obtenir les statistiques utilisateurs
   */
  async getUserStatistics(): Promise<{
    total: number;
    active: number;
    recent: number;
    locked: number;
  }> {
    try {
      console.log('📊 [UserMgmt] Calcul des statistiques utilisateurs');

      const response = await this.getUsers({ limit: 1000, page: 1 });
      const users = response.data;

      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      const stats = {
        total: response.meta.pagination.total,
        active: users.filter(u => !u.lockUntil).length,
        recent: users.filter(u => new Date(u.createdAt) > thirtyDaysAgo).length,
        locked: users.filter(u => u.lockUntil && new Date(u.lockUntil) > now).length,
      };

      console.log('✅ [UserMgmt] Statistiques calculées:', stats);
      return stats;
    } catch (error) {
      console.error('❌ [UserMgmt] Erreur getUserStatistics:', error);
      throw error;
    }
  },

  /**
   * Vérifier si un utilisateur est verrouillé
   */
  isLocked(user: User): boolean {
    if (!user.lockUntil) return false;
    return new Date(user.lockUntil) > new Date();
  },
};

export default userManagementService;