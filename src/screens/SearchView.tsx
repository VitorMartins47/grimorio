import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { fetchPage, oracleIdOf, ScryCard, searchCards } from '../api/scryfall';
import { CardRow } from '../components/CardRow';
import { ColorChips, FiltersSheet } from '../components/FiltersSheet';
import { ColorPips } from '../components/Mana';
import { Chip } from '../components/UI';
import type { RootParams } from '../navigation/types';
import { activeFilterCount, buildQuery, DEFAULT_FILTERS, EFFECTS, Filters, looksLikeSyntax } from '../search/query';
import { deckCount, deckIdentity, useStore } from '../store/Store';
import { colors } from '../theme';

type Props = { deckId?: string; mode?: 'commander' | 'cards' };

export function SearchView({ deckId, mode }: Props) {
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const store = useStore();
  const deck = deckId ? store.decks[deckId] : undefined;
  const pickCommander = mode === 'commander';
  const identity = deck && !pickCommander && deck.commanders.length ? deckIdentity(deck) : undefined;

  const [text, setText] = useState('');
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
  const [sheet, setSheet] = useState(false);
  const [cards, setCards] = useState<ScryCard[]>([]);
  const [total, setTotal] = useState(0);
  const [next, setNext] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ptFallback, setPtFallback] = useState(false);
  const reqId = useRef(0);

  const query = useMemo(
    () => buildQuery(text, filters, { identity, pickCommander }),
    [text, filters, identity?.join(''), pickCommander],
  );
  const hasInput = text.trim().length > 0 || activeFilterCount(filters) > 0 || !!deckId;

  useEffect(() => {
    if (!hasInput) {
      setCards([]);
      setTotal(0);
      setError(null);
      return;
    }
    const id = ++reqId.current;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      setPtFallback(false);
      try {
        let page = await searchCards(query, { order: filters.order });
        // nada em inglês? tenta pelo nome em português
        if (page.total === 0 && text.trim() && !looksLikeSyntax(text)) {
          const ptPage = await searchCards(`${query} lang:pt`, { order: filters.order, includeMultilingual: true });
          if (ptPage.total > 0) {
            page = ptPage;
            if (id === reqId.current) setPtFallback(true);
          }
        }
        if (id !== reqId.current) return;
        setCards(page.cards);
        setTotal(page.total);
        setNext(page.hasMore ? page.nextPage : undefined);
      } catch (e) {
        if (id !== reqId.current) return;
        setError(e instanceof Error ? e.message : 'Erro na busca');
        setCards([]);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [query, filters.order, hasInput]);

  const loadMore = async () => {
    if (!next || loadingMore || loading) return;
    const id = reqId.current;
    setLoadingMore(true);
    try {
      const page = await fetchPage(next);
      if (id !== reqId.current) return;
      setCards((c) => [...c, ...page.cards]);
      setNext(page.hasMore ? page.nextPage : undefined);
    } catch {
      /* ignora; o usuário pode rolar de novo */
    } finally {
      setLoadingMore(false);
    }
  };

  const qtyInDeck = (card: ScryCard) => deck?.cards.find((c) => c.oracleId === oracleIdOf(card))?.qty ?? 0;

  const renderRight = (card: ScryCard) => {
    if (!deck) return null;
    if (pickCommander) {
      return (
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            const err = store.addCommander(deck.id, card);
            if (err) Alert.alert('Comandante', err);
            else nav.goBack();
          }}
        >
          <Text style={styles.addText}>Escolher</Text>
        </Pressable>
      );
    }
    const q = qtyInDeck(card);
    return (
      <Pressable style={[styles.addBtn, q > 0 && styles.addBtnIn]} onPress={() => store.addCard(deck.id, card)} hitSlop={6}>
        <Text style={[styles.addText, q > 0 && { color: colors.bg }]}>{q > 0 ? `✓ ${q}` : '+'}</Text>
      </Pressable>
    );
  };

  const filterCount = activeFilterCount(filters);

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Text style={{ fontSize: 16 }}>🔎</Text>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={pickCommander ? 'Buscar comandante…' : 'Nome da carta (inglês ou português)…'}
          placeholderTextColor={colors.muted}
          style={styles.input}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {text ? (
          <Pressable onPress={() => setText('')} hitSlop={8}>
            <Text style={{ color: colors.muted, fontSize: 18 }}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filterBar}>
        <ColorChips value={filters.colors} onChange={(v) => setFilters({ ...filters, colors: v })} />
        <Chip label={filterCount ? `Filtros (${filterCount})` : 'Filtros'} active={filterCount > 0} onPress={() => setSheet(true)} />
      </View>

      {deck && !pickCommander ? (
        <View style={styles.deckBanner}>
          <Text style={styles.deckBannerText} numberOfLines={1}>
            {deck.name} · {deckCount(deck)}/100
          </Text>
          {identity ? <ColorPips colorsList={identity} /> : <Text style={styles.muted}>sem comandante: sem filtro de cor</Text>}
        </View>
      ) : null}

      {!hasInput ? (
        <Tips onPick={(q) => setText(q)} onEffect={(k) => setFilters({ ...filters, effects: [k] })} />
      ) : (
        <FlatList
          data={cards}
          keyExtractor={(c) => c.id}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          onEndReached={loadMore}
          onEndReachedThreshold={0.6}
          ListHeaderComponent={
            <View style={{ paddingHorizontal: 12, paddingVertical: 6 }}>
              {loading ? (
                <ActivityIndicator color={colors.gold} />
              ) : error ? (
                <Text style={{ color: colors.red }}>{error}</Text>
              ) : (
                <Text style={styles.muted}>
                  {total} {total === 1 ? 'carta' : 'cartas'}
                  {ptFallback ? ' · encontradas pelo nome em português' : ''}
                </Text>
              )}
            </View>
          }
          ListFooterComponent={loadingMore ? <ActivityIndicator style={{ margin: 16 }} color={colors.gold} /> : undefined}
          renderItem={({ item }) => (
            <CardRow card={item} onPress={() => nav.push('Card', { id: item.id, deckId })} right={renderRight(item)} />
          )}
        />
      )}

      <FiltersSheet visible={sheet} onClose={() => setSheet(false)} filters={filters} onChange={setFilters} deckMode={!!deckId} />
    </View>
  );
}

