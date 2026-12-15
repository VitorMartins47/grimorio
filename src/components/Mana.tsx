import React from 'react';
import { StyleSheet, Text, TextStyle, View } from 'react-native';
import { colors, manaColors } from '../theme';

function symbolStyle(sym: string): { bg: string; fg: string; label: string } {
  const s = sym.toUpperCase();
  if (s === 'T') return { bg: '#cfc8d8', fg: '#2a2634', label: '↷' };
  if (s === 'Q') return { bg: '#cfc8d8', fg: '#2a2634', label: '↶' };
  if (manaColors[s]) return { ...manaColors[s], label: s === 'C' ? '◇' : s };
  if (/^\d+$|^X$|^Y$|^Z$/.test(s)) return { bg: '#cfc8d8', fg: '#2a2634', label: s };
  // híbridos/phyrexianos: {W/U}, {G/P}, {2/W}
  const first = s.split('/').find((p) => manaColors[p]);
  if (first) return { ...manaColors[first], label: s.replace('/', '') };
  return { bg: '#cfc8d8', fg: '#2a2634', label: s };
}

/** Texto com símbolos {X} desenhados como "bolinhas" de mana. */
export function ManaText({ text, style }: { text: string; style?: TextStyle }) {
  const parts = text.split(/(\{[^}]+\})/g).filter((p) => p !== '');
  return (
    <Text style={[styles.text, style]}>
      {parts.map((p, i) => {
        const m = p.match(/^\{([^}]+)\}$/);
        if (!m) return <Text key={i}>{p}</Text>;
        const st = symbolStyle(m[1]);
        return (
          <Text key={i} style={[styles.inlineSym, { backgroundColor: st.bg, color: st.fg }]}>
            {` ${st.label} `}
          </Text>
        );
      })}
    </Text>
  );
}

/** Custo de mana em linha, ex.: {2}{G}{G}. */
export function ManaCost({ cost, size = 18 }: { cost: string; size?: number }) {
  if (!cost) return null;
  const syms = cost.match(/\{[^}]+\}|\/\//g) ?? [];
  return (
    <View style={styles.row}>
      {syms.map((s, i) => {
        if (s === '//') return <Text key={i} style={{ color: colors.muted, marginHorizontal: 2 }}>//</Text>;
        const st = symbolStyle(s.slice(1, -1));
        return (
          <View
            key={i}
            style={[styles.pip, { backgroundColor: st.bg, width: size, height: size, borderRadius: size / 2 }]}
          >
            <Text style={{ color: st.fg, fontSize: size * 0.55, fontWeight: '700' }}>{st.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

/** Bolinhas de identidade de cor. */
export function ColorPips({ colorsList, size = 14 }: { colorsList: string[]; size?: number }) {
  const list = colorsList.length ? colorsList : ['C'];
  return <ManaCost cost={list.map((c) => `{${c}}`).join('')} size={size} />;
}

const styles = StyleSheet.create({
  text: { color: colors.text, fontSize: 16, lineHeight: 24 },
  inlineSym: { fontWeight: '700', fontSize: 13, borderRadius: 8, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  pip: { alignItems: 'center', justifyContent: 'center' },
});
