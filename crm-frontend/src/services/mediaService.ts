import api from './api';
import type { Media } from '../types';

export const mediaService = {
  /**
   * Upload un fichier vers Strapi
   */
  async uploadFile(file: File, alt: string = 'Document'): Promise<Media> {
    try {
      const formData = new FormData();
      formData.append('files', file); // ✅ 'files' pour Strapi
      
      console.log('📤 [MediaService] Upload du fichier:', file.name);
      
      const response = await api.post('/upload', formData);
      
      // Strapi retourne un array
      const uploadedFile = response.data[0];
      
      console.log('✅ [MediaService] Fichier uploadé:', uploadedFile);
      
      return {
        id: uploadedFile.id,
        url: uploadedFile.url,
        filename: uploadedFile.name,
        filesize: uploadedFile.size,
      } as Media;
    } catch (error: any) {
      console.error('❌ [MediaService] Erreur upload:', error);
      throw new Error(error.response?.data?.message || "Erreur lors de l'upload du fichier");
    }
  },

  /**
   * Upload plusieurs fichiers
   */
  async uploadMultiple(files: File[], altPrefix: string = 'Document'): Promise<Media[]> {
    try {
      const uploads = files.map((file) => this.uploadFile(file, altPrefix));
      
      console.log('📤 [MediaService] Upload de', files.length, 'fichiers');
      
      const results = await Promise.all(uploads);
      
      console.log('✅ [MediaService] Tous les fichiers uploadés:', results);
      
      return results;
    } catch (error: any) {
      console.error('❌ [MediaService] Erreur upload multiple:', error);
      throw error;
    }
  },

  /**
   * Supprime un fichier
   */
  async deleteMedia(id: number): Promise<void> {
    try {
      console.log('🗑️ [MediaService] Suppression du fichier:', id);
      await api.delete(`/upload/files/${id}`);
      console.log('✅ [MediaService] Fichier supprimé');
    } catch (error: any) {
      throw new Error('Erreur lors de la suppression du fichier');
    }
  },
};