function Tips({ onPick, onEffect }: { onPick: (q: string) => void; onEffect: (k: string) => void }) {
  return (
    <View style={{ padding: 16, gap: 14 }}>
      <Text style={styles.tipTitle}>Comece digitando o nome de uma carta</Text>
      <Text style={styles.muted}>Funciona com nomes em inglês e em português. Ou procure por função:</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EFFECTS.slice(0, 8).map((e) => (
          <Chip key={e.key} label={e.label} onPress={() => onEffect(e.key)} />
        ))}
      </View>
      <Text style={[styles.muted, { marginTop: 8 }]}>Busca avançada (sintaxe da Scryfall) também funciona:</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {['t:dragon id<=rg', 'o:"draw a card" mv<=2', 'is:commander id=wub', 't:elf t:legendary'].map((q) => (
          <Chip key={q} label={q} onPress={() => onPick(q)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    margin: 12,
    marginBottom: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  input: { flex: 1, color: colors.text, fontSize: 16, paddingVertical: 12 },
  filterBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 10, paddingBottom: 6 },
  deckBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 4,
    padding: 8,
    borderRadius: 8,
    backgroundColor: colors.surface2,
  },
  deckBannerText: { color: colors.gold, fontWeight: '700', flexShrink: 1 },
  muted: { color: colors.muted, fontSize: 13 },
  addBtn: {
    minWidth: 44,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnIn: { backgroundColor: colors.gold },
  addText: { color: colors.gold, fontWeight: '800', fontSize: 16 },
  tipTitle: { color: colors.text, fontSize: 18, fontWeight: '700' },
});
