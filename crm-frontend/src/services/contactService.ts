import api from './api';
import type { Contact, ContactsResponse, ContactFormData, ContactFilters } from '../types';

function transformStrapiContact(data: any): Contact {
  return {
    id: data.documentId || data.id,
    firstName: data.firstName || '',
    lastName: data.lastName || '',
    alias: data.alias,
    organization: data.organization,
    position: data.position,
    email: data.email,
    phone: data.phone,
    sensitivity: data.sensitivity || 'low',
    reliability: data.reliability || 'medium',
    status: data.statut || 'potential',
    tags: data.tags ? (typeof data.tags === 'string' ? data.tags.split(',').map(t => ({ tag: t.trim() })) : data.tags) : [],
    notes_confidentielles: data.notes_confidentielles,
    interactions: data.interactions || [],
    lastContact: data.lastContact,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
    publishedAt: data.publishedAt,
  };
}

function transformStrapiContactsResponse(response: any): ContactsResponse {
  return {
    docs: (response.data || []).map((item: any) => transformStrapiContact(item)),
    totalDocs: response.meta?.pagination?.total || 0,
    limit: response.meta?.pagination?.pageSize || 20,
    totalPages: response.meta?.pagination?.pageCount || 1,
    page: response.meta?.pagination?.page || 1,
    pagingCounter: ((response.meta?.pagination?.page || 1) - 1) * (response.meta?.pagination?.pageSize || 20) + 1,
    hasPrevPage: (response.meta?.pagination?.page || 1) > 1,
    hasNextPage: (response.meta?.pagination?.page || 1) < (response.meta?.pagination?.pageCount || 1),
    prevPage: (response.meta?.pagination?.page || 1) > 1 ? (response.meta?.pagination?.page || 1) - 1 : null,
    nextPage: (response.meta?.pagination?.page || 1) < (response.meta?.pagination?.pageCount || 1) ? (response.meta?.pagination?.page || 1) + 1 : null,
  };
}

