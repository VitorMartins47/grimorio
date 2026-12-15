import { Image } from 'expo-image';
import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ColorPips, ManaCost } from '../components/Mana';
import { Button, Muted, Segmented } from '../components/UI';
import type { RootScreen } from '../navigation/types';
import { Deck, DeckCard, deckCount, deckIdentity, deckProblems, useStore } from '../store/Store';
import { colors } from '../theme';

type Tab = 'cartas' | 'stats' | 'estrategia';

const GROUPS: { key: string; label: string; test: (t: string) => boolean }[] = [
  { key: 'creature', label: 'Criaturas', test: (t) => /\bCreature\b/.test(t) },
  { key: 'planeswalker', label: 'Planeswalkers', test: (t) => /\bPlaneswalker\b/.test(t) },
  { key: 'instant', label: 'Mágicas Instantâneas', test: (t) => /\bInstant\b/.test(t) },
  { key: 'sorcery', label: 'Feitiços', test: (t) => /\bSorcery\b/.test(t) },
  { key: 'artifact', label: 'Artefatos', test: (t) => /\bArtifact\b/.test(t) },
  { key: 'enchantment', label: 'Encantamentos', test: (t) => /\bEnchantment\b/.test(t) },
  { key: 'battle', label: 'Batalhas', test: (t) => /\bBattle\b/.test(t) },
  { key: 'land', label: 'Terrenos', test: (t) => /\bLand\b/.test(t) },
];

function groupOf(c: DeckCard): string {
  const front = c.typeLine.split(' // ')[0];
  return GROUPS.find((g) => g.test(front))?.key ?? 'other';
}

export function DeckScreen({ route, navigation }: RootScreen<'Deck'>) {
  const { deckId } = route.params;
  const store = useStore();
  const deck = store.decks[deckId];
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('cartas');
  const [editingName, setEditingName] = useState(false);

  useEffect(() => {
    if (deck) navigation.setOptions({ title: deck.name });
  }, [deck?.name, navigation]);

  if (!deck) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, padding: 20 }}>
        <Muted>Deck não encontrado.</Muted>
      </View>
    );
  }

  const problems = deckProblems(deck);
  const ptName = (c: DeckCard) => store.translations[c.oracleId]?.faces[0]?.name ?? c.name;

  const exportList = () => {
    const lines = [
      ...(deck.commanders.length ? ['Commander', ...deck.commanders.map((c) => `1 ${c.name}`), '', 'Deck'] : []),
      ...deck.cards.map((c) => `${c.qty} ${c.name}`),
    ];
    Share.share({ title: deck.name, message: lines.join('\n') });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 110 }}>
        {/* comandantes */}
        {deck.commanders.length ? (
          <View style={{ flexDirection: 'row' }}>
            {deck.commanders.map((c) => (
              <Pressable key={c.oracleId} style={{ flex: 1 }} onPress={() => navigation.push('Card', { id: c.id })}>
                <Image source={{ uri: c.art ?? c.image }} style={styles.art} contentFit="cover" cachePolicy="disk" />
              </Pressable>
            ))}
          </View>
        ) : null}

        <View style={{ padding: 16, gap: 14 }}>
          {editingName ? (
            <TextInput
              value={deck.name}
              onChangeText={(t) => store.renameDeck(deck.id, t)}
              onBlur={() => setEditingName(false)}
              autoFocus
              style={styles.nameInput}
            />
          ) : (
            <Pressable onPress={() => setEditingName(true)} style={styles.nameRow}>
              <Text style={styles.name}>{deck.name}</Text>
              <Text style={{ color: colors.muted }}>✎</Text>
            </Pressable>
          )}

          <View style={styles.summary}>
            <ColorPips colorsList={deckIdentity(deck)} size={18} />
            <Text style={{ color: deckCount(deck) === 100 ? colors.green : colors.text, fontWeight: '800', fontSize: 16 }}>
              {deckCount(deck)}/100
            </Text>
          </View>

          {/* lista de comandantes */}
          <View style={{ gap: 6 }}>
            <Text style={styles.section}>Comandante</Text>
            {deck.commanders.map((c) => (
              <View key={c.oracleId} style={styles.cardRow}>
                <Pressable style={{ flex: 1 }} onPress={() => navigation.push('Card', { id: c.id })}>
                  <Text style={styles.cardName}>{ptName(c)}</Text>
                </Pressable>
                <ManaCost cost={c.manaCost} size={16} />
                <Pressable
                  hitSlop={8}
                  onPress={() =>
                    Alert.alert('Remover comandante', `Remover ${c.name}?`, [
                      { text: 'Cancelar', style: 'cancel' },
                      { text: 'Remover', style: 'destructive', onPress: () => store.removeCommander(deck.id, c.oracleId) },
                    ])
                  }
                >
                  <Text style={{ color: colors.red, fontSize: 18, marginLeft: 8 }}>✕</Text>
                </Pressable>
              </View>
            ))}
            {deck.commanders.length < 2 ? (
              <Button
                label={deck.commanders.length ? '+ Segundo comandante (parceiro)' : '👑 Escolher comandante'}
                kind={deck.commanders.length ? 'ghost' : 'primary'}
                onPress={() => navigation.push('DeckSearch', { deckId: deck.id, mode: 'commander' })}
              />
            ) : null}
          </View>

          {problems.length ? (
            <View style={styles.problems}>
              {problems.map((p) => (
                <Text key={p} style={{ color: colors.amber }}>• {p}</Text>
              ))}
            </View>
          ) : deck.commanders.length ? (
            <Text style={{ color: colors.green, fontWeight: '700' }}>✓ Deck válido para Commander</Text>
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Importar lista" kind="ghost" style={{ flex: 1 }} onPress={() => navigation.push('Import', { deckId: deck.id })} />
            <Button label="Exportar" kind="ghost" style={{ flex: 1 }} onPress={exportList} />
          </View>

          <Segmented<Tab>
            value={tab}
            onChange={setTab}
            options={[
              { value: 'cartas', label: 'Cartas' },
              { value: 'stats', label: 'Estatísticas' },
              { value: 'estrategia', label: 'Estratégia' },
            ]}
          />

          {tab === 'cartas' && <CardList deck={deck} ptName={ptName} onOpen={(id) => navigation.push('Card', { id, deckId: deck.id })} />}
          {tab === 'stats' && <Stats deck={deck} />}
          {tab === 'estrategia' && (
            <View style={{ gap: 6 }}>
              <TextInput
                multiline
                value={deck.strategy}
                onChangeText={(t) => store.setStrategy(deck.id, t)}
                placeholder={'Como o deck ganha? Combos, jogadas-chave, o que mulligar…'}
                placeholderTextColor={colors.muted}
                style={styles.strategy}
                textAlignVertical="top"
              />
              <Muted>Salvo automaticamente.</Muted>
            </View>
          )}
        </View>
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + 10 }]}>
        <Button
          label="+ Adicionar cartas"
          style={{ flex: 1 }}
          onPress={() => navigation.push('DeckSearch', { deckId: deck.id, mode: 'cards' })}
        />
      </View>
    </View>
  );
}

