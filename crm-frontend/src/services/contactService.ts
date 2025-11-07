// Service de gestion des contacts - Adapté pour Strapi v4
// Basé sur API Strapi avec authentification JWT

import api from './api';
import type { Contact, ContactsResponse, ContactFormData, ContactFilters } from '../types';

/**
 * Service de gestion des contacts - Strapi v4
 * Endpoints: /api/contacts, /api/contacts/:id
 * 
 * NOTA: Strapi utilise un format de réponse différent de Payload :
 * - Response: { data: [...], meta: { pagination: {...} } }
 * - Pagination: page, pageSize, pageCount, total
 * - Filtres: filters[field][$operator]=value
 */
export const contactService = {
  /**
   * Récupérer tous les contacts avec filtres et pagination
   * GET /api/contacts?pagination[pageSize]=20&pagination[page]=1&filters[...]=value
   */
  async getContacts(filters: ContactFilters = {}): Promise<ContactsResponse> {
    try {
      const params: any = {
        'pagination[pageSize]': filters.limit || 20,
        'pagination[page]': filters.page || 1,
        'sort': '-createdAt',
      };

      // RECHERCHE TEXTE (OR sur plusieurs champs)
      if (filters.search) {
        const search = filters.search;
        params['filters[$or][0][firstName][$containsi]'] = search;
        params['filters[$or][1][lastName][$containsi]'] = search;
        params['filters[$or][2][organization][$containsi]'] = search;
        params['filters[$or][3][email][$containsi]'] = search;
      }

      // SENSIBILITÉ
      if (filters.sensitivity) {
        params['filters[sensitivity][$eq]'] = filters.sensitivity;
      }

      // FIABILITÉ
      if (filters.reliability) {
        params['filters[reliability][$eq]'] = filters.reliability;
      }

      // STATUT
      if (filters.status) {
        params['filters[status][$eq]'] = filters.status;
      }

      // ORGANISATION
      if (filters.organization) {
        params['filters[organization][$containsi]'] = filters.organization;
      }

      // DATES - DE
      if (filters.dateFrom) {
        params['filters[lastContact][$gte]'] = new Date(filters.dateFrom).toISOString();
      }

      // DATES - À
      if (filters.dateTo) {
        params['filters[lastContact][$lte]'] = new Date(filters.dateTo).toISOString();
      }

      // NOTES
      if (filters.hasNotes !== undefined) {
        if (filters.hasNotes) {
          params['filters[notes][$ne]'] = null;
        } else {
          params['filters[notes][$eq]'] = null;
        }
      }

      // TAGS (future) - adapter selon votre structure de tags dans Strapi
      if (filters.tags && filters.tags.length > 0) {
        params['filters[tags][$in]'] = filters.tags.join(',');
      }

      const response = await api.get<any>('/contacts', { params });

      // Adapter la réponse Strapi au format attendu par le frontend
      return {
        docs: response.data.data,
        totalDocs: response.data.meta.pagination.total,
        limit: response.data.meta.pagination.pageSize,
        totalPages: response.data.meta.pagination.pageCount,
        page: response.data.meta.pagination.page,
        pagingCounter: (response.data.meta.pagination.page - 1) * response.data.meta.pagination.pageSize + 1,
        hasPrevPage: response.data.meta.pagination.page > 1,
        hasNextPage:
          response.data.meta.pagination.page <
          response.data.meta.pagination.pageCount,
        prevPage:
          response.data.meta.pagination.page > 1
            ? response.data.meta.pagination.page - 1
            : null,
        nextPage:
          response.data.meta.pagination.page <
          response.data.meta.pagination.pageCount
            ? response.data.meta.pagination.page + 1
            : null,
      };
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error?.message ||
        'Erreur lors de la récupération des contacts'
      );
    }
  },

  /**
   * Récupérer un contact par ID
   * GET /api/contacts/:id
   */
  async getContactById(id: string): Promise<Contact> {
    try {
      const response = await api.get<any>(`/contacts/${id}`);
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error?.message ||
        'Erreur lors de la récupération du contact'
      );
    }
  },

  /**
   * Créer un nouveau contact
   * POST /api/contacts
   */
  async createContact(data: ContactFormData): Promise<Contact> {
    try {
      const response = await api.post<any>('/contacts', {
        data,
      });
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error?.message ||
        'Erreur lors de la création du contact'
      );
    }
  },

  /**
   * Mettre à jour un contact
   * PUT /api/contacts/:id
   */
  async updateContact(
    id: string,
    data: Partial<ContactFormData>
  ): Promise<Contact> {
    try {
      const response = await api.put<any>(`/contacts/${id}`, {
        data,
      });
      return response.data.data;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error?.message ||
        'Erreur lors de la mise à jour du contact'
      );
    }
  },

  /**
   * Supprimer un contact
   * DELETE /api/contacts/:id
   */
  async deleteContact(id: string): Promise<void> {
    try {
      await api.delete(`/contacts/${id}`);
    } catch (error: any) {
      throw new Error(
        error.response?.data?.error?.message ||
        'Erreur lors de la suppression du contact'
      );
    }
  },

  /**
   * Ajouter une interaction à un contact
   * PUT /api/contacts/:id (mise à jour du tableau interactions)
   */
  async addInteraction(contactId: string, interaction: any): Promise<Contact> {
    try {
      console.log('🟥 [Service] addInteraction: Récupération du contact');
      const contact = await this.getContactById(contactId);
      console.log('🟥 [Service] addInteraction: Contact chargé, interactions avant:', contact.interactions);

      const updatedInteractions = [...(contact.interactions || []), interaction];
      console.log('🟥 [Service] addInteraction: Interactions après ajout:', updatedInteractions);

      const result = await this.updateContact(contactId, {
        interactions: updatedInteractions,
      });

      console.log('🟥 [Service] addInteraction: Résultat final:', result);
      return result;
    } catch (error: any) {
      console.error('🟥 [Service] addInteraction: Erreur complète:', error);
      throw new Error(
        error.response?.data?.error?.message ||
        "Erreur lors de l'ajout de l'interaction"
      );
    }
  },

  /**
   * Supprimer une interaction
   * PUT /api/contacts/:id (mise à jour du tableau interactions)
   */
  async deleteInteraction(
    contactId: string,
    interactionId: string
  ): Promise<Contact> {
    try {
      console.log('🟥 [Service] deleteInteraction: Récupération du contact');
      const contact = await this.getContactById(contactId);
      console.log('🟥 [Service] deleteInteraction: Contact chargé, interactions avant:', contact.interactions);

      // Filtrer l'interaction à supprimer
      const updatedInteractions = (contact.interactions || []).filter(
        (i) => i.id !== interactionId
      );
      console.log('🟥 [Service] deleteInteraction: Interactions après filtre:', updatedInteractions);

      const result = await this.updateContact(contactId, {
        interactions: updatedInteractions,
      });

      console.log('🟥 [Service] deleteInteraction: Résultat final:', result);
      return result;
    } catch (error: any) {
      console.error('🟥 [Service] deleteInteraction: Erreur complète:', error);
      throw new Error(
        error.response?.data?.error?.message ||
        "Erreur lors de la suppression de l'interaction"
      );
    }
  },

  /**
   * Mettre à jour une interaction
   * PUT /api/contacts/:id (mise à jour du tableau interactions)
   */
  async updateInteraction(
    contactId: string,
    interactionId: string,
    updatedData: any
  ): Promise<Contact> {
    try {
      console.log('🟥 [Service] updateInteraction: Récupération du contact');
      const contact = await this.getContactById(contactId);
      console.log('🟥 [Service] updateInteraction: Contact chargé, interactions avant:', contact.interactions);

      // Mettre à jour l'interaction spécifique
      const updatedInteractions = (contact.interactions || []).map((i) =>
        i.id === interactionId ? { ...i, ...updatedData } : i
      );
      console.log('🟥 [Service] updateInteraction: Interactions après mise à jour:', updatedInteractions);

      const result = await this.updateContact(contactId, {
        interactions: updatedInteractions,
      });

      console.log('🟥 [Service] updateInteraction: Résultat final:', result);
      return result;
    } catch (error: any) {
      console.error('🟥 [Service] updateInteraction: Erreur complète:', error);
      throw new Error(
        error.response?.data?.error?.message ||
        "Erreur lors de la mise à jour de l'interaction"
      );
    }
  },

  /**
   * Recherche full-text sur les contacts
   * GET /api/contacts?filters[search][$containsi]=query
   */
  async searchContacts(query: string, limit: number = 10): Promise<Contact[]> {
    try {
      const params = {
        'filters[$or][0][firstName][$containsi]': query,
        'filters[$or][1][lastName][$containsi]': query,
        'filters[$or][2][organization][$containsi]': query,
        'filters[$or][3][email][$containsi]': query,
        'pagination[pageSize]': limit,
      };

      const response = await api.get<any>('/contacts', { params });
      return response.data.data;
    } catch (error: any) {
      throw new Error('Erreur lors de la recherche de contacts');
    }
  },

  /**
   * Obtenir les statistiques des contacts
   */
  async getContactsStats(): Promise<{
    total: number;
    byStatus: Record<string, number>;
    bySensitivity: Record<string, number>;
    recentlyUpdated: number;
  }> {
    try {
      const response = await this.getContacts({ limit: 1000, page: 1 });

      const contacts = response.docs;
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const stats = {
        total: response.totalDocs,
        byStatus: {
          potential: contacts.filter((c) => c.status === 'potential').length,
          active: contacts.filter((c) => c.status === 'active').length,
          verified: contacts.filter((c) => c.status === 'verified').length,
          inactive: contacts.filter((c) => c.status === 'inactive').length,
        },
        bySensitivity: {
          low: contacts.filter((c) => c.sensitivity === 'low').length,
          medium: contacts.filter((c) => c.sensitivity === 'medium').length,
          high: contacts.filter((c) => c.sensitivity === 'high').length,
        },
        recentlyUpdated: contacts.filter(
          (c) => new Date(c.updatedAt) > sevenDaysAgo
        ).length,
      };

      return stats;
    } catch (error: any) {
      throw new Error('Erreur lors du calcul des statistiques');
    }
  },
};