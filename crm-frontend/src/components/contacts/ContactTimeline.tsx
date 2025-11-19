import React, { useState } from 'react';
import { Trash2, Plus, Download } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Interaction } from '../../types';
import { useContactInteractions } from '../../hooks/useContactInteractions';
import { FileUploadInput } from '../ui/FileUploadInput';

interface ContactTimelineProps {
  initialInteractions?: Interaction[];
  contactId: string;
  onInteractionAdded?: (interaction: Interaction) => void;
  onInteractionDeleted?: (interactionId: string) => void;
}

export const ContactTimeline: React.FC<ContactTimelineProps> = ({
  initialInteractions = [],
  contactId,
  onInteractionAdded,
  onInteractionDeleted,
}) => {
  const [isAddingInteraction, setIsAddingInteraction] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formData, setFormData] = useState({
    type: 'email' as const,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  // 🎯 Utiliser le hook pour la gestion d'état
  const {
    interactions,
    isLoading,
    error: hookError,
    addInteraction,
    deleteInteraction,
    updateInteraction,
  } = useContactInteractions({
    initialInteractions,
    contactId,
    onSuccess: (message) => {
      console.log('✅ Succès:', message);
    },
    onError: (error) => {
      console.error('❌ Erreur:', error.message);
      alert(error.message);
    },
  });

  const interactionTypes = [
    { value: 'call', label: 'Appel' },
    { value: 'meeting', label:  'Réunion' },
    { value: 'email', label: 'Email' },
    { value: 'encrypted', label: 'Chiffres'},
    { value: 'other', label: 'Autre' },
  ];

  /**
   * Ajouter une interaction
   * Le hook gère la synchronisation avec le backend
   */
  const handleAddInteraction = async () => {
    if (!formData.notes.trim()) {
      alert('Veuillez entrer une note');
      return;
    }

    try {
      console.log('🟢 [ContactTimeline] handleAddInteraction: Création');

      // Créer l'interaction
      const newInteraction: Interaction = {
        id: Date.now().toString(),
        date: new Date(formData.date).toISOString(),
        type: formData.type as any,
        notes: formData.notes,
        attachments: [],
      };

      console.log('🟢 [ContactTimeline] Interaction créée:', newInteraction);

      // Le hook gère l'ajout (optimiste + backend + revalidation)
      await addInteraction(newInteraction);

      console.log('✅ [ContactTimeline] Interaction ajoutée avec succès');

      // Callback optionnel
      onInteractionAdded?.(newInteraction);

      // Réinitialiser le formulaire
      setFormData({
        type: 'email',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      setSelectedFiles([]);
      setUploadProgress(0);
      setIsAddingInteraction(false);
    } catch (error) {
      console.error('🔴 [ContactTimeline] Erreur lors de l\'ajout:', error);
      // Le hook gère déjà les erreurs via onError
    }
  };

  /**
   * Supprimer une interaction
   * Le hook gère la synchronisation avec le backend
   */
  const handleDeleteInteraction = async (id: string) => {
    if (!confirm('ÃŠtes-vous sÃ»r de vouloir supprimer cette interaction ?')) {
      return;
    }

    try {
      console.log('🟢 [ContactTimeline] handleDeleteInteraction:', id);

      // Le hook gère la suppression (optimiste + backend + revalidation)
      await deleteInteraction(id);

      console.log('✅ [ContactTimeline] Interaction supprimée avec succès');

      // Callback optionnel
      onInteractionDeleted?.(id);
    } catch (error) {
      console.error('🔴 [ContactTimeline] Erreur lors de la suppression:', error);
      // Le hook gère déjà les erreurs via onError
    }
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      call: '',
      meeting: '',
      email: '',
      encrypted: '',
      other: '',
    };
    return icons[type] || '';
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      call: 'Appel',
      meeting: 'Réunion',
      email: 'Email',
      encrypted: 'Chiffres',
      other: 'Autre',
    };
    return labels[type] || type;
  };

  const sortedInteractions = [...interactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  console.log('🟦 [ContactTimeline] Rendu avec interactions:', interactions);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid var(--color-neutral-100)',
          paddingBottom: '1rem',
        }}
      >
        <h3
          style={{
            fontSize: '1.125rem',
            fontWeight: '700',
            color: 'var(--color-dark)',
            margin: 0,
          }}
        >
          Interactions ({interactions.length})
        </h3>
        <button
          onClick={() => setIsAddingInteraction(!isAddingInteraction)}
          disabled={isLoading}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--color-primary-500)',
            color: 'var(--color-dark)',
            border: 'none',
            borderRadius: 'var(--radius-2xl)',
            fontWeight: '600',
            cursor: isLoading ? 'not-allowed' : 'pointer',
            fontSize: '0.875rem',
            opacity: isLoading ? 0.6 : 1,
            transition: 'all 0.2s',
          }}
        >
          <Plus className="w-4 h-4" />
          Ajouter
        </button>
      </div>

      {/* Erreur */}
      {hookError && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: '#ffebee',
            border: '2px solid #ef5350',
            color: '#c62828',
            borderRadius: 'var(--radius-xl)',
            fontSize: '0.875rem',
          }}
        >
          âš ï¸ {hookError}
        </div>
      )}

      {/* Formulaire d'ajout */}
      {isAddingInteraction && (
        <div
          style={{
            padding: '1rem',
            backgroundColor: 'var(--color-primary-50)',
            borderRadius: 'var(--radius-2xl)',
            border: '2px solid var(--color-primary-100)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          {/* Type et Date */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-neutral-700)' }}>
                Type
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value as any })
                }
                disabled={isLoading}
                style={{
                  width: '100%',
                  marginTop: '0.5rem',
                  padding: '0.625rem',
                  border: '2px solid var(--color-neutral-200)',
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: 'white',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.6 : 1,
                }}
              >
                {interactionTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-neutral-700)' }}>
                Date
              </label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                disabled={isLoading}
                style={{
                  width: '100%',
                  marginTop: '0.5rem',
                  padding: '0.625rem',
                  border: '2px solid var(--color-neutral-200)',
                  borderRadius: 'var(--radius-xl)',
                  backgroundColor: 'white',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.6 : 1,
                }}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-neutral-700)' }}>
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Décrivez l'interaction..."
              disabled={isLoading}
              style={{
                width: '100%',
                marginTop: '0.5rem',
                padding: '0.625rem',
                border: '2px solid var(--color-neutral-200)',
                borderRadius: 'var(--radius-xl)',
                minHeight: '80px',
                fontFamily: 'inherit',
                cursor: isLoading ? 'not-allowed' : 'text',
                opacity: isLoading ? 0.6 : 1,
              }}
            />
          </div>

          {/* Boutons */}
          <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
            <button
              onClick={() => {
                setIsAddingInteraction(false);
                setSelectedFiles([]);
              }}
              disabled={isLoading}
              style={{
                padding: '0.625rem 1rem',
                backgroundColor: 'var(--color-neutral-100)',
                color: 'var(--color-dark)',
                border: 'none',
                borderRadius: 'var(--radius-xl)',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              Annuler
            </button>
            <button
              onClick={handleAddInteraction}
              disabled={isLoading || !formData.notes.trim()}
              style={{
                padding: '0.625rem 1rem',
                backgroundColor: 'var(--color-primary-500)',
                color: 'var(--color-dark)',
                border: 'none',
                borderRadius: 'var(--radius-xl)',
                fontWeight: '600',
                cursor: isLoading || !formData.notes.trim() ? 'not-allowed' : 'pointer',
                opacity: isLoading || !formData.notes.trim() ? 0.6 : 1,
              }}
            >
              {isLoading ? 'Ajout en cours...' : 'Ajouter'}
            </button>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
        }}
      >
        {sortedInteractions.length === 0 ? (
          <p style={{ color: 'var(--color-neutral-600)', textAlign: 'center', padding: '2rem 0' }}>
            Aucune interaction enregistrÃ©e
          </p>
        ) : (
          sortedInteractions.map((interaction, index) => (
            <div
              key={interaction.id || index}
              style={{
                padding: '1rem',
                backgroundColor: 'var(--color-neutral-50)',
                borderLeft: '3px solid var(--color-primary-500)',
                borderRadius: 'var(--radius-xl)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
                opacity: isLoading ? 0.6 : 1,
                transition: 'all 0.2s',
              }}
            >
              {/* Header interaction */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <span style={{ fontSize: '1.25rem' }}>{getTypeIcon(interaction.type)}</span>
                    <span style={{ fontWeight: '600', color: 'var(--color-dark)' }}>
                      {getTypeLabel(interaction.type)}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-neutral-600)' }}>
                      {format(new Date(interaction.date), 'dd MMM yyyy Ã  HH:mm', { locale: fr })}
                    </span>
                  </div>
                  <p
                    style={{
                      color: 'var(--color-neutral-700)',
                      margin: 0,
                      fontSize: '0.875rem',
                      lineHeight: '1.5',
                      whiteSpace: 'pre-wrap',
                    }}
                  >
                    {interaction.notes}
                  </p>
                </div>

                {/* Bouton suppression */}
                <button
                  onClick={() => handleDeleteInteraction(interaction.id!)}
                  disabled={isLoading}
                  style={{
                    padding: '0.5rem',
                    backgroundColor: 'transparent',
                    border: 'none',
                    cursor: isLoading ? 'not-allowed' : 'pointer',
                    color: 'var(--color-neutral-600)',
                    transition: 'all 0.2s',
                    opacity: isLoading ? 0.5 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isLoading) {
                      (e.currentTarget as HTMLButtonElement).style.color = '#ef5350';
                    }
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-neutral-600)';
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Fichiers attachÃ©s */}
              {interaction.attachments && interaction.attachments.length > 0 && (
                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'var(--color-primary-50)',
                    borderRadius: 'var(--radius-xl)',
                    borderLeft: '2px solid var(--color-primary-300)',
                  }}
                >
                  <p style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--color-primary-800)', margin: '0 0 0.5rem 0' }}>
                    ðŸ"Ž Fichiers attachÃ©s ({interaction.attachments.length})
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {interaction.attachments.map((file, idx) => (
                      <a
                        key={idx}
                        href={file.url || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.5rem',
                          color: 'var(--color-primary-600)',
                          textDecoration: 'none',
                          fontSize: '0.875rem',
                          padding: '0.5rem 0.75rem',
                          backgroundColor: 'white',
                          borderRadius: 'var(--radius-xl)',
                          transition: 'all 0.2s',
                        }}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'var(--color-primary-100)';
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'white';
                        }}
                      >
                        <Download className="w-3 h-3" />
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {file.filename || 'Fichier'}
                        </span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};