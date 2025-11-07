import React, { useState } from 'react';
import { Trash2, Plus, Download } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { Interaction } from '../../types';
import { mediaService } from '../../services/mediaService';
import { FileUploadInput } from '../ui/FileUploadInput';

interface ContactTimelineProps {
  interactions: Interaction[];
  onAddInteraction: (interaction: Interaction) => Promise<void>;
  onDeleteInteraction: (id: string) => Promise<void>;
  onUpdateInteraction: (id: string, data: Partial<Interaction>) => Promise<void>;
  contactId: string;
}

export const ContactTimeline: React.FC<ContactTimelineProps> = ({
  interactions,
  onAddInteraction,
  onDeleteInteraction,
  onUpdateInteraction,
  contactId,
}) => {
  const [isAddingInteraction, setIsAddingInteraction] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [formData, setFormData] = useState({
    type: 'email' as const,
    date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const interactionTypes = [
    { value: 'call', label: '☎️ Appel' },
    { value: 'meeting', label: '👥 Réunion' },
    { value: 'email', label: '📧 Email' },
    { value: 'encrypted', label: '🔒 Chiffré' },
    { value: 'other', label: '📝 Autre' },
  ];

  const handleAddInteraction = async () => {
    if (!formData.notes.trim()) {
      alert('Veuillez entrer une note');
      return;
    }

    try {
      setIsLoading(true);
      let attachments: any[] = [];

      // 1️⃣ Upload les fichiers si y en a
      if (selectedFiles.length > 0) {
        setUploadProgress(0);
        console.log('📤 Upload de', selectedFiles.length, 'fichiers');
        
        attachments = await mediaService.uploadMultiple(
          selectedFiles,
          `Interaction - ${new Date().toLocaleDateString()}`
        );
        
        setUploadProgress(100);
        console.log('✅ Fichiers uploadés:', attachments);
      }

      // 2️⃣ Crée l'interaction avec les fichiers
      const newInteraction: Interaction = {
        id: Date.now().toString(),
        date: new Date(formData.date).toISOString(),
        type: formData.type,
        notes: formData.notes,
        attachments: attachments,  // ✅ Ajouter les fichiers
      };

      console.log('📝 Création interaction avec attachments:', newInteraction);
      await onAddInteraction(newInteraction);

      // 3️⃣ Réinitialiser le formulaire
      setFormData({
        type: 'email',
        date: new Date().toISOString().split('T')[0],
        notes: '',
      });
      setSelectedFiles([]);
      setUploadProgress(0);
      setIsAddingInteraction(false);
    } catch (error) {
      console.error('Erreur lors de l\'ajout de l\'interaction:', error);
      alert('Erreur lors de l\'ajout de l\'interaction');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteInteraction = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette interaction ?')) {
      return;
    }

    try {
      setIsLoading(true);
      await onDeleteInteraction(id);
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'interaction:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getTypeIcon = (type: string) => {
    const icons: Record<string, string> = {
      call: '☎️',
      meeting: '👥',
      email: '📧',
      encrypted: '🔒',
      other: '📝',
    };
    return icons[type] || '📝';
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      call: 'Appel',
      meeting: 'Réunion',
      email: 'Email',
      encrypted: 'Chiffré',
      other: 'Autre',
    };
    return labels[type] || type;
  };

  const sortedInteractions = [...interactions].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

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

          {/* Upload des fichiers */}
          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--color-neutral-700)', marginBottom: '0.5rem', display: 'block' }}>
              Fichiers (optionnel)
            </label>
            <FileUploadInput
              files={selectedFiles}
              onFilesChange={setSelectedFiles}
              maxFiles={5}
              maxSize={10 * 1024 * 1024}
            />
          </div>

          {/* Barre de progression */}
          {uploadProgress > 0 && uploadProgress < 100 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div
                style={{
                  height: '4px',
                  backgroundColor: 'var(--color-neutral-200)',
                  borderRadius: 'var(--radius-xl)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    backgroundColor: 'var(--color-primary-500)',
                    width: `${uploadProgress}%`,
                    transition: 'width 0.3s',
                  }}
                />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--color-neutral-600)', margin: 0 }}>
                Upload en cours... {uploadProgress}%
              </p>
            </div>
          )}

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
              disabled={isLoading}
              style={{
                padding: '0.625rem 1rem',
                backgroundColor: 'var(--color-primary-500)',
                color: 'var(--color-dark)',
                border: 'none',
                borderRadius: 'var(--radius-xl)',
                fontWeight: '600',
                cursor: isLoading ? 'not-allowed' : 'pointer',
                opacity: isLoading ? 0.6 : 1,
              }}
            >
              {isLoading ? 'Upload...' : 'Ajouter'}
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
            Aucune interaction enregistrée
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
                      {format(new Date(interaction.date), 'dd MMM yyyy à HH:mm', { locale: fr })}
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

              {/* Fichiers attachés */}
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
                    📎 Fichiers attachés ({interaction.attachments.length})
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