
import api from '../services/api';
import type { User } from '../types';

export interface PaginatedResponse<T> {
  docs: T[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
}

export interface UserFilters {
  search?: string;
  limit?: number;
  page?: number;
}

export const userManagementService = {
  async getUsers(filters: UserFilters = {}): Promise<PaginatedResponse<User>> {
    try {
      const { search = '', limit = 20, page = 1 } = filters;

      const params = new URLSearchParams();
      params.append('pagination[pageSize]', limit.toString());
      params.append('pagination[page]', page.toString());
      params.append('sort', '-createdAt');

      if (search) {
        params.append('filters[email][$containsi]', search);
      }

      const response = await api.get<any>(`/users?${params.toString()}`);

      return {
        docs: response.data.data,
        totalDocs: response.data.meta.pagination.total,
        limit: response.data.meta.pagination.pageSize,
        totalPages: response.data.meta.pagination.pageCount,
        page: response.data.meta.pagination.page,
        hasPrevPage: response.data.meta.pagination.page > 1,
        hasNextPage:
          response.data.meta.pagination.page < 
          response.data.meta.pagination.pageCount,
      } as PaginatedResponse<User>;
    } catch (error) {
      console.error('Erreur chargement users:', error);
      throw error;
    }
  },

  async getUser(userId: number): Promise<User> {
    try {
      const response = await api.get<any>(`/users/${userId}`);
      return response.data.data;
    } catch (error) {
      console.error('Erreur getUser:', error);
      throw error;
    }
  },

  async updateUser(userId: number, userData: Partial<User>): Promise<User> {
    try {
      const response = await api.put<any>(`/users/${userId}`, { data: userData });
      return response.data.data;
    } catch (error) {
      console.error('Erreur updateUser:', error);
      throw error;
    }
  },

  async deleteUser(userId: number): Promise<void> {
    try {
      await api.delete(`/users/${userId}`);
    } catch (error) {
      console.error('Erreur deleteUser:', error);
      throw error;
    }
  },

  async createUser(userData: {
    email: string;
    password: string;
    role?: string;
  }): Promise<User> {
    try {
      const response = await api.post<any>('/users', { data: userData });
      return response.data.data;
    } catch (error) {
      console.error('Erreur createUser:', error);
      throw error;
    }
  },

  async unlockUser(userId: number): Promise<User> {
    try {
      const response = await api.post<any>(`/users/${userId}/unlock`);
      return response.data.data;
    } catch (error) {
      console.error('Erreur unlockUser:', error);
      throw error;
    }
  },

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

      return {
        total: response.totalDocs,
        active: response.docs.filter((u) => !u.lockUntil).length,
        recent: response.docs.filter(
          (u) => new Date(u.createdAt) > thirtyDaysAgo
        ).length,
        locked: response.docs.filter((u) => u.lockUntil).length,
      };
    } catch (error) {
      console.error('Erreur stats:', error);
      throw error;
    }
  },
};