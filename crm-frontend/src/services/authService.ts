import api, { setToken, removeToken } from './api';
import type { User, LoginCredentials, AuthResponse } from '../types';

export const authService = {
  // Connexion
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      console.log('🔐 Tentative de connexion avec:', credentials.email);
      
      const response = await api.post<any>('/auth/local', {
        identifier: credentials.email,
        password: credentials.password,
      });
      
      console.log('✅ Réponse de connexion:', response.data);
      
      if (response.data.jwt) {
        setToken(response.data.jwt);
        console.log('✅ Token enregistré');
      }
      
      return {
        user: response.data.user,
        token: response.data.jwt,
      };
    } catch (error: any) {
      console.error('❌ Erreur de connexion:', error);
      throw new Error(error.response?.data?.message || 'Erreur de connexion');
    }
  },

  // Vérifier si l'utilisateur est connecté
  async getCurrentUser(): Promise<User | null> {
    try {
      const response = await api.get<{ user: User }>('/users/me');
      return response.data.user;
    } catch (error) {
      return null;
    }
  },

  // Déconnexion
  logout(): void {
    removeToken();
    console.log('✅ Déconnexion effectuée');
  },

  // Rafraîchir le token (si supporté par Payload)
  async refreshToken(): Promise<string | null> {
    try {
      const response = await api.post<AuthResponse>('/users/refresh-token');
      if (response.data.token) {
        setToken(response.data.token);
        return response.data.token;
      }
      return null;
    } catch (error) {
      return null;
    }
  },
};