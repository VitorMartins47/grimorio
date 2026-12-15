import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ColorPips } from '../components/Mana';
import { Button, Muted } from '../components/UI';
import type { RootParams } from '../navigation/types';
import { deckCount, deckIdentity, deckProblems, useStore } from '../store/Store';
import { colors } from '../theme';

export function DecksScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const store = useStore();
  const [name, setName] = useState('');
  const decks = useMemo(() => Object.values(store.decks).sort((a, b) => b.updatedAt - a.updatedAt), [store.decks]);

  const create = () => {
    const id = store.createDeck(name);
    setName('');
    nav.push('Deck', { deckId: id });
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={styles.newRow}>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Nome do novo deck"
          placeholderTextColor={colors.muted}
          style={styles.input}
          onSubmitEditing={create}
          returnKeyType="done"
        />
        <Button label="+ Criar" onPress={create} />
      </View>
      <FlatList
        data={decks}
        keyExtractor={(d) => d.id}
        contentContainerStyle={{ padding: 12, gap: 12 }}
        ListEmptyComponent={
          <View style={{ padding: 20, gap: 8, alignItems: 'center' }}>
            <Text style={{ fontSize: 40 }}>🃏</Text>
            <Text style={{ color: colors.text, fontSize: 17, fontWeight: '700' }}>Nenhum deck ainda</Text>
            <Muted style={{ textAlign: 'center' }}>
              Crie um deck acima, escolha o comandante e depois adicione as outras 99 cartas.
            </Muted>
          </View>
        }
        renderItem={({ item: d }) => {
          const cmd = d.commanders[0];
          const ok = deckProblems(d).length === 0;
          return (
            <Pressable
              onPress={() => nav.push('Deck', { deckId: d.id })}
              onLongPress={() =>
                Alert.alert('Excluir deck', `Excluir "${d.name}"? Isso não pode ser desfeito.`, [
                  { text: 'Cancelar', style: 'cancel' },
                  { text: 'Excluir', style: 'destructive', onPress: () => store.deleteDeck(d.id) },
                ])
              }
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
            >
              {cmd?.art ? (
                <Image source={{ uri: cmd.art }} style={styles.art} contentFit="cover" cachePolicy="disk" />
              ) : (
                <View style={[styles.art, { backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center' }]}>
                  <Muted>sem comandante</Muted>
                </View>
              )}
              <View style={styles.cardBody}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.deckName} numberOfLines={1}>{d.name}</Text>
                  <Muted numberOfLines={1}>{d.commanders.map((c) => c.name).join(' + ') || 'Escolha um comandante'}</Muted>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <ColorPips colorsList={deckIdentity(d)} />
                  <Text style={{ color: ok ? colors.green : colors.muted, fontWeight: '700' }}>
                    {deckCount(d)}/100 {ok ? '✓' : ''}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        }}
        ListFooterComponent={decks.length ? <Muted style={{ textAlign: 'center' }}>Segure um deck para excluir.</Muted> : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  newRow: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 0, alignItems: 'center' },
  input: {
    flex: 1,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  card: { backgroundColor: colors.surface, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: colors.border },
  art: { width: '100%', height: 110 },
  cardBody: { flexDirection: 'row', padding: 12, gap: 8, alignItems: 'center' },
  deckName: { color: colors.text, fontSize: 18, fontWeight: '800' },
});
