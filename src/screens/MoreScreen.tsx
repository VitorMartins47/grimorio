import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Button, Chip, Muted } from '../components/UI';
import { GLOSSARY, GlossaryEntry } from '../data/glossary';
import { useStore } from '../store/Store';
import { colors } from '../theme';

type Kind = 'todos' | GlossaryEntry['kind'];

export function MoreScreen() {
  const store = useStore();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState<Kind>('todos');
  const [backupText, setBackupText] = useState('');
  const [email, setEmail] = useState(store.settings.translatorEmail);

  const list = useMemo(() => {
    const f = q.trim().toLowerCase();
    return GLOSSARY.filter(
      (g) =>
        (kind === 'todos' || g.kind === kind) &&
        (!f || g.pt.toLowerCase().includes(f) || g.en.toLowerCase().includes(f) || g.desc.toLowerCase().includes(f)),
    );
  }, [q, kind]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 14 }} keyboardShouldPersistTaps="handled">
      <Text style={styles.h}>Glossário</Text>
      <TextInput value={q} onChangeText={setQ} placeholder="Procurar termo (PT ou EN)…" placeholderTextColor={colors.muted} style={styles.input} />
      <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {(
          [
            ['todos', 'Todos'],
            ['habilidade', 'Habilidades'],
            ['ação', 'Ações'],
            ['termo', 'Termos do jogo'],
          ] as [Kind, string][]
        ).map(([k, label]) => (
          <Chip key={k} label={label} active={kind === k} onPress={() => setKind(k)} />
        ))}
      </View>
      {list.map((g) => (
        <View key={g.en} style={styles.entry}>
          <Text style={styles.pt}>
            {g.pt} <Text style={styles.en}>· {g.en}</Text>
          </Text>
          <Text style={styles.desc}>{g.desc}</Text>
        </View>
      ))}

      <Text style={[styles.h, { marginTop: 20 }]}>Tradução automática</Text>
      <Muted>
        Cartas que nunca foram impressas em português são traduzidas pelo serviço gratuito MyMemory. Sem e-mail a cota é de cerca de
        5.000 caracteres por dia; com um e-mail sobe para cerca de 50.000. Cada carta só é traduzida uma vez e fica salva.
      </Muted>
      <TextInput
        value={email}
        onChangeText={setEmail}
        onBlur={() => store.setSettings({ translatorEmail: email })}
        placeholder="seu@email.com (opcional)"
        placeholderTextColor={colors.muted}
        keyboardType="email-address"
        autoCapitalize="none"
        style={styles.input}
      />

      <Text style={[styles.h, { marginTop: 20 }]}>Backup</Text>
      <Muted>
        Decks, anotações e traduções ficam salvos só neste celular. Exporte um backup de vez em quando (mande para você mesmo por
        WhatsApp ou e-mail) para não perder nada se trocar de aparelho.
      </Muted>
      <Button label="Exportar backup" kind="ghost" onPress={() => Share.share({ message: store.exportBackup() })} />
      <TextInput
        multiline
        value={backupText}
        onChangeText={setBackupText}
        placeholder="Cole aqui o texto do backup para restaurar"
        placeholderTextColor={colors.muted}
        style={[styles.input, { minHeight: 100 }]}
        textAlignVertical="top"
      />
      <Button
        label="Restaurar backup"
        kind="ghost"
        onPress={() => {
          try {
            store.importBackup(backupText);
            setBackupText('');
            Alert.alert('Backup', 'Backup restaurado.');
          } catch (e) {
            Alert.alert('Backup', e instanceof Error ? e.message : 'Texto inválido.');
          }
        }}
      />
      <Muted style={{ marginTop: 20, textAlign: 'center' }}>
        Dados das cartas: Scryfall. Este app não é produzido nem endossado pela Wizards of the Coast.
      </Muted>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  h: { color: colors.gold, fontSize: 18, fontWeight: '800' },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 11, fontSize: 16, borderWidth: 1, borderColor: colors.border },
  entry: { backgroundColor: colors.surface, borderRadius: 10, padding: 12, gap: 4 },
  pt: { color: colors.text, fontWeight: '800', fontSize: 16 },
  en: { color: colors.muted, fontWeight: '400', fontSize: 13 },
  desc: { color: colors.text, opacity: 0.85 },
});
