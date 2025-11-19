import type { Schema, Struct } from '@strapi/strapi';

export interface InteractionInteraction extends Struct.ComponentSchema {
  collectionName: 'components_interaction_interactions';
  info: {
    displayName: 'Interaction';
  };
  attributes: {
    attachments: Schema.Attribute.Media<undefined, true>;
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
      'interaction.interaction': InteractionInteraction;
    }
  }
}