function CardList({ deck, ptName, onOpen }: { deck: Deck; ptName: (c: DeckCard) => string; onOpen: (id: string) => void }) {
  const store = useStore();
  const grouped = useMemo(() => {
    const map: Record<string, DeckCard[]> = {};
    for (const c of deck.cards) (map[groupOf(c)] ??= []).push(c);
    Object.values(map).forEach((list) => list.sort((a, b) => a.cmc - b.cmc || a.name.localeCompare(b.name)));
    return [...GROUPS, { key: 'other', label: 'Outros' }]
      .filter((g) => map[g.key]?.length)
      .map((g) => ({ ...g, cards: map[g.key] }));
  }, [deck.cards]);

  if (!deck.cards.length) return <Muted>Nenhuma carta ainda. Toque em "+ Adicionar cartas".</Muted>;

  return (
    <View style={{ gap: 16 }}>
      {grouped.map((g) => (
        <View key={g.key} style={{ gap: 4 }}>
          <Text style={styles.section}>
            {g.label} ({g.cards.reduce((n, c) => n + c.qty, 0)})
          </Text>
          {g.cards.map((c) => (
            <View key={c.oracleId} style={styles.cardRow}>
              <Pressable style={{ flex: 1 }} onPress={() => onOpen(c.id)}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {c.qty > 1 ? `${c.qty}× ` : ''}
                  {ptName(c)}
                  {store.notes[c.oracleId] ? ' 📝' : ''}
                </Text>
              </Pressable>
              <ManaCost cost={c.manaCost} size={15} />
              <Pressable hitSlop={6} style={styles.qtyBtn} onPress={() => store.setQty(deck.id, c.oracleId, c.qty - 1)}>
                <Text style={styles.qtyText}>−</Text>
              </Pressable>
              {c.basic || c.anyNumber ? (
                <Pressable hitSlop={6} style={styles.qtyBtn} onPress={() => store.setQty(deck.id, c.oracleId, c.qty + 1)}>
                  <Text style={styles.qtyText}>+</Text>
                </Pressable>
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function Stats({ deck }: { deck: Deck }) {
  const all = [...deck.commanders, ...deck.cards];
  const nonLand = all.filter((c) => groupOf(c) !== 'land');
  const lands = all.filter((c) => groupOf(c) === 'land').reduce((n, c) => n + c.qty, 0);
  const curve = Array.from({ length: 8 }, () => 0);
  let mvSum = 0;
  let mvCount = 0;
  for (const c of nonLand) {
    curve[Math.min(7, Math.floor(c.cmc))] += c.qty;
    mvSum += c.cmc * c.qty;
    mvCount += c.qty;
  }
  const max = Math.max(1, ...curve);
  const pips: Record<string, number> = { W: 0, U: 0, B: 0, R: 0, G: 0 };
  for (const c of nonLand) for (const s of c.manaCost.match(/\{[^}]+\}/g) ?? []) {
    for (const k of Object.keys(pips)) if (s.includes(k)) pips[k] += c.qty;
  }

  return (
    <View style={{ gap: 18 }}>
      <View style={{ gap: 6 }}>
        <Text style={styles.section}>Curva de mana (sem terrenos)</Text>
        <View style={styles.chart}>
          {curve.map((n, i) => (
            <View key={i} style={styles.barCol}>
              <Text style={styles.barNum}>{n || ''}</Text>
              <View style={[styles.bar, { height: 4 + (n / max) * 110 }]} />
              <Text style={styles.barLabel}>{i === 7 ? '7+' : i}</Text>
            </View>
          ))}
        </View>
        <Muted>Valor de mana médio: {mvCount ? (mvSum / mvCount).toFixed(2) : '—'}</Muted>
      </View>

      <View style={{ gap: 6 }}>
        <Text style={styles.section}>Terrenos</Text>
        <Text style={{ color: colors.text, fontSize: 16 }}>{lands} terrenos</Text>
        <Muted>Referência comum no Commander: 35 a 38 terrenos, mais uns 10 de rampa de mana.</Muted>
      </View>

      <View style={{ gap: 6 }}>
        <Text style={styles.section}>Tipos</Text>
        {GROUPS.map((g) => {
          const n = all.filter((c) => groupOf(c) === g.key).reduce((s, c) => s + c.qty, 0);
          return n ? (
            <View key={g.key} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text }}>{g.label}</Text>
              <Text style={{ color: colors.text, fontWeight: '700' }}>{n}</Text>
            </View>
          ) : null;
        })}
      </View>

      <View style={{ gap: 6 }}>
        <Text style={styles.section}>Símbolos de mana nos custos</Text>
        <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
          {Object.entries(pips)
            .filter(([, n]) => n > 0)
            .map(([k, n]) => (
              <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <ColorPips colorsList={[k]} size={18} />
                <Text style={{ color: colors.text, fontWeight: '700' }}>{n}</Text>
              </View>
            ))}
        </View>
        <Muted>Ajuda a decidir quantos terrenos de cada cor colocar.</Muted>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  art: { width: '100%', height: 150 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { color: colors.text, fontSize: 24, fontWeight: '800' },
  nameInput: { color: colors.text, fontSize: 24, fontWeight: '800', borderBottomWidth: 1, borderColor: colors.gold, paddingVertical: 4 },
  summary: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  section: { color: colors.gold, fontWeight: '800', fontSize: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  cardName: { color: colors.text, fontSize: 15 },
  qtyBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  qtyText: { color: colors.text, fontSize: 18, lineHeight: 20 },
  problems: { backgroundColor: '#2e2618', borderRadius: 10, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.goldDark },
  strategy: { backgroundColor: colors.surface, color: colors.text, borderRadius: 10, padding: 12, fontSize: 16, minHeight: 200, borderWidth: 1, borderColor: colors.border },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 150, paddingTop: 10 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  bar: { width: '100%', backgroundColor: colors.gold, borderRadius: 4 },
  barNum: { color: colors.text, fontSize: 12 },
  barLabel: { color: colors.muted, fontSize: 12 },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 10, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row' },
});
