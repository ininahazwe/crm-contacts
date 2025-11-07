import axios from 'axios';

// Configuration API pour Strapi v4
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:1337/api';
const TOKEN_KEY = 'auth_token';

console.log('🔌 API Configuration - URL:', API_URL);

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

/**
 * Intercepteur pour ajouter le token JWT à chaque requête
 * Format : Authorization: Bearer <token>
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token') || import.meta.env.VITE_API_TOKEN;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Intercepteur pour gérer les réponses et les erreurs
 */
api.interceptors.response.use(
  (response) => {
    console.log('✅ [API] Réponse reçue:', response.status);
    return response;
  },
  (error) => {
    // Gestion des erreurs d'authentification (401)
    if (error.response?.status === 401) {
      console.warn('🔓 [API] Authentification échouée (401) - Redirection vers login');
      removeToken();
      // Redirection vers login (à adapter selon votre router)
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }

    // Gestion des erreurs de permission (403)
    if (error.response?.status === 403) {
      console.warn('🚫 [API] Accès interdit (403)');
    }

    // Gestion des erreurs de serveur (500)
    if (error.response?.status >= 500) {
      console.error('⚠️ [API] Erreur serveur:', error.response?.status);
    }

    // Log détaillé de l'erreur
    console.error('❌ [API] Erreur complète:', {
      status: error.response?.status,
      message: error.response?.data?.error?.message || error.message,
      data: error.response?.data,
    });

    return Promise.reject(error);
  }
);

/**
 * Gestion du token avec localStorage (persistant au refresh)
 */

export const setToken = (token: string) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    console.log('💾 Token sauvegardé dans localStorage');
  } catch (error) {
    console.error('❌ Erreur lors de la sauvegarde du token:', error);
  }
};

export const getToken = (): string | null => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      console.log('🔓 Token récupéré depuis localStorage');
    }
    return token;
  } catch (error) {
    console.error('❌ Erreur lors de la récupération du token:', error);
    return null;
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    console.log('🗑️ Token supprimé du localStorage');
  } catch (error) {
    console.error('❌ Erreur lors de la suppression du token:', error);
  }
};

/**
 * Utilitaires supplémentaires
 */

export const isAuthenticated = (): boolean => {
  return !!getToken();
};

export const clearAuth = () => {
  removeToken();
  // Nettoyer d'autres données de session si nécessaire
};

export default api;