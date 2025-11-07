/**
 * Utilitaires de formatage
 * À copier dans: src/utils/formatters.ts
 */

/**
 * Formate une date ISO en format français lisible
 * @param date - Date ISO string ou objet Date
 * @param options - Options Intl.DateTimeFormat (optionnel)
 * @returns Format: "25 octobre 2025"
 * 
 * @example
 * formatDate('2025-10-28T12:30:00Z')
 * // Returns: "28 octobre 2025"
 */
export const formatDate = (
  date: string | Date,
  options?: Intl.DateTimeFormatOptions
): string => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(d.getTime())) {
      return 'Date invalide';
    }

    return d.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options,
    });
  } catch (error) {
    console.error('Erreur formatage date:', error);
    return 'Date invalide';
  }
};

/**
 * Formate une date et heure en format français lisible
 * @param date - Date ISO string ou objet Date
 * @returns Format: "28/10/2025 12:30"
 * 
 * @example
 * formatDateTime('2025-10-28T12:30:00Z')
 * // Returns: "28/10/2025 12:30"
 */
export const formatDateTime = (date: string | Date): string => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(d.getTime())) {
      return 'Date invalide';
    }

    return d.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    console.error('Erreur formatage date/heure:', error);
    return 'Date invalide';
  }
};

/**
 * Formate une heure en format français
 * @param date - Date ISO string ou objet Date
 * @returns Format: "12:30:45"
 * 
 * @example
 * formatTime('2025-10-28T12:30:45Z')
 * // Returns: "12:30:45"
 */
export const formatTime = (date: string | Date): string => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(d.getTime())) {
      return 'Heure invalide';
    }

    return d.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch (error) {
    console.error('Erreur formatage heure:', error);
    return 'Heure invalide';
  }
};

/**
 * Formate une date en temps relatif (il y a X, dans X)
 * @param date - Date ISO string ou objet Date
 * @returns Format: "il y a 5 minutes", "il y a 2 heures", "il y a 3 jours"
 * 
 * @example
 * getRelativeTime('2025-10-28T12:00:00Z')
 * // Returns: "il y a 30 minutes" (si maintenant = 12:30)
 * 
 * getRelativeTime('2025-10-25T12:00:00Z')
 * // Returns: "il y a 3 jours"
 */
export const getRelativeTime = (date: string | Date): string => {
  try {
    const d = typeof date === 'string' ? new Date(date) : date;
    
    if (isNaN(d.getTime())) {
      return 'Date invalide';
    }

    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    
    // En millisecondes
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    const diffWeeks = Math.floor(diffMs / 604800000);
    const diffMonths = Math.floor(diffMs / 2592000000); // 30 jours
    const diffYears = Math.floor(diffMs / 31536000000); // 365 jours

    // À l'instant
    if (diffSeconds < 60) {
      if (diffSeconds < 0) {
        return 'À l\'instant';
      }
      return diffSeconds <= 0 ? 'À l\'instant' : `il y a ${diffSeconds}s`;
    }

    // Minutes
    if (diffMinutes < 60) {
      return `il y a ${diffMinutes}m`;
    }

    // Heures
    if (diffHours < 24) {
      return `il y a ${diffHours}h`;
    }

    // Jours
    if (diffDays < 7) {
      return `il y a ${diffDays}j`;
    }

    // Semaines
    if (diffWeeks < 4) {
      return `il y a ${diffWeeks}s`;
    }

    // Mois
    if (diffMonths < 12) {
      return `il y a ${diffMonths}m`;
    }

    // Années
    if (diffYears >= 1) {
      return `il y a ${diffYears}a`;
    }

    // Fallback: afficher la date complète
    return formatDate(d);
  } catch (error) {
    console.error('Erreur temps relatif:', error);
    return 'Date invalide';
  }
};

