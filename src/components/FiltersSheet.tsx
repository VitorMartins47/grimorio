import React from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ColorMode,
  DEFAULT_FILTERS,
  EFFECTS,
  Filters,
  ORDER_OPTIONS,
  RARITY_OPTIONS,
  TYPE_OPTIONS,
} from '../search/query';
import { colorNames, colors } from '../theme';
import { ColorPips } from './Mana';
import { Button, Chip, Segmented } from './UI';

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
const MV = [0, 1, 2, 3, 4, 5, 6, 7];

export function ColorChips({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  return (
    <View style={styles.wrap}>
      {['W', 'U', 'B', 'R', 'G', 'C'].map((c) => (
        <Pressable
          key={c}
          onPress={() => onChange(toggle(value, c))}
          style={[styles.colorBtn, value.includes(c) && styles.colorBtnActive]}
          accessibilityLabel={colorNames[c]}
        >
          <ColorPips colorsList={[c]} size={22} />
        </Pressable>
      ))}
    </View>
  );
}

export function FiltersSheet({
  visible,
  onClose,
  filters,
  onChange,
  deckMode,
}: {
  visible: boolean;
  onClose: () => void;
  filters: Filters;
  onChange: (f: Filters) => void;
  deckMode?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const set = (patch: Partial<Filters>) => onChange({ ...filters, ...patch });

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 12 }]}>
        <View style={styles.handle} />
        <ScrollView contentContainerStyle={{ gap: 18, paddingBottom: 12 }}>
          <Section title="Cores">
            <ColorChips value={filters.colors} onChange={(v) => set({ colors: v })} />
            <Segmented<ColorMode>
              value={filters.colorMode}
              onChange={(v) => set({ colorMode: v })}
              options={[
                { value: 'contem', label: 'Contém' },
                { value: 'ate', label: 'Só essas' },
                { value: 'exato', label: 'Exatamente' },
              ]}
            />
            <Text style={styles.help}>
              "Só essas" = identidade de cor dentro das cores escolhidas (o que cabe num deck de Commander).
            </Text>
          </Section>

          <Section title="Tipo">
            <View style={styles.wrap}>
              {TYPE_OPTIONS.map((t) => (
                <Chip key={t.value} label={t.label} active={filters.types.includes(t.value)} onPress={() => set({ types: toggle(filters.types, t.value) })} />
              ))}
            </View>
          </Section>

          <Section title="Função no deck">
            <View style={styles.wrap}>
              {EFFECTS.map((e) => (
                <Chip key={e.key} label={e.label} active={filters.effects.includes(e.key)} onPress={() => set({ effects: toggle(filters.effects, e.key) })} />
              ))}
            </View>
          </Section>

          <Section title="Valor de mana">
            <Text style={styles.help}>Mínimo</Text>
            <View style={styles.wrap}>
              {MV.map((n) => (
                <Chip key={n} label={String(n)} active={filters.cmcMin === n} onPress={() => set({ cmcMin: filters.cmcMin === n ? null : n })} />
              ))}
            </View>
            <Text style={styles.help}>Máximo</Text>
            <View style={styles.wrap}>
              {MV.map((n) => (
                <Chip key={n} label={String(n)} active={filters.cmcMax === n} onPress={() => set({ cmcMax: filters.cmcMax === n ? null : n })} />
              ))}
            </View>
          </Section>

          <Section title="Raridade">
            <View style={styles.wrap}>
              {RARITY_OPTIONS.map((r) => (
                <Chip key={r.value} label={r.label} active={filters.rarities.includes(r.value)} onPress={() => set({ rarities: toggle(filters.rarities, r.value) })} />
              ))}
            </View>
          </Section>

          <Section title="Ordenar por">
            <View style={styles.wrap}>
              {ORDER_OPTIONS.map((o) => (
                <Chip key={o.value} label={o.label} active={filters.order === o.value} onPress={() => set({ order: o.value })} />
              ))}
            </View>
          </Section>

          {!deckMode && (
            <Section title="Commander">
              <Row label="Só cartas legais no Commander" value={filters.commanderLegal} onChange={(v) => set({ commanderLegal: v })} />
              <Row label="Só cartas que podem ser comandante" value={filters.onlyCommanders} onChange={(v) => set({ onlyCommanders: v })} />
            </Section>
          )}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="Limpar" kind="ghost" style={{ flex: 1 }} onPress={() => onChange({ ...DEFAULT_FILTERS })} />
          <Button label="Ver resultados" style={{ flex: 2 }} onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Row({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.switchRow}>
      <Text style={{ color: colors.text, flex: 1 }}>{label}</Text>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.goldDark }} thumbColor={value ? colors.gold : undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' },
  sheet: {
    maxHeight: '85%',
    backgroundColor: colors.bg,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
    gap: 12,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border },
  sectionTitle: { color: colors.gold, fontWeight: '800', fontSize: 15, textTransform: 'uppercase', letterSpacing: 0.5 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  help: { color: colors.muted, fontSize: 12 },
  colorBtn: { padding: 6, borderRadius: 20, borderWidth: 2, borderColor: 'transparent' },
  colorBtnActive: { borderColor: colors.gold, backgroundColor: colors.surface2 },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
