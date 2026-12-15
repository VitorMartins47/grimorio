import { Image } from 'expo-image';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  facesOf,
  getCard,
  imagesOf,
  isCommanderEligible,
  manaCostOf,
  oracleIdOf,
  ScryCard,
} from '../api/scryfall';
import { glossaryFor, translateTypeLine } from '../data/glossary';
import { ColorPips, ManaCost, ManaText } from '../components/Mana';
import { Badge, Button, Muted, Segmented } from '../components/UI';
import type { RootScreen } from '../navigation/types';
import { deckCount, useStore } from '../store/Store';
import { useCardTranslation } from '../store/useTranslation';
import { colors } from '../theme';

type Tab = 'pt' | 'en' | 'notas';

export function CardScreen({ route, navigation }: RootScreen<'Card'>) {
  const { id, deckId } = route.params;
  const store = useStore();
  const insets = useSafeAreaInsets();
  const [card, setCard] = useState<ScryCard | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [face, setFace] = useState(0);
  const [tab, setTab] = useState<Tab>('pt');
  const [usePtImage, setUsePtImage] = useState(true);
  const [deckPicker, setDeckPicker] = useState(false);

  useEffect(() => {
    getCard(id)
      .then(setCard)
      .catch((e) => setLoadError(e instanceof Error ? e.message : 'Erro ao carregar a carta'));
  }, [id]);

  const { translation, loading, error, retranslate, saveManual } = useCardTranslation(card);

  useEffect(() => {
    if (translation) navigation.setOptions({ title: translation.faces.map((f) => f.name).join(' // ') });
  }, [translation, navigation]);

  if (loadError) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.red }}>{loadError}</Text>
      </View>
    );
  }
  if (!card) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.gold} size="large" />
      </View>
    );
  }

  const oracleId = oracleIdOf(card);
  const faces = facesOf(card);
  const enImages = imagesOf(card, 'normal');
  const ptImages = translation?.ptImages;
  const images = usePtImage && ptImages?.length ? ptImages : enImages;
  const isDouble = images.length > 1;
  const deck = deckId ? store.decks[deckId] : undefined;
  const inDeck = deck?.cards.find((c) => c.oracleId === oracleId)?.qty ?? 0;
  const eligible = isCommanderEligible(card);
  const legal = card.legalities?.commander === 'legal';

  const add = (targetDeckId: string, asCommander: boolean) => {
    if (asCommander) {
      const err = store.addCommander(targetDeckId, card);
      if (err) return Alert.alert('Comandante', err);
    } else {
      store.addCard(targetDeckId, card);
    }
    setDeckPicker(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 100 }} keyboardShouldPersistTaps="handled">
        {/* imagem */}
        <Pressable onPress={() => isDouble && setFace((f) => (f + 1) % images.length)}>
          <Image source={{ uri: images[Math.min(face, images.length - 1)] }} style={styles.image} contentFit="contain" cachePolicy="disk" transition={200} />
        </Pressable>
        <View style={styles.imageActions}>
          {isDouble ? <Button label="↻ Virar carta" kind="ghost" onPress={() => setFace((f) => (f + 1) % images.length)} /> : null}
          {ptImages?.length ? (
            <Button
              label={usePtImage ? 'Ver imagem em inglês' : 'Ver imagem em português'}
              kind="ghost"
              onPress={() => setUsePtImage((v) => !v)}
            />
          ) : null}
        </View>

        {/* informações rápidas */}
        <View style={styles.infoRow}>
          <Badge label={legal ? 'Legal no Commander' : 'Não é legal no Commander'} color={legal ? colors.green : colors.red} />
          {eligible ? <Badge label="Pode ser comandante" color={colors.gold} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Muted>Identidade:</Muted>
            <ColorPips colorsList={card.color_identity} />
          </View>
          {card.edhrec_rank ? <Muted>#{card.edhrec_rank} no EDHREC</Muted> : null}
        </View>

        <Segmented<Tab>
          value={tab}
          onChange={setTab}
          options={[
            { value: 'pt', label: 'Português' },
            { value: 'en', label: 'Original' },
            { value: 'notas', label: store.notes[oracleId] ? 'Anotações •' : 'Anotações' },
          ]}
        />

        {tab === 'pt' && (
          <PortugueseTab
            card={card}
            translation={translation}
            loading={loading}
            error={error}
            onRetry={retranslate}
            onSave={saveManual}
          />
        )}

        {tab === 'en' &&
          faces.map((f, i) => (
            <View key={i} style={styles.box}>
              <View style={styles.faceHeader}>
                <Text style={styles.faceName}>{f.name}</Text>
                <ManaCost cost={f.mana_cost ?? ''} />
              </View>
              <Text style={styles.typeLine}>{f.type_line}</Text>
              {f.oracle_text ? <ManaText text={f.oracle_text} /> : null}
              {f.power ? <Text style={styles.pt}>{f.power}/{f.toughness}</Text> : null}
              {f.loyalty ? <Text style={styles.pt}>Lealdade: {f.loyalty}</Text> : null}
              {f.flavor_text ? <Text style={styles.flavor}>{f.flavor_text}</Text> : null}
            </View>
          ))}

        {tab === 'notas' && (
          <NotesTab
            initial={store.notes[oracleId]?.text ?? ''}
            onChange={(t) =>
              store.setNote(
                { oracleId, cardId: card.id, name: translation?.faces[0]?.name ?? card.name, image: imagesOf(card, 'small')[0] },
                t,
              )
            }
          />
        )}

        {/* palavras-chave */}
        {card.keywords.length > 0 && tab !== 'notas' ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.section}>Palavras-chave</Text>
            {card.keywords.map((k) => {
              const g = glossaryFor(k);
              return (
                <View key={k} style={styles.kw}>
                  <Text style={styles.kwName}>
                    {g ? g.pt : k} <Text style={styles.kwEn}>({k})</Text>
                  </Text>
                  {g ? <Text style={styles.kwDesc}>{g.desc}</Text> : null}
                </View>
              );
            })}
          </View>
        ) : null}
      </ScrollView>

      {/* barra inferior */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + 10 }]}>
        {deck ? (
          <Button
            label={inDeck ? `No deck: ${inDeck} · adicionar mais um` : `Adicionar ao deck "${deck.name}"`}
            onPress={() => store.addCard(deck.id, card)}
            style={{ flex: 1 }}
          />
        ) : (
          <Button label="Adicionar a um deck" onPress={() => setDeckPicker(true)} style={{ flex: 1 }} />
        )}
      </View>

      <DeckPicker visible={deckPicker} onClose={() => setDeckPicker(false)} eligible={eligible} onPick={add} />
    </KeyboardAvoidingView>
  );
}

