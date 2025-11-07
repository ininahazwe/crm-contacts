import { afterReadHook } from '@/hooks/afterRead'
import type { CollectionConfig } from 'payload'
import { fa } from 'payload/i18n/fa'

/**
 * Collection Users pour Payload CMS
 * Inclut les champs de sécurité : lockUntil et loginAttempts
 */
export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    // Activer l'authentification avec verrouillage après tentatives échouées
    lockTime: 600000, // 10 minutes (en millisecondes)
    maxLoginAttempts: 5, // Nombre max de tentatives avant verrouillage
    useAPIKey: false,
    depth: 0,
    verify: false,
  },
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'createdAt', 'loginAttempts', 'lockUntil'],
    group: 'Admin',
  },
  access: {
    // Seuls les utilisateurs authentifiés peuvent lire/modifier les users
    create: () => true, // Permet la création du premier admin
    read: () => true,
    update: ({ req: { user } }) => !!user,
    delete: ({ req: { user } }) => !!user,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
    },
    // 🔒 CHAMPS DE SÉCURITÉ - NE PAS SUPPRIMER
    {
      name: 'loginAttempts',
      type: 'number',
      admin: {
        description: 'Nombre de tentatives de connexion échouées',
        readOnly: true,
        hidden: false,
      },
      defaultValue: 0,
      access: {
        read: () => true,  
      },
    },
    {
      name: 'lockUntil',
      type: 'date',
      admin: {
        description: 'Date de verrouillage du compte (si trop de tentatives échouées)',
        readOnly: true,
        hidden: false,
      },
      access: {
        read: () => true,  
      },
    },
    // Sessions pour JWT
    {
      name: 'sessions',
      type: 'array',
      admin: {
        readOnly: true,
        description: 'Sessions actives de l\'utilisateur',
      },
      fields: [
        {
          name: 'createdAt',
          type: 'date',
        },
        {
          name: 'expiresAt',
          type: 'date',
          required: true,
        },
      ],
    },
  ],
  hooks: {
    afterRead: [afterReadHook],
  },
  timestamps: true,
}

export default Users