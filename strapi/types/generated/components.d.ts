import type { Schema, Struct } from '@strapi/strapi';

export interface ContactContactInteraction extends Struct.ComponentSchema {
  collectionName: 'components_contact_contact_interactions';
  info: {
    displayName: 'contact.interaction';
  };
  attributes: {
    attachments: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios',
      true
    >;
    date: Schema.Attribute.DateTime;
    notes: Schema.Attribute.Text;
    type: Schema.Attribute.Enumeration<
      ['call', 'meeting', 'email', 'encrypted', 'other']
    >;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'contact.contact-interaction': ContactContactInteraction;
    }
  }
}
