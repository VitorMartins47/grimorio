import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { getCollection, ScryCard } from '../api/scryfall';
import { Button, Muted } from '../components/UI';
import type { RootScreen } from '../navigation/types';
import { DeckCard, toDeckCard, useStore } from '../store/Store';
import { colors } from '../theme';
import { parseList } from '../search/decklist';

export function ImportScreen({ route, navigation }: RootScreen<'Import'>) {
  const { deckId } = route.params;
  const store = useStore();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const run = async () => {
    const lines = parseList(text);
    if (!lines.length) return setResult('Nenhuma linha reconhecida.');
    setBusy(true);
    setResult(null);
    try {
      const unique = [...new Map(lines.map((l) => [l.name.toLowerCase(), l])).values()];
      const { found, notFound } = await getCollection(unique.map((l) => ({ name: l.name })));
      const byName = new Map<string, ScryCard>();
      for (const c of found) {
        byName.set(c.name.toLowerCase(), c);
        byName.set(c.name.split(' // ')[0].toLowerCase(), c);
      }
      const cards: DeckCard[] = [];
      const commanders: DeckCard[] = [];
      for (const l of lines) {
        const c = byName.get(l.name.toLowerCase());
        if (!c) continue;
        if (l.commander) commanders.push(toDeckCard(c));
        else cards.push(toDeckCard(c, l.qty));
      }
      store.addDeckCards(deckId, cards, commanders);
      const missing = notFound.map((n) => ('name' in n ? n.name : '')).filter(Boolean);
      setResult(
        `Importadas ${cards.reduce((n, c) => n + c.qty, 0)} cartas${commanders.length ? ` e ${commanders.length} comandante(s)` : ''}.` +
          (missing.length ? `\n\nNão encontradas (${missing.length}):\n${missing.join('\n')}` : ''),
      );
    } catch (e) {
      setResult(e instanceof Error ? e.message : 'Erro ao importar.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Muted>
        Cole uma lista exportada de sites como Moxfield, Archidekt ou EDHREC. Uma carta por linha, por exemplo "1 Sol Ring". Coloque
        os comandantes embaixo de uma linha "Commander". Os nomes precisam estar em inglês.
      </Muted>
      <TextInput
        multiline
        value={text}
        onChangeText={setText}
        placeholder={'Commander\n1 Atraxa, Praetors\' Voice\n\nDeck\n1 Sol Ring\n1 Arcane Signet\n10 Forest'}
        placeholderTextColor={colors.muted}
        style={styles.input}
        textAlignVertical="top"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {busy ? <ActivityIndicator color={colors.gold} /> : <Button label="Importar" onPress={run} />}
      {result ? <Text style={{ color: colors.text }}>{result}</Text> : null}
      {result && !busy ? <Button label="Voltar ao deck" kind="ghost" onPress={() => navigation.goBack()} /> : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: 10, padding: 12, fontSize: 15, minHeight: 260, borderWidth: 1, borderColor: colors.border, fontFamily: 'monospace' },
});
