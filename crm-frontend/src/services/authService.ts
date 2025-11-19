import api from './api';
import type { User, AuthResponse, LoginCredentials } from '../types';

export const authService = {
  /**
   * Se connecter avec email/password
   * POST /api/auth/local
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/local', {
        identifier: credentials.email, // Strapi utilise "identifier"
        password: credentials.password,
      });

      // Strapi retourne { jwt, user }
      const { jwt, user } = response.data;

      // Sauvegarder le token
      if (jwt) {
        localStorage.setItem('strapi_jwt_token', jwt);
        // Ajouter le token aux intercepteurs
        api.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
      }

      return {
        token: jwt,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 jours
      };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Email ou mot de passe incorrect';
      throw new Error(message);
    }
  },

  /**
   * S'enregistrer (créer un nouvel utilisateur)
   * POST /api/auth/local/register
   */
  async register(data: {
    email: string;
    username: string;
    password: string;
  }): Promise<AuthResponse> {
    try {
      const response = await api.post('/auth/local/register', {
        email: data.email,
        username: data.username,
        password: data.password,
      });

      const { jwt, user } = response.data;

      if (jwt) {
        localStorage.setItem('strapi_jwt_token', jwt);
        api.defaults.headers.common['Authorization'] = `Bearer ${jwt}`;
      }

      return {
        token: jwt,
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
      };
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erreur lors de l\'enregistrement';
      throw new Error(message);
    }
  },

  /**
   * Se déconnecter
   */
  async logout(): Promise<void> {
    localStorage.removeItem('strapi_jwt_token');
    delete api.defaults.headers.common['Authorization'];
  },

  /**
   * Récupérer les infos de l'utilisateur connecté
   * GET /api/users/me
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      const token = localStorage.getItem('strapi_jwt_token');
      if (!token) return null;

      const response = await api.get('/users/me');
      return {
        id: response.data.id,
        email: response.data.email,
        username: response.data.username,
        createdAt: response.data.createdAt,
        updatedAt: response.data.updatedAt,
      };
    } catch (error) {
      // Token invalide ou expiré
      localStorage.removeItem('strapi_jwt_token');
      return null;
    }
  },

  /**
   * Vérifier si l'utilisateur est connecté
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem('strapi_jwt_token');
  },

  /**
   * Récupérer le token stocké
   */
  getToken(): string | null {
    return localStorage.getItem('strapi_jwt_token');
  },
};