export const contactService = {
  async getContacts(filters: ContactFilters = {}): Promise<ContactsResponse> {
    try {
      const params: any = {
        pagination: {
          page: filters.page || 1,
          pageSize: filters.limit || 20,
        },
      };

      if (filters.search) {
        params.filters = {
          $or: [
            { firstName: { $contains: filters.search } },
            { lastName: { $contains: filters.search } },
            { organization: { $contains: filters.search } },
            { email: { $contains: filters.search } },
          ],
        };
      }

      if (filters.sensitivity || filters.reliability || filters.status || filters.organization) {
        if (!params.filters) params.filters = {};
        if (filters.sensitivity) params.filters.sensitivity = { $eq: filters.sensitivity };
        if (filters.reliability) params.filters.reliability = { $eq: filters.reliability };
        if (filters.status) params.filters.statut = { $eq: filters.status };
        if (filters.organization) params.filters.organization = { $contains: filters.organization };
      }

      if (filters.dateFrom || filters.dateTo) {
        if (!params.filters) params.filters = {};
        if (filters.dateFrom) {
          params.filters.updatedAt = { $gte: new Date(filters.dateFrom).toISOString() };
        }
        if (filters.dateTo) {
          params.filters.updatedAt = { $lte: new Date(filters.dateTo).toISOString() };
        }
      }

      if (filters.hasNotes !== undefined) {
        if (!params.filters) params.filters = {};
        if (filters.hasNotes) {
          params.filters.notes_confidentielles = { $notNull: true };
        } else {
          params.filters.notes_confidentielles = { $null: true };
        }
      }

      const response = await api.get('/contacts?populate=interactions', { params });
      return transformStrapiContactsResponse(response.data);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erreur');
    }
  },

  async getContactById(id: string): Promise<Contact> {
    try {
      const response = await api.get(`/contacts/${id}?populate=interactions`);
      return transformStrapiContact(response.data.data);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erreur');
    }
  },

  async createContact(data: ContactFormData): Promise<Contact> {
    try {
      const cleanData: any = {
        firstName: data.firstName,
        lastName: data.lastName,
        alias: data.alias || null,
        organization: data.organization || null,
        position: data.position || null,
        email: data.email || null,
        phone: data.phone || null,
        sensitivity: data.sensitivity || 'low',
        reliability: data.reliability || 'medium',
        statut: data.statut || 'potential',
        publishedAt: new Date().toISOString(),
      };

      // ✅ Envoyer les tags (converti en string)
      if (data.tags && Array.isArray(data.tags) && data.tags.length > 0) {
        cleanData.tags = data.tags
          .map((t: any) => typeof t === 'string' ? t : t.tag)
          .filter((t: string) => t && t.length > 0)
          .join(',');
      } else {
        cleanData.tags = null;
      }

      // ✅ Envoyer les notes confidentielles (même si vide)
      cleanData.notes_confidentielles = data.notes_confidentielles && typeof data.notes_confidentielles === 'string' && data.notes_confidentielles.trim() 
        ? data.notes_confidentielles.trim() 
        : null;

      // ✅ Envoyer les interactions
      if (data.interactions && Array.isArray(data.interactions) && data.interactions.length > 0) {
        cleanData.interactions = data.interactions.map((i: any) => ({
          date: i.date,
          type: i.type,
          notes: i.notes,
          attachments: i.attachments || [],
        }));
      } else {
        cleanData.interactions = [];
      }

      console.log('🟢 [contactService] createContact - Données envoyées:', cleanData);
      const response = await api.post('/contacts?populate=interactions', { data: cleanData });
      console.log('🟢 [contactService] createContact - Réponse:', response.data.data);
      return transformStrapiContact(response.data.data);
    } catch (error: any) {
      console.error('🔴 [contactService] createContact - Erreur:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Erreur');
    }
  },

  async updateContact(id: string, data: Partial<ContactFormData>): Promise<Contact> {
    try {
      const cleanData: any = {};

      // ✅ Traiter chaque champ individuellement
      Object.keys(data).forEach((key) => {
        const value = data[key as keyof typeof data];

        if (key === 'tags' && Array.isArray(value)) {
          // ✅ Tags: convertir en string
          if (value.length > 0) {
            cleanData.tags = value
              .map((t: any) => typeof t === 'string' ? t : t.tag)
              .filter((t: string) => t && t.length > 0)
              .join(',');
          } else {
            cleanData.tags = null;
          }
        } else if (key === 'notes_confidentielles') {
          // ✅ FIX: Chercher 'notes_confidentielles' (pas 'notes')
          cleanData.notes_confidentielles = value && typeof value === 'string' && value.trim() 
            ? value.trim() 
            : null;
        } else if (key === 'interactions' && Array.isArray(value)) {
          // ✅ Interactions: mapper correctement
          if (value.length > 0) {
            cleanData.interactions = value.map((i: any) => ({
              date: i.date,
              type: i.type,
              notes: i.notes,
              attachments: i.attachments || [],
            }));
          } else {
            cleanData.interactions = [];
          }
        } else if (value !== undefined && value !== null && value !== '') {
          // ✅ Autres champs: ignorer les vides
          cleanData[key] = value;
        }
      });

      console.log('🟢 [contactService] updateContact - Données envoyées:', cleanData);
      const response = await api.put(`/contacts/${id}?populate=interactions`, { data: cleanData });
      console.log('🟢 [contactService] updateContact - Réponse:', response.data.data);
      return transformStrapiContact(response.data.data);
    } catch (error: any) {
      console.error('🔴 [contactService] updateContact - Erreur:', error.response?.data || error.message);
      throw new Error(error.response?.data?.error?.message || 'Erreur');
    }
  },

  async deleteContact(id: string): Promise<void> {
    try {
      await api.delete(`/contacts/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || 'Erreur');
    }
  },

  async addInteraction(contactId: string, interaction: any): Promise<Contact> {
    try {
      const contact = await this.getContactById(contactId);

      const isoDate = interaction.date?.includes('T') 
        ? interaction.date 
        : new Date(interaction.date || new Date()).toISOString();

      const cleanedInteraction = {
        date: isoDate,
        type: interaction.type || 'other',
        notes: String(interaction.notes || '').trim(),
        attachments: Array.isArray(interaction.attachments) ? interaction.attachments : [],
      };

      const updatedInteractions = [
        ...(contact.interactions || []),
        cleanedInteraction
      ];

      return this.updateContact(contactId, {
        interactions: updatedInteractions,
      } as ContactFormData);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || "Erreur");
    }
  },

  async deleteInteraction(contactId: string, interactionId: string): Promise<Contact> {
    try {
      const contact = await this.getContactById(contactId);
      const updatedInteractions = (contact.interactions || []).filter(
        (i: any) => i.id !== interactionId && i.id !== parseInt(interactionId)
      );
      
      return this.updateContact(contactId, {
        interactions: updatedInteractions,
      } as ContactFormData);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || "Erreur");
    }
  },

  async updateInteraction(
    contactId: string,
    interactionId: string,
    updatedData: any
  ): Promise<Contact> {
    try {
      const contact = await this.getContactById(contactId);
      const updatedInteractions = (contact.interactions || []).map((i: any) => {
        if (i.id === interactionId || i.id === parseInt(interactionId)) {
          return {
            ...i,
            ...updatedData,
            date: updatedData.date ? new Date(updatedData.date).toISOString() : i.date,
          };
        }
        return i;
      });
      
      return this.updateContact(contactId, {
        interactions: updatedInteractions,
      } as ContactFormData);
    } catch (error: any) {
      throw new Error(error.response?.data?.error?.message || "Erreur");
    }
  },
};