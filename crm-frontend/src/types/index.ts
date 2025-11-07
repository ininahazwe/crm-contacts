// Types pour l'authentification
export interface User {
  id: number;
  email: string;
  updatedAt: string;
  createdAt: string;
  resetPasswordToken?: string | null;
  resetPasswordExpiration?: string | null;
  salt?: string | null;
  hash?: string | null;
  loginAttempts?: number | null;
  lockUntil?: string | null;
  sessions?: Array<{
    id: string;
    createdAt?: string | null;
    expiresAt: string;
  }> | null;
  password?: string | null;
}

export interface AuthResponse {
  message?: string;
  user: User;
  token: string;
  exp?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

// Types pour les contacts
export interface Interaction {
  id?: string;
  date: string;
  type: 'call' | 'meeting' | 'email' | 'encrypted' | 'other';
  notes: string;
  attachments?: Media[];
}

export interface InteractionWithFile extends Interaction {
  files?: File[];  // ✅ Pour le formulaire côté client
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
  tags?: Tag[];
  notes?: string;
  interactions?: Interaction[];
  lastContact?: string;
  createdAt: string;
  updatedAt: string;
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
  status: 'potential' | 'active' | 'verified' | 'inactive';
  tags?: Tag[];
  notes?: string;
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

// Types pour les filtres - MIS À JOUR
export interface ContactFilters {
  // Pagination
  page?: number;
  limit?: number;

  // Recherche texte
  search?: string;

  // Filtres simples (énums)
  sensitivity?: 'low' | 'medium' | 'high';
  reliability?: 'low' | 'medium' | 'high';
  status?: 'potential' | 'active' | 'verified' | 'inactive';

  // Filtres texte
  organization?: string;

  // Filtres de dates
  dateFrom?: string;  // ISO format: "2025-01-15T00:00:00.000Z"
  dateTo?: string;    // ISO format: "2025-12-31T23:59:59.999Z"

  // Filtres booléens
  hasNotes?: boolean;

  // Filtres multiples (future)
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