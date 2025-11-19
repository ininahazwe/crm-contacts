// Types pour l'authentification Strapi
export interface User {
  id: number;
  email: string;
  username?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  exp?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Types pour les contacts
export interface Interaction {
  id?: string | number;
  date: string;
  type: 'call' | 'meeting' | 'email' | 'encrypted' | 'other';
  notes: string;
  attachments?: Media[];
}

export interface Tag {
  id?: string;
  tag: string;
}

export interface Contact {
  id: string;
  firstName: string;
  lastName: string;
  alias?: string;
  organization?: string;
  position?: string;
  email?: string;
  phone?: string;
  sensitivity: 'low' | 'medium' | 'high';
  reliability: 'low' | 'medium' | 'high';
  status: 'potential' | 'active' | 'verified' | 'inactive';
  statut?: 'potential' | 'active' | 'verified' | 'inactive'; // Backward compat
  tags?: Tag[];
  notes_confidentielles?: string;
  interactions?: Interaction[];
  lastContact?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
}

export interface ContactFormData {
  firstName: string;
  lastName: string;
  alias?: string;
  organization?: string;
  position?: string;
  email?: string;
  phone?: string;
  sensitivity: 'low' | 'medium' | 'high';
  reliability: 'low' | 'medium' | 'high';
  status?: 'potential' | 'active' | 'verified' | 'inactive';
  statut?: 'potential' | 'active' | 'verified' | 'inactive'; // Backward compat
  tags?: Tag[];
  notes_confidentielles?: string;
  interactions?: Interaction[];
}

export interface ContactsResponse {
  docs: Contact[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
}

export interface ContactFilters {
  page?: number;
  limit?: number;
  search?: string;
  sensitivity?: 'low' | 'medium' | 'high';
  reliability?: 'low' | 'medium' | 'high';
  status?: 'potential' | 'active' | 'verified' | 'inactive';
  statut?: 'potential' | 'active' | 'verified' | 'inactive';
  organization?: string;
  dateFrom?: string;
  dateTo?: string;
  hasNotes?: boolean;
  tags?: string[];
}

export interface Media {
  id: number;
  alt: string;
  updatedAt: string;
  createdAt: string;
  url?: string | null;
  thumbnailURL?: string | null;
  filename?: string | null;
  mimeType?: string | null;
  filesize?: number | null;
  width?: number | null;
  height?: number | null;
  focalX?: number | null;
  focalY?: number | null;
}

export interface ApiError {
  status: number;
  message: string;
  errors?: Array<{
    field?: string;
    message: string;
  }>;
}