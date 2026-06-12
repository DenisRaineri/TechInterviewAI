'use client';

import { useCallback, useEffect, useState } from 'react';

interface UserProfile {
  userId: string;
  email: string;
  name: string;
  preferences: {
    defaultSeniority: string;
    language: string;
  };
  stats: {
    totalInterviews: number;
    averageScore: number;
    lastInterviewAt?: string;
  };
}

interface UseAuthReturn {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/me');
      const result = await response.json();

      if (!result.success) {
        setUser(null);
        setError(result.error?.message ?? 'Não autenticado');
        return;
      }

      setUser(result.data);
    } catch {
      setUser(null);
      setError('Erro ao carregar perfil');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { user, loading, error, refresh };
}
