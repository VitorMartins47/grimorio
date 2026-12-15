import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Muted } from '../components/UI';
import type { RootParams } from '../navigation/types';
import { useStore } from '../store/Store';
import { colors } from '../theme';

export function NotesScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const { notes } = useStore();
  const [filter, setFilter] = useState('');
  const list = useMemo(() => {
    const f = filter.trim().toLowerCase();
    return Object.values(notes)
      .filter((n) => !f || n.name.toLowerCase().includes(f) || n.text.toLowerCase().includes(f))
      .sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes, filter]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <TextInput
        value={filter}
        onChangeText={setFilter}
        placeholder="Procurar nas anotações…"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <FlatList
        data={list}
        keyExtractor={(n) => n.oracleId}
        contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 24 }}
        ListEmptyComponent={
          <View style={{ padding: 20, alignItems: 'center', gap: 8 }}>
            <Text style={{ fontSize: 40 }}>📝</Text>
            <Muted style={{ textAlign: 'center' }}>
              {Object.keys(notes).length
                ? 'Nada encontrado.'
                : 'Abra uma carta e use a aba "Anotações" para guardar dicas e estratégias. Elas aparecem aqui.'}
            </Muted>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => nav.push('Card', { id: item.cardId })}>
            {item.image ? <Image source={{ uri: item.image }} style={styles.thumb} cachePolicy="disk" /> : null}
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.text} numberOfLines={3}>{item.text}</Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    margin: 12,
    backgroundColor: colors.surface,
    color: colors.text,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  thumb: { width: 46, height: 64, borderRadius: 4 },
  name: { color: colors.text, fontWeight: '700', fontSize: 16 },
  text: { color: colors.muted },
});
