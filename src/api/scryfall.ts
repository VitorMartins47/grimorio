// Cliente da API da Scryfall (https://scryfall.com/docs/api)
// Regras da Scryfall: enviar User-Agent e Accept, e esperar 50–100 ms entre requisições.

const BASE = 'https://api.scryfall.com';
const HEADERS = {
  'User-Agent': 'GrimorioApp/1.0',
  Accept: 'application/json;q=0.9,*/*;q=0.8',
};
const MIN_INTERVAL_MS = 110;

export type ImageUris = {
  small?: string;
  normal?: string;
  large?: string;
  art_crop?: string;
  png?: string;
};

export type CardFace = {
  name: string;
  mana_cost?: string;
  type_line?: string;
  oracle_text?: string;
  flavor_text?: string;
  power?: string;
  toughness?: string;
  loyalty?: string;
  defense?: string;
  image_uris?: ImageUris;
  printed_name?: string;
  printed_text?: string;
  printed_type_line?: string;
  oracle_id?: string;
};

export type ScryCard = {
  object: 'card';
  id: string;
  oracle_id?: string;
  name: string;
  lang: string;
  layout: string;
  printed_name?: string;
  printed_text?: string;
  printed_type_line?: string;
  mana_cost?: string;
  cmc: number;
  type_line?: string;
  oracle_text?: string;
  flavor_text?: string;
  power?: string;
  toughness?: string;
  loyalty?: string;
  defense?: string;
  colors?: string[];
  color_identity: string[];
  keywords: string[];
  legalities: Record<string, 'legal' | 'not_legal' | 'restricted' | 'banned'>;
  image_uris?: ImageUris;
  card_faces?: CardFace[];
  rarity: string;
  set: string;
  set_name: string;
  edhrec_rank?: number;
  prices?: Record<string, string | null>;
};

export type SearchPage = {
  cards: ScryCard[];
  total: number;
  hasMore: boolean;
  nextPage?: string;
  warnings?: string[];
};

export class ScryfallError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// ---------- fila com intervalo mínimo entre chamadas ----------
let lastCall = 0;
let queue: Promise<void> = Promise.resolve();
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function throttle(): Promise<void> {
  const turn = queue.then(async () => {
    const wait = lastCall + MIN_INTERVAL_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
  });
  queue = turn.catch(() => undefined);
  return turn;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  await throttle();
  const res = await fetch(url.startsWith('http') ? url : BASE + url, {
    ...init,
    headers: { ...HEADERS, ...(init?.headers ?? {}) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || body?.object === 'error') {
    throw new ScryfallError(body?.details ?? `Erro ${res.status} na Scryfall`, res.status);
  }
  return body as T;
}

// ---------- cache em memória (a Scryfall pede cache de pelo menos 24 h) ----------
const cardCache = new Map<string, { card: ScryCard; at: number }>();
const DAY = 24 * 60 * 60 * 1000;

function remember(card: ScryCard) {
  cardCache.set(card.id, { card, at: Date.now() });
}

// ---------- utilidades de carta ----------
export function oracleIdOf(card: ScryCard): string {
  return card.oracle_id ?? card.card_faces?.[0]?.oracle_id ?? card.id;
}

export function facesOf(card: ScryCard): CardFace[] {
  if (card.card_faces && card.card_faces.length > 0) return card.card_faces;
  return [
    {
      name: card.name,
      mana_cost: card.mana_cost,
      type_line: card.type_line,
      oracle_text: card.oracle_text,
      flavor_text: card.flavor_text,
      power: card.power,
      toughness: card.toughness,
      loyalty: card.loyalty,
      defense: card.defense,
      image_uris: card.image_uris,
      printed_name: card.printed_name,
      printed_text: card.printed_text,
      printed_type_line: card.printed_type_line,
    },
  ];
}

/** Imagem de cada face (cartas dupla-face têm uma imagem por face). */
export function imagesOf(card: ScryCard, size: keyof ImageUris = 'normal'): string[] {
  if (card.image_uris?.[size]) return [card.image_uris[size]!];
  return (card.card_faces ?? []).map((f) => f.image_uris?.[size]).filter(Boolean) as string[];
}

export function typeLineOf(card: ScryCard): string {
  return card.type_line ?? facesOf(card).map((f) => f.type_line ?? '').join(' // ');
}

export function manaCostOf(card: ScryCard): string {
  if (card.mana_cost) return card.mana_cost;
  return facesOf(card)
    .map((f) => f.mana_cost ?? '')
    .filter(Boolean)
    .join(' // ');
}

export function isCommanderEligible(card: ScryCard): boolean {
  const front = facesOf(card)[0];
  const type = front.type_line ?? card.type_line ?? '';
  const text = (front.oracle_text ?? card.oracle_text ?? '').toLowerCase();
  return (
    (/\bLegendary\b/.test(type) && /\bCreature\b/.test(type)) ||
    text.includes('can be your commander')
  );
}

export function isBasicLand(card: { type_line?: string }): boolean {
  return /\bBasic\b/.test(card.type_line ?? '') && /\bLand\b/.test(card.type_line ?? '');
}

export function allowsAnyNumber(card: ScryCard): boolean {
  return facesOf(card).some((f) =>
    (f.oracle_text ?? '').toLowerCase().includes('a deck can have any number of cards named'),
  );
}

// ---------- endpoints ----------
type ListResponse = {
  data: ScryCard[];
  total_cards?: number;
  has_more: boolean;
  next_page?: string;
  warnings?: string[];
};

export type SearchOptions = {
  order?: string;
  dir?: 'auto' | 'asc' | 'desc';
  unique?: 'cards' | 'prints' | 'art';
  includeMultilingual?: boolean;
};

export async function searchCards(query: string, opts: SearchOptions = {}): Promise<SearchPage> {
  const params = new URLSearchParams({
    q: query,
    order: opts.order ?? 'edhrec',
    dir: opts.dir ?? 'auto',
    unique: opts.unique ?? 'cards',
  });
  if (opts.includeMultilingual) params.set('include_multilingual', 'true');
  return fetchPage(`/cards/search?${params.toString()}`);
}

export async function fetchPage(url: string): Promise<SearchPage> {
  try {
    const res = await request<ListResponse>(url);
    res.data.forEach(remember);
    return {
      cards: res.data,
      total: res.total_cards ?? res.data.length,
      hasMore: res.has_more,
      nextPage: res.next_page,
      warnings: res.warnings,
    };
  } catch (e) {
    // 404 na busca = nenhum resultado
    if (e instanceof ScryfallError && e.status === 404) {
      return { cards: [], total: 0, hasMore: false };
    }
    throw e;
  }
}

export async function getCard(id: string): Promise<ScryCard> {
  const hit = cardCache.get(id);
  if (hit && Date.now() - hit.at < DAY) return hit.card;
  const card = await request<ScryCard>(`/cards/${id}`);
  remember(card);
  return card;
}

/** Procura uma impressão em português da carta (mesmo oracle_id). */
export async function findPortuguesePrint(oracleId: string): Promise<ScryCard | null> {
  const page = await searchCards(`oracleid:${oracleId} lang:pt`, {
    unique: 'prints',
    order: 'released',
    dir: 'desc',
    includeMultilingual: true,
  });
  // prefere a impressão mais recente que tenha texto impresso
  const withText = page.cards.find(
    (c) => c.printed_text || c.card_faces?.some((f) => f.printed_text),
  );
  return withText ?? page.cards[0] ?? null;
}

export type CollectionIdentifier = { name: string } | { id: string };

/** Busca várias cartas de uma vez (até 75 por chamada; dividimos automaticamente). */
export async function getCollection(
  identifiers: CollectionIdentifier[],
): Promise<{ found: ScryCard[]; notFound: CollectionIdentifier[] }> {
  const found: ScryCard[] = [];
  const notFound: CollectionIdentifier[] = [];
  for (let i = 0; i < identifiers.length; i += 75) {
    const chunk = identifiers.slice(i, i + 75);
    const res = await request<{ data: ScryCard[]; not_found: CollectionIdentifier[] }>(
      '/cards/collection',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifiers: chunk }),
      },
    );
    res.data.forEach(remember);
    found.push(...res.data);
    notFound.push(...(res.not_found ?? []));
  }
  return { found, notFound };
}
