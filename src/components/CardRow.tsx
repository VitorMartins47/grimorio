import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { imagesOf, manaCostOf, oracleIdOf, ScryCard, typeLineOf } from '../api/scryfall';
import { translateTypeLine } from '../data/glossary';
import { useStore } from '../store/Store';
import { colors } from '../theme';
import { ManaCost } from './Mana';

export function CardRow({
  card,
  onPress,
  right,
}: {
  card: ScryCard;
  onPress: () => void;
  right?: React.ReactNode;
}) {
  const { translations, notes } = useStore();
  const oid = oracleIdOf(card);
  const tr = translations[oid];
  const ptName = tr?.faces.map((f) => f.name).join(' // ') ?? card.printed_name;
  const showPt = ptName && ptName !== card.name;
  const img = imagesOf(card, 'small')[0];

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}>
      {img ? (
        <Image source={{ uri: img }} style={styles.thumb} contentFit="cover" cachePolicy="disk" transition={150} />
      ) : (
        <View style={[styles.thumb, { backgroundColor: colors.surface2 }]} />
      )}
      <View style={{ flex: 1, gap: 3 }}>
        <View style={styles.titleLine}>
          <Text style={styles.name} numberOfLines={1}>
            {showPt ? ptName : card.name}
          </Text>
          <ManaCost cost={manaCostOf(card)} size={16} />
        </View>
        {showPt ? (
          <Text style={styles.en} numberOfLines={1}>
            {card.name}
          </Text>
        ) : null}
        <Text style={styles.type} numberOfLines={1}>
          {translateTypeLine(typeLineOf(card))}
        </Text>
        {notes[oid] ? <Text style={styles.note}>📝 tem anotação</Text> : null}
      </View>
      {right}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  thumb: { width: 52, height: 72, borderRadius: 4 },
  titleLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  name: { color: colors.text, fontSize: 16, fontWeight: '700', flexShrink: 1 },
  en: { color: colors.muted, fontSize: 12, fontStyle: 'italic' },
  type: { color: colors.muted, fontSize: 13 },
  note: { color: colors.gold, fontSize: 12 },
});