function PortugueseTab({
  card,
  translation,
  loading,
  error,
  onRetry,
  onSave,
}: {
  card: ScryCard;
  translation: ReturnType<typeof useCardTranslation>['translation'];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onSave: (faces: NonNullable<typeof translation>['faces']) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const faces = facesOf(card);

  if (loading && !translation) {
    return (
      <View style={[styles.box, { alignItems: 'center', gap: 8 }]}>
        <ActivityIndicator color={colors.gold} />
        <Muted>Procurando o texto em português…</Muted>
      </View>
    );
  }
  if (!translation) {
    return (
      <View style={[styles.box, { gap: 10 }]}>
        <Text style={{ color: colors.red }}>{error ?? 'Sem tradução ainda.'}</Text>
        <Button label="Tentar de novo" kind="ghost" onPress={onRetry} />
      </View>
    );
  }

  const sourceBadge = {
    oficial: { label: 'Texto oficial impresso em português', color: colors.green },
    automatica: { label: 'Tradução automática — pode ter erros', color: colors.amber },
    manual: { label: 'Tradução editada por você', color: colors.blue },
  }[translation.source];

  return (
    <View style={{ gap: 12 }}>
      <Badge label={sourceBadge.label} color={sourceBadge.color} />
      {translation.faces.map((f, i) => (
        <View key={i} style={styles.box}>
          <View style={styles.faceHeader}>
            <Text style={styles.faceName}>{f.name}</Text>
            <ManaCost cost={faces[i]?.mana_cost ?? (i === 0 ? manaCostOf(card) : '')} />
          </View>
          {f.name !== faces[i]?.name ? <Text style={styles.enName}>{faces[i]?.name}</Text> : null}
          <Text style={styles.typeLine}>{f.typeLine || translateTypeLine(faces[i]?.type_line ?? '')}</Text>
          {editing ? (
            <TextInput
              multiline
              value={draft[i] ?? ''}
              onChangeText={(t) => setDraft((d) => d.map((x, j) => (j === i ? t : x)))}
              style={styles.editInput}
              textAlignVertical="top"
            />
          ) : f.text ? (
            <ManaText text={f.text} />
          ) : (
            <Muted>(sem texto de regras)</Muted>
          )}
          {faces[i]?.power ? <Text style={styles.pt}>{faces[i].power}/{faces[i].toughness}</Text> : null}
          {faces[i]?.loyalty ? <Text style={styles.pt}>Lealdade: {faces[i].loyalty}</Text> : null}
        </View>
      ))}
      {translation.source === 'oficial' ? (
        <Muted>
          Este é o texto impresso na carta em português. Se a carta recebeu errata depois, veja a aba "Original" para a versão
          atualizada das regras.
        </Muted>
      ) : null}
      {error ? <Text style={{ color: colors.red }}>{error}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {editing ? (
          <>
            <Button label="Cancelar" kind="ghost" style={{ flex: 1 }} onPress={() => setEditing(false)} />
            <Button
              label="Salvar"
              style={{ flex: 1 }}
              onPress={() => {
                onSave(translation.faces.map((f, i) => ({ ...f, text: draft[i] ?? f.text })));
                setEditing(false);
              }}
            />
          </>
        ) : (
          <>
            <Button
              label="✎ Corrigir tradução"
              kind="ghost"
              style={{ flex: 1 }}
              onPress={() => {
                setDraft(translation.faces.map((f) => f.text));
                setEditing(true);
              }}
            />
            <Button label={loading ? 'Traduzindo…' : '↻ Traduzir de novo'} kind="ghost" style={{ flex: 1 }} onPress={onRetry} disabled={loading} />
          </>
        )}
      </View>
    </View>
  );
}

function NotesTab({ initial, onChange }: { initial: string; onChange: (t: string) => void }) {
  const [text, setText] = useState(initial);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <View style={{ gap: 8 }}>
      <TextInput
        multiline
        value={text}
        onChangeText={(t) => {
          setText(t);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onChange(t), 500);
        }}
        onBlur={() => onChange(text)}
        placeholder="Dicas, combos, quando jogar, com quem combina…"
        placeholderTextColor={colors.muted}
        style={[styles.editInput, { minHeight: 180 }]}
        textAlignVertical="top"
      />
      <Muted>Salvo automaticamente. A anotação vale para todas as edições desta carta.</Muted>
    </View>
  );
}

