// Monta a consulta da Scryfall a partir dos filtros da tela de busca.

export type ColorMode = 'contem' | 'ate' | 'exato';

export type Filters = {
  colors: string[]; // W U B R G C
  colorMode: ColorMode;
  types: string[]; // valores em inglês para o t:
  effects: string[]; // chaves de EFFECTS
  cmcMin: number | null;
  cmcMax: number | null;
  rarities: string[];
  commanderLegal: boolean;
  onlyCommanders: boolean;
  order: string;
};

export const DEFAULT_FILTERS: Filters = {
  colors: [],
  colorMode: 'contem',
  types: [],
  effects: [],
  cmcMin: null,
  cmcMax: null,
  rarities: [],
  commanderLegal: true,
  onlyCommanders: false,
  order: 'edhrec',
};

export const TYPE_OPTIONS = [
  { value: 'creature', label: 'Criatura' },
  { value: 'instant', label: 'Instantânea' },
  { value: 'sorcery', label: 'Feitiço' },
  { value: 'artifact', label: 'Artefato' },
  { value: 'enchantment', label: 'Encantamento' },
  { value: 'planeswalker', label: 'Planeswalker' },
  { value: 'land', label: 'Terreno' },
  { value: 'battle', label: 'Batalha' },
  { value: 'legendary', label: 'Lendária' },
];

/** Atalhos de função em português → consulta da Scryfall (em inglês). */
export const EFFECTS: { key: string; label: string; q: string }[] = [
  { key: 'ramp', label: 'Rampa de mana', q: 'otag:ramp' },
  { key: 'draw', label: 'Compra de cards', q: '(o:"draw a card" or o:"draw two" or o:"draw three" or o:"draw cards" or o:"draws a card")' },
  { key: 'removal', label: 'Remoção', q: 'otag:removal' },
  { key: 'wipe', label: 'Limpa-mesa', q: '(o:"destroy all" or o:"exile all" or o:"all creatures get -")' },
  { key: 'counter', label: 'Anular mágica', q: 'o:"counter target"' },
  { key: 'tutor', label: 'Tutor (buscar no grimório)', q: 'otag:tutor' },
  { key: 'tokens', label: 'Cria fichas', q: '(o:"create" o:"token")' },
  { key: 'recursion', label: 'Volta do cemitério', q: '(o:"from your graveyard" (o:return or o:put or o:cast))' },
  { key: 'rock', label: 'Pedra de mana', q: '(t:artifact -t:creature o:"add {")' },
  { key: 'lifegain', label: 'Ganho de vida', q: 'o:"gain" o:"life"' },
  { key: 'protection', label: 'Proteção', q: '(o:hexproof or o:indestructible or o:"protection from")' },
  { key: 'counters', label: 'Marcadores +1/+1', q: 'o:"+1/+1 counter"' },
];

export const ORDER_OPTIONS = [
  { value: 'edhrec', label: 'Popular no Commander' },
  { value: 'name', label: 'Nome' },
  { value: 'cmc', label: 'Valor de mana' },
  { value: 'released', label: 'Mais recentes' },
  { value: 'usd', label: 'Preço' },
];

export const RARITY_OPTIONS = [
  { value: 'c', label: 'Comum' },
  { value: 'u', label: 'Incomum' },
  { value: 'r', label: 'Rara' },
  { value: 'm', label: 'Mítica' },
];

/** O usuário digitou sintaxe da Scryfall (t:, o:, id<= ...)? */
export function looksLikeSyntax(text: string): boolean {
  return /\w[:<>=]|["()]/.test(text);
}

const group = (parts: string[]) => (parts.length > 1 ? `(${parts.join(' or ')})` : parts[0]);

export function buildQuery(
  text: string,
  f: Filters,
  ctx?: { identity?: string[]; pickCommander?: boolean },
): string {
  const parts: string[] = [];
  const t = text.trim();
  if (t) parts.push(t);

  if (f.colors.length) {
    const onlyColorless = f.colors.length === 1 && f.colors[0] === 'C';
    const c = onlyColorless ? 'c' : f.colors.filter((x) => x !== 'C').join('').toLowerCase();
    if (f.colorMode === 'contem') parts.push(onlyColorless ? 'c=c' : `c>=${c}`);
    if (f.colorMode === 'ate') parts.push(`id<=${c}`);
    if (f.colorMode === 'exato') parts.push(`id=${c}`);
  }
  if (f.types.length) parts.push(group(f.types.map((x) => `t:${x}`)));
  if (f.effects.length) {
    const qs = EFFECTS.filter((e) => f.effects.includes(e.key)).map((e) => e.q);
    if (qs.length) parts.push(qs.join(' '));
  }
  if (f.cmcMin !== null) parts.push(`mv>=${f.cmcMin}`);
  if (f.cmcMax !== null) parts.push(`mv<=${f.cmcMax}`);
  if (f.rarities.length) parts.push(group(f.rarities.map((r) => `r:${r}`)));

  if (ctx?.pickCommander) {
    parts.push('is:commander f:commander');
  } else {
    if (f.commanderLegal || ctx?.identity) parts.push('f:commander');
    if (f.onlyCommanders) parts.push('is:commander');
    if (ctx?.identity) {
      parts.push(ctx.identity.length ? `id<=${ctx.identity.join('').toLowerCase()}` : 'id=c');
    }
  }
  return parts.join(' ');
}

export function activeFilterCount(f: Filters): number {
  return (
    (f.colors.length ? 1 : 0) +
    (f.types.length ? 1 : 0) +
    f.effects.length +
    (f.cmcMin !== null || f.cmcMax !== null ? 1 : 0) +
    (f.rarities.length ? 1 : 0) +
    (f.onlyCommanders ? 1 : 0) +
    (!f.commanderLegal ? 1 : 0)
  );
}