/**
 * Formate un nombre en format français avec séparateurs
 * @param num - Nombre à formater
 * @param decimals - Nombre de décimales (défaut: 0)
 * @returns Format: "1 234", "1 234,56"
 * 
 * @example
 * formatNumber(1234567)
 * // Returns: "1 234 567"
 * 
 * formatNumber(1234.567, 2)
 * // Returns: "1 234,57"
 */
export const formatNumber = (num: number, decimals: number = 0): string => {
  try {
    return num.toLocaleString('fr-FR', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  } catch (error) {
    console.error('Erreur formatage nombre:', error);
    return num.toString();
  }
};

/**
 * Formate un numéro de téléphone
 * @param phone - Numéro à formater
 * @returns Numéro formaté
 */
export const formatPhone = (phone: string): string => {
  // Supprimer tous les caractères non-numériques
  const cleaned = phone.replace(/\D/g, '');
  
  // Format français: 06 12 34 56 78
  if (cleaned.length === 10) {
    return cleaned.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
  }
  
  // Format international: +33 6 12 34 56 78
  if (cleaned.length === 11 && cleaned.startsWith('33')) {
    return '+' + cleaned.replace(/(\d{2})(\d{1})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5 $6');
  }
  
  return phone;
};

/**
 * Formate une taille de fichier en format lisible
 * @param bytes - Taille en bytes
 * @param decimals - Nombre de décimales (défaut: 2)
 * @returns Format: "1.5 KB", "2.3 MB", "1.0 GB"
 * 
 * @example
 * formatFileSize(1500)
 * // Returns: "1.46 KB"
 * 
 * formatFileSize(5242880)
 * // Returns: "5.00 MB"
 */
export const formatFileSize = (bytes: number, decimals: number = 2): string => {
  try {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return (
      parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i]
    );
  } catch (error) {
    console.error('Erreur formatage taille fichier:', error);
    return bytes + ' Bytes';
  }
};

/**
 * Tronque un texte à une longueur donnée
 * @param text - Texte à tronquer
 * @param maxLength - Longueur maximale
 * @param suffix - Suffixe (défaut: "...")
 * @returns Texte tronqué
 * 
 * @example
 * truncateText("Bonjour le monde", 8)
 * // Returns: "Bonjou..."
 */
export const truncateText = (
  text: string,
  maxLength: number,
  suffix: string = '...'
): string => {
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength - suffix.length) + suffix;
};

/**
 * Capitalise la première lettre d'un texte
 * @param text - Texte à capitaliser
 * @returns Texte avec première lettre en majuscule
 * 
 * @example
 * capitalize("bonjour")
 * // Returns: "Bonjour"
 */
export const capitalize = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Formate un email en masquant une partie
 * @param email - Email à formater
 * @returns Email partiellement masqué
 * 
 * @example
 * maskEmail("john.doe@example.com")
 * // Returns: "j***.doe@example.com"
 */
export const maskEmail = (email: string): string => {
  const [localPart, domain] = email.split('@');
  
  if (!localPart || !domain) return email;
  
  const masked = localPart.charAt(0) + '*'.repeat(Math.max(0, localPart.length - 2)) + localPart.charAt(localPart.length - 1);
  return masked + '@' + domain;
};

/**
 * Formate un email pour affichage (tronque si trop long)
 * @param email - Email à formater
 * @param maxLength - Longueur maximale
 * @returns Email formaté
 */
export const formatEmail = (email: string, maxLength: number = 30): string => {
  if (email.length <= maxLength) return email;
  
  const [localPart, domain] = email.split('@');
  if (!domain) return email;
  
  const truncatedLocal = localPart.substring(0, Math.max(1, maxLength - domain.length - 4));
  return `${truncatedLocal}...@${domain}`;
};

/**
 * Formate une URL en la rendant plus lisible
 * @param url - URL à formater
 * @returns URL formatée sans protocole
 * 
 * @example
 * formatUrl("https://www.example.com/path")
 * // Returns: "example.com/path"
 */
export const formatUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname + urlObj.pathname + urlObj.search + urlObj.hash;
  } catch {
    return url.replace(/(https?:\/\/)?(www\.)?/, '');
  }
};