function DeckPicker({
  visible,
  onClose,
  eligible,
  onPick,
}: {
  visible: boolean;
  onClose: () => void;
  eligible: boolean;
  onPick: (deckId: string, asCommander: boolean) => void;
}) {
  const store = useStore();
  const insets = useSafeAreaInsets();
  const decks = useMemo(() => Object.values(store.decks).sort((a, b) => b.updatedAt - a.updatedAt), [store.decks]);
  const [newName, setNewName] = useState('');

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }} onPress={onClose} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.section}>Adicionar a qual deck?</Text>
        <ScrollView style={{ maxHeight: 320 }}>
          {decks.length === 0 ? <Muted>Você ainda não tem decks. Crie um abaixo.</Muted> : null}
          {decks.map((d) => (
            <View key={d.id} style={styles.pickRow}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>{d.name}</Text>
                <Muted>{deckCount(d)}/100</Muted>
              </View>
              {eligible ? <Button label="Comandante" kind="ghost" onPress={() => onPick(d.id, true)} /> : null}
              <Button label="+ Carta" onPress={() => onPick(d.id, false)} />
            </View>
          ))}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="Nome do novo deck"
            placeholderTextColor={colors.muted}
            style={[styles.editInput, { flex: 1, minHeight: 0, paddingVertical: 10 }]}
          />
          <Button
            label="Criar"
            kind="ghost"
            onPress={() => {
              const id = store.createDeck(newName);
              setNewName('');
              onPick(id, eligible);
            }}
          />
        </View>
        {eligible ? <Muted>Ao criar um deck por aqui, esta carta vira o comandante.</Muted> : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, padding: 20 },
  image: { width: '100%', aspectRatio: 488 / 680, borderRadius: 14 },
  imageActions: { flexDirection: 'row', gap: 8, justifyContent: 'center', flexWrap: 'wrap' },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  box: { backgroundColor: colors.surface, borderRadius: 12, padding: 14, gap: 8, borderWidth: 1, borderColor: colors.border },
  faceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  faceName: { color: colors.text, fontSize: 20, fontWeight: '800', flexShrink: 1 },
  enName: { color: colors.muted, fontStyle: 'italic', marginTop: -6 },
  typeLine: { color: colors.gold, fontWeight: '600' },
  pt: { color: colors.text, fontWeight: '800', alignSelf: 'flex-end', fontSize: 16 },
  flavor: { color: colors.muted, fontStyle: 'italic' },
  section: { color: colors.gold, fontWeight: '800', fontSize: 15, textTransform: 'uppercase', letterSpacing: 0.5 },
  kw: { backgroundColor: colors.surface, borderRadius: 10, padding: 10, gap: 4 },
  kwName: { color: colors.text, fontWeight: '700', fontSize: 15 },
  kwEn: { color: colors.muted, fontWeight: '400', fontSize: 13 },
  kwDesc: { color: colors.text, opacity: 0.85 },
  editInput: {
    backgroundColor: colors.surface2,
    color: colors.text,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
  },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 16, paddingTop: 10, backgroundColor: colors.bg, borderTopWidth: 1, borderTopColor: colors.border, flexDirection: 'row' },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 16, gap: 12, borderTopWidth: 1, borderColor: colors.border },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
});
