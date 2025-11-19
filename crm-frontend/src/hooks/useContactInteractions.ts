import { useState, useCallback } from 'react';
import type { Interaction } from '../types';
import { contactService } from '../services/contactService';

interface UseContactInteractionsOptions {
  initialInteractions?: Interaction[];
  contactId: string;
  onError?: (error: Error) => void;
  onSuccess?: (message: string) => void;
}

interface UseContactInteractionsReturn {
  interactions: Interaction[];
  isLoading: boolean;
  error: string | null;
  addInteraction: (interaction: Interaction) => Promise<void>;
  deleteInteraction: (interactionId: string) => Promise<void>;
  updateInteraction: (interactionId: string, data: Partial<Interaction>) => Promise<void>;
  refetch: () => Promise<void>;
}

export const useContactInteractions = ({
  initialInteractions = [],
  contactId,
  onError,
  onSuccess,
}: UseContactInteractionsOptions): UseContactInteractionsReturn => {
  const [interactions, setInteractions] = useState<Interaction[]>(initialInteractions);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addInteraction = useCallback(
    async (newInteraction: Interaction) => {
      try {
        setError(null);
        setIsLoading(true);

        const updatedInteractions = [...interactions, newInteraction];
        setInteractions(updatedInteractions);

        const result = await contactService.addInteraction(contactId, newInteraction);
        setInteractions(result.interactions || updatedInteractions);
        onSuccess?.('Interaction ajoutée');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erreur';
        setError(errorMsg);
        onError?.(err instanceof Error ? err : new Error(errorMsg));
        setInteractions(initialInteractions);
      } finally {
        setIsLoading(false);
      }
    },
    [contactId, interactions, initialInteractions, onError, onSuccess]
  );

  const deleteInteraction = useCallback(
    async (interactionId: string) => {
      try {
        setError(null);
        setIsLoading(true);

        const updatedInteractions = interactions.filter((i) => i.id !== interactionId);
        setInteractions(updatedInteractions);

        const result = await contactService.deleteInteraction(contactId, interactionId);
        setInteractions(result.interactions || updatedInteractions);
        onSuccess?.('Interaction supprimée');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erreur';
        setError(errorMsg);
        onError?.(err instanceof Error ? err : new Error(errorMsg));
        setInteractions(initialInteractions);
      } finally {
        setIsLoading(false);
      }
    },
    [contactId, interactions, initialInteractions, onError, onSuccess]
  );

  const updateInteraction = useCallback(
    async (interactionId: string, updateData: Partial<Interaction>) => {
      try {
        setError(null);
        setIsLoading(true);

        const updatedInteractions = interactions.map((i) =>
          i.id === interactionId ? { ...i, ...updateData } : i
        );
        setInteractions(updatedInteractions);

        const result = await contactService.updateInteraction(contactId, interactionId, updateData);
        setInteractions(result.interactions || updatedInteractions);
        onSuccess?.('Interaction mise à jour');
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : 'Erreur';
        setError(errorMsg);
        onError?.(err instanceof Error ? err : new Error(errorMsg));
        setInteractions(initialInteractions);
      } finally {
        setIsLoading(false);
      }
    },
    [contactId, interactions, initialInteractions, onError, onSuccess]
  );

  const refetch = useCallback(async () => {
    try {
      setIsLoading(true);
      const contact = await contactService.getContactById(contactId);
      setInteractions(contact.interactions || []);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erreur';
      setError(errorMsg);
      onError?.(err instanceof Error ? err : new Error(errorMsg));
    } finally {
      setIsLoading(false);
    }
  }, [contactId, onError]);

  return {
    interactions,
    isLoading,
    error,
    addInteraction,
    deleteInteraction,
    updateInteraction,
    refetch,
  };
};