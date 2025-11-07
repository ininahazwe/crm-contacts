import api from './api';
import type { Media } from '../types';

export const mediaService = {
  /**
   * Upload un fichier vers Payload
   */
  async uploadFile(file: File, alt: string = 'Document'): Promise<Media> {
    try {
      const formData = new FormData();
      formData.append('file', file);
      // ✅ IMPORTANT: Le champ doit être 'alt', pas 'alt'
      // Vérifie que alt ne soit pas vide ou invalide
      const altText = alt && alt.trim().length > 0 ? alt : 'Document sans titre';
      formData.append('alt', altText);

      console.log('📤 [MediaService] Upload du fichier:', file.name, '- Alt:', altText);

      // ✅ IMPORTANT: Ne pas spécifier Content-Type, Axios le fera automatiquement
      const response = await api.post<Media>('/media', formData);

      console.log('✅ [MediaService] Fichier uploadé:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ [MediaService] Erreur upload complète:', error.response?.data);
      
      // Affiche les détails de l'erreur
      if (error.response?.data?.errors) {
        error.response.data.errors.forEach((err: any) => {
          console.error('❌ Erreur champ:', err.field, '- Message:', err.message);
        });
      }
      
      throw new Error(
        error.response?.data?.message || 
        error.response?.data?.errors?.[0]?.message ||
        "Erreur lors de l'upload du fichier"
      );
    }
  },

  /**
   * Upload plusieurs fichiers
   */
  async uploadMultiple(files: File[], altPrefix: string = 'Document'): Promise<Media[]> {
    try {
      const uploads = files.map((file, index) =>
        this.uploadFile(file, `${altPrefix} - ${index + 1}`)
      );

      console.log('📤 [MediaService] Upload de', files.length, 'fichiers');
      const results = await Promise.all(uploads);
      console.log('✅ [MediaService] Tous les fichiers uploadés:', results);

      return results;
    } catch (error: any) {
      console.error('❌ [MediaService] Erreur upload multiple:', error);
      throw error; // Re-throw l'erreur d'origine pour plus de détails
    }
  },

  /**
   * Récupère les détails d'un média par ID
   */
  async getMediaById(id: number): Promise<Media> {
    try {
      const response = await api.get<Media>(`/media/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error('Erreur lors de la récupération du média');
    }
  },

  /**
   * Supprime un fichier
   */
  async deleteMedia(id: number): Promise<void> {
    try {
      console.log('🗑️ [MediaService] Suppression du fichier:', id);
      await api.delete(`/media/${id}`);
      console.log('✅ [MediaService] Fichier supprimé');
    } catch (error: any) {
      throw new Error('Erreur lors de la suppression du fichier');
    }
  },
};