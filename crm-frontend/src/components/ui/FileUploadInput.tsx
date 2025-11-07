import React, { useRef, useState } from 'react';
import { Upload, X, File } from 'lucide-react';

interface FileUploadInputProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  maxFiles?: number;
  maxSize?: number; // en bytes (ex: 5 * 1024 * 1024 pour 5MB)
}

export const FileUploadInput: React.FC<FileUploadInputProps> = ({
  files,
  onFilesChange,
  maxFiles = 5,
  maxSize = 10 * 1024 * 1024, // 10MB par défaut
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateFiles = (newFiles: FileList) => {
    const fileArray = Array.from(newFiles);
    
    // Vérifier le nombre de fichiers
    if (files.length + fileArray.length > maxFiles) {
      setError(`Maximum ${maxFiles} fichiers autorisés`);
      return [];
    }

    // Vérifier la taille
    const validFiles = fileArray.filter((file) => {
      if (file.size > maxSize) {
        setError(`${file.name} dépasse la taille maximale (${maxSize / 1024 / 1024}MB)`);
        return false;
      }
      return true;
    });

    setError(null);
    return validFiles;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const validFiles = validateFiles(e.target.files);
      onFilesChange([...files, ...validFiles]);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files) {
      const validFiles = validateFiles(e.dataTransfer.files);
      onFilesChange([...files, ...validFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    onFilesChange(files.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Zone de drop */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        style={{
          padding: '2rem',
          border: `2px dashed ${dragActive ? 'var(--color-primary-500)' : 'var(--color-neutral-300)'}`,
          borderRadius: 'var(--radius-xl)',
          backgroundColor: dragActive ? 'var(--color-primary-50)' : 'var(--color-neutral-50)',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1rem',
          transition: 'all 0.2s',
        }}
      >
        <Upload
          className="w-8 h-8"
          style={{ color: 'var(--color-primary-500)' }}
        />
        <div style={{ textAlign: 'center' }}>
          <p
            style={{
              fontSize: '1rem',
              fontWeight: '600',
              color: 'var(--color-dark)',
              margin: 0,
            }}
          >
            Déposez vos fichiers ici
          </p>
          <p
            style={{
              fontSize: '0.875rem',
              color: 'var(--color-neutral-600)',
              margin: '0.5rem 0 0 0',
            }}
          >
            ou cliquez pour sélectionner ({files.length}/{maxFiles})
          </p>
        </div>
      </div>

      {/* Input caché */}
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        accept="*"
      />

      {/* Message d'erreur */}
      {error && (
        <div
          style={{
            padding: '0.75rem 1rem',
            backgroundColor: '#ffebee',
            color: '#c62828',
            borderRadius: 'var(--radius-xl)',
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      {/* Liste des fichiers */}
      {files.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <p
            style={{
              fontSize: '0.875rem',
              fontWeight: '600',
              color: 'var(--color-neutral-700)',
              margin: 0,
            }}
          >
            Fichiers sélectionnés ({files.length})
          </p>
          {files.map((file, index) => (
            <div
              key={index}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem',
                backgroundColor: 'var(--color-neutral-50)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-neutral-200)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <File
                  className="w-4 h-4"
                  style={{ color: 'var(--color-neutral-600)', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <p
                    style={{
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      color: 'var(--color-dark)',
                      margin: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {file.name}
                  </p>
                  <p
                    style={{
                      fontSize: '0.75rem',
                      color: 'var(--color-neutral-600)',
                      margin: '0.25rem 0 0 0',
                    }}
                  >
                    {formatFileSize(file.size)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleRemoveFile(index)}
                style={{
                  padding: '0.5rem',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--color-neutral-600)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color = '#ef5350';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.color =
                    'var(--color-neutral-600)';
                }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};