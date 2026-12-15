import { useCallback, useEffect, useState } from 'react';
import { oracleIdOf, ScryCard } from '../api/scryfall';
import { buildTranslation, Translation } from '../api/translate';
import { useStore } from './Store';

// evita traduzir a mesma carta duas vezes ao mesmo tempo
const inFlight = new Map<string, Promise<Translation>>();

export function useCardTranslation(card: ScryCard | null) {
  const { translations, saveTranslation, ready } = useStore();
  const oracleId = card ? oracleIdOf(card) : null;
  const cached = oracleId ? translations[oracleId] : undefined;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(
    async (force = false) => {
      if (!card || !oracleId) return;
      if (!force && translations[oracleId]) return;
      setLoading(true);
      setError(null);
      try {
        let p = inFlight.get(oracleId);
        if (!p || force) {
          p = buildTranslation(card);
          inFlight.set(oracleId, p);
        }
        const t = await p;
        saveTranslation(t);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Não foi possível traduzir agora.');
      } finally {
        inFlight.delete(oracleId);
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [card?.id, oracleId, !!translations[oracleId ?? '']],
  );

  useEffect(() => {
    if (ready && card && !cached) run();
  }, [ready, card?.id, cached, run]);

  const saveManual = useCallback(
    (faces: Translation['faces']) => {
      if (!oracleId) return;
      saveTranslation({ ...(cached ?? { oracleId }), oracleId, faces, source: 'manual', updatedAt: Date.now() });
    },
    [cached, oracleId, saveTranslation],
  );

  return { translation: cached, loading, error, retranslate: () => run(true), saveManual };
}
