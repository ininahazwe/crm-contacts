import React, { useState } from 'react';
import { X, Lock, AlertTriangle } from 'lucide-react';

interface LockUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  onConfirm: (durationDays: number, reason: string) => void;
}

/**
 * Modal de confirmation pour bloquer un utilisateur
 * Permet de spécifier la durée et la raison du blocage
 */
export const LockUserModal: React.FC<LockUserModalProps> = ({
  isOpen,
  onClose,
  userEmail,
  onConfirm,
}) => {
  const [duration, setDuration] = useState<number>(30);
  const [reason, setReason] = useState<string>('');
  const [customDuration, setCustomDuration] = useState<string>('');
  const [useCustom, setUseCustom] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalDuration = useCustom 
      ? parseInt(customDuration) 
      : duration;
    
    if (isNaN(finalDuration) || finalDuration < 1) {
      alert('Durée invalide');
      return;
    }
    
    onConfirm(finalDuration, reason);
    handleClose();
  };

  const handleClose = () => {
    setDuration(30);
    setReason('');
    setCustomDuration('');
    setUseCustom(false);
    onClose();
  };

  if (!isOpen) return null;

  const presetDurations = [
    { value: 1, label: '1 jour' },
    { value: 7, label: '7 jours' },
    { value: 30, label: '30 jours' },
    { value: 90, label: '90 jours' },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        onClick={handleClose}
      >
        {/* Modal */}
        <div
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b-2 border-[#f8f5f3]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <Lock className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-[#1e1e1e]">Bloquer l'utilisateur</h2>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-[#f8f5f3] rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            {/* Warning */}
            <div className="bg-orange-50 border-l-4 border-orange-500 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-orange-900">
                    Attention
                  </p>
                  <p className="text-sm text-orange-800 mt-1">
                    L'utilisateur <strong>{userEmail}</strong> ne pourra plus se connecter pendant la durée du blocage.
                  </p>
                </div>
              </div>
            </div>

            {/* Duration Selection */}
            <div>
              <label className="block text-sm font-medium text-[#1e1e1e] mb-3">
                Durée du blocage
              </label>
              
              {/* Preset Durations */}
              <div className="grid grid-cols-2 gap-2 mb-3">
                {presetDurations.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => {
                      setDuration(preset.value);
                      setUseCustom(false);
                    }}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      !useCustom && duration === preset.value
                        ? 'border-[#e1fdce] bg-[#e1fdce] text-[#1e1e1e] font-semibold'
                        : 'border-[#f8f5f3] hover:border-[#e1fdce] text-gray-700'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Custom Duration */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="useCustom"
                  checked={useCustom}
                  onChange={(e) => setUseCustom(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="useCustom" className="text-sm text-gray-700">
                  Durée personnalisée :
                </label>
                <input
                  type="number"
                  min="1"
                  max="365"
                  value={customDuration}
                  onChange={(e) => setCustomDuration(e.target.value)}
                  disabled={!useCustom}
                  placeholder="jours"
                  className="w-20 px-2 py-1 border-2 border-[#f8f5f3] rounded-lg disabled:opacity-50"
                />
                <span className="text-sm text-gray-600">jours</span>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label htmlFor="reason" className="block text-sm font-medium text-[#1e1e1e] mb-2">
                Raison du blocage (optionnel)
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Comportement suspect, violations répétées..."
                rows={3}
                className="w-full px-3 py-2 border-2 border-[#f8f5f3] rounded-lg focus:border-[#e1fdce] focus:outline-none resize-none"
              />
            </div>

            {/* Preview */}
            <div className="bg-[#f8f5f3] rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Aperçu :</p>
              <p className="text-sm font-medium text-[#1e1e1e]">
                Blocage jusqu'au{' '}
                {new Date(Date.now() + (useCustom ? parseInt(customDuration) || 0 : duration) * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 border-2 border-[#f8f5f3] text-[#1e1e1e] font-medium rounded-lg hover:bg-[#f8f5f3] transition-colors"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                Bloquer
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};