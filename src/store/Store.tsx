// Estado do app salvo no celular (AsyncStorage): decks, anotações, traduções e ajustes.

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  allowsAnyNumber,
  imagesOf,
  isBasicLand,
  manaCostOf,
  oracleIdOf,
  ScryCard,
  typeLineOf,
} from '../api/scryfall';
import { setTranslatorEmail, Translation } from '../api/translate';

export type DeckCard = {
  id: string;
  oracleId: string;
  name: string;
  typeLine: string;
  manaCost: string;
  cmc: number;
  colorIdentity: string[];
  image?: string;
  art?: string;
  legal: boolean;
  anyNumber: boolean;
  basic: boolean;
  qty: number;
};

export type Deck = {
  id: string;
  name: string;
  commanders: DeckCard[];
  cards: DeckCard[];
  strategy: string;
  createdAt: number;
  updatedAt: number;
};

export type Note = {
  oracleId: string;
  cardId: string;
  name: string;
  image?: string;
  text: string;
  updatedAt: number;
};

export type Settings = { translatorEmail: string };

type Data = {
  decks: Record<string, Deck>;
  notes: Record<string, Note>;
  translations: Record<string, Translation>;
  settings: Settings;
};

const KEYS = {
  decks: 'grimorio:decks',
  notes: 'grimorio:notes',
  translations: 'grimorio:translations',
  settings: 'grimorio:settings',
} as const;

export function toDeckCard(card: ScryCard, qty = 1): DeckCard {
  const typeLine = typeLineOf(card);
  return {
    id: card.id,
    oracleId: oracleIdOf(card),
    name: card.name,
    typeLine,
    manaCost: manaCostOf(card),
    cmc: card.cmc ?? 0,
    colorIdentity: card.color_identity ?? [],
    image: imagesOf(card, 'normal')[0],
    art: imagesOf(card, 'art_crop')[0],
    legal: card.legalities?.commander === 'legal',
    anyNumber: allowsAnyNumber(card),
    basic: isBasicLand({ type_line: typeLine }),
    qty,
  };
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

type StoreValue = Data & {
  ready: boolean;
  createDeck: (name: string) => string;
  renameDeck: (deckId: string, name: string) => void;
  deleteDeck: (deckId: string) => void;
  setStrategy: (deckId: string, text: string) => void;
  addCommander: (deckId: string, card: ScryCard) => string | null;
  removeCommander: (deckId: string, oracleId: string) => void;
  addCard: (deckId: string, card: ScryCard, qty?: number) => void;
  addDeckCards: (deckId: string, cards: DeckCard[], commanders: DeckCard[]) => void;
  setQty: (deckId: string, oracleId: string, qty: number) => void;
  setNote: (card: { oracleId: string; cardId: string; name: string; image?: string }, text: string) => void;
  saveTranslation: (t: Translation) => void;
  setSettings: (s: Partial<Settings>) => void;
  exportBackup: () => string;
  importBackup: (json: string) => void;
};

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<Data>({
    decks: {},
    notes: {},
    translations: {},
    settings: { translatorEmail: '' },
  });

  // carregar
  useEffect(() => {
    (async () => {
      try {
        const entries = await AsyncStorage.multiGet(Object.values(KEYS));
        const map = Object.fromEntries(entries);
        const parse = <T,>(k: string, fallback: T): T => {
          try {
            return map[k] ? (JSON.parse(map[k]!) as T) : fallback;
          } catch {
            return fallback;
          }
        };
        const settings = parse<Settings>(KEYS.settings, { translatorEmail: '' });
        setTranslatorEmail(settings.translatorEmail);
        setData({
          decks: parse(KEYS.decks, {}),
          notes: parse(KEYS.notes, {}),
          translations: parse(KEYS.translations, {}),
          settings,
        });
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // salvar com atraso (evita gravar a cada letra digitada)
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const prev = useRef<Data | null>(null);
  useEffect(() => {
    if (!ready) return;
    const before = prev.current;
    prev.current = data;
    (Object.keys(KEYS) as (keyof Data)[]).forEach((k) => {
      if (before && before[k] === data[k]) return;
      clearTimeout(timers.current[k]);
      timers.current[k] = setTimeout(() => {
        AsyncStorage.setItem(KEYS[k], JSON.stringify(data[k])).catch(() => undefined);
      }, 400);
    });
  }, [data, ready]);

  const updateDeck = useCallback((deckId: string, fn: (d: Deck) => Deck) => {
    setData((s) => {
      const deck = s.decks[deckId];
      if (!deck) return s;
      return { ...s, decks: { ...s.decks, [deckId]: { ...fn(deck), updatedAt: Date.now() } } };
    });
  }, []);

  const createDeck = useCallback((name: string) => {
    const id = newId();
    const now = Date.now();
    setData((s) => ({
      ...s,
      decks: {
        ...s.decks,
        [id]: { id, name: name.trim() || 'Novo deck', commanders: [], cards: [], strategy: '', createdAt: now, updatedAt: now },
      },
    }));
    return id;
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ...data,
      ready,
      createDeck,
      renameDeck: (deckId, name) => updateDeck(deckId, (d) => ({ ...d, name })),
      deleteDeck: (deckId) =>
        setData((s) => {
          const decks = { ...s.decks };
          delete decks[deckId];
          return { ...s, decks };
        }),
      setStrategy: (deckId, text) => updateDeck(deckId, (d) => ({ ...d, strategy: text })),
      addCommander: (deckId, card) => {
        const deck = data.decks[deckId];
        // (o deck pode ter acabado de ser criado e ainda não estar em `data`)
        if (deck && deck.commanders.length >= 2) return 'O deck já tem dois comandantes. Remova um antes.';
        const dc = toDeckCard(card);
        updateDeck(deckId, (d) => ({
          ...d,
          commanders: [...d.commanders.filter((c) => c.oracleId !== dc.oracleId), dc],
          cards: d.cards.filter((c) => c.oracleId !== dc.oracleId),
        }));
        return null;
      },
      removeCommander: (deckId, oracleId) =>
        updateDeck(deckId, (d) => ({ ...d, commanders: d.commanders.filter((c) => c.oracleId !== oracleId) })),
      addCard: (deckId, card, qty = 1) => {
        const dc = toDeckCard(card, qty);
        updateDeck(deckId, (d) => {
          const existing = d.cards.find((c) => c.oracleId === dc.oracleId);
          if (existing) {
            return {
              ...d,
              cards: d.cards.map((c) => (c.oracleId === dc.oracleId ? { ...c, qty: c.qty + qty } : c)),
            };
          }
          return { ...d, cards: [...d.cards, dc] };
        });
      },
      addDeckCards: (deckId, cards, commanders) =>
        updateDeck(deckId, (d) => {
          const merged = [...d.cards];
          for (const c of cards) {
            const i = merged.findIndex((m) => m.oracleId === c.oracleId);
            if (i >= 0) merged[i] = { ...merged[i], qty: merged[i].qty + c.qty };
            else merged.push(c);
          }
          const cmdrs = [...d.commanders, ...commanders].slice(0, 2);
          return { ...d, commanders: cmdrs, cards: merged };
        }),
      setQty: (deckId, oracleId, qty) =>
        updateDeck(deckId, (d) => ({
          ...d,
          cards:
            qty <= 0
              ? d.cards.filter((c) => c.oracleId !== oracleId)
              : d.cards.map((c) => (c.oracleId === oracleId ? { ...c, qty } : c)),
        })),
      setNote: (card, text) =>
        setData((s) => {
          const notes = { ...s.notes };
          if (!text.trim()) delete notes[card.oracleId];
          else notes[card.oracleId] = { ...card, text, updatedAt: Date.now() };
          return { ...s, notes };
        }),
      saveTranslation: (t) =>
        setData((s) => ({ ...s, translations: { ...s.translations, [t.oracleId]: t } })),
      setSettings: (patch) =>
        setData((s) => {
          const settings = { ...s.settings, ...patch };
          setTranslatorEmail(settings.translatorEmail);
          return { ...s, settings };
        }),
      exportBackup: () =>
        JSON.stringify({ app: 'grimorio', version: 1, decks: data.decks, notes: data.notes, translations: data.translations }),
      importBackup: (json) => {
        const parsed = JSON.parse(json);
        if (parsed?.app !== 'grimorio') throw new Error('Esse texto não parece um backup do Grimório.');
        setData((s) => ({
          ...s,
          decks: { ...s.decks, ...(parsed.decks ?? {}) },
          notes: { ...s.notes, ...(parsed.notes ?? {}) },
          translations: { ...s.translations, ...(parsed.translations ?? {}) },
        }));
      },
    }),
    [data, ready, createDeck, updateDeck],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const v = useContext(StoreContext);
  if (!v) throw new Error('useStore fora do StoreProvider');
  return v;
}

export function deckCount(deck: Deck): number {
  return deck.commanders.length + deck.cards.reduce((n, c) => n + c.qty, 0);
}

export function deckIdentity(deck: Deck): string[] {
  const set = new Set<string>();
  deck.commanders.forEach((c) => c.colorIdentity.forEach((x) => set.add(x)));
  return ['W', 'U', 'B', 'R', 'G'].filter((c) => set.has(c));
}

/** Problemas de regra do formato Commander. */
export function deckProblems(deck: Deck): string[] {
  const out: string[] = [];
  const total = deckCount(deck);
  if (deck.commanders.length === 0) out.push('Escolha um comandante.');
  if (total !== 100) out.push(`O deck tem ${total} cards (Commander pede exatamente 100 contando o comandante).`);
  const identity = new Set(deckIdentity(deck));
  if (deck.commanders.length > 0) {
    const off = deck.cards.filter((c) => c.colorIdentity.some((x) => !identity.has(x)));
    if (off.length) out.push(`Fora da identidade de cor: ${off.map((c) => c.name).join(', ')}`);
  }
  const dupes = deck.cards.filter((c) => c.qty > 1 && !c.basic && !c.anyNumber);
  if (dupes.length) out.push(`Mais de uma cópia: ${dupes.map((c) => c.name).join(', ')}`);
  const illegal = [...deck.commanders, ...deck.cards].filter((c) => !c.legal);
  if (illegal.length) out.push(`Banidas/ilegais no Commander: ${illegal.map((c) => c.name).join(', ')}`);
  return out;
}
