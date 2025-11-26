import axios from 'axios';

const API_URL = 'http://localhost:1337/api';
const TOKEN_KEY = 'strapi_jwt_token';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/* api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      removeToken();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
); */

export const setToken = (token: string) => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('Erreur sauvegarde token:', error);
  }
};

export const getToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Erreur récupération token:', error);
    return null;
  }
};

export const removeToken = () => {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Erreur suppression token:', error);
  }
};

// À implémenter dans le fichier où 'api' est configuré (ex: api.ts)

api.interceptors.response.use(
  (response) => response, // Requête réussie, on ne fait rien
  (error) => {
    // Si la réponse est 401 et que ce n'est pas la route de login
    if (error.response && error.response.status === 401 && error.config.url !== '/auth/local') {
      console.error("Token expiré ou invalide. Déconnexion forcée.");
      
      // 1. Nettoyer le stockage local
      localStorage.removeItem('strapi_jwt_token');
      // 2. Supprimer le header d'autorisation
      delete api.defaults.headers.common['Authorization'];
      
      // 3. Rediriger l'utilisateur vers la page de connexion
      // C'est souvent plus simple de recharger la page pour relancer l'AuthContext
      window.location.href = '/login'; 
      
      // Interrompre la promesse d'erreur
      return Promise.reject(new Error("Token expiré.")); 
    }
    return Promise.reject(error);
  }
);

function initializeApi() {
  const token = localStorage.getItem('strapi_jwt_token');
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
}

export default api;

