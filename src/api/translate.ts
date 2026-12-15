// Tradução das cartas para português.
// 1º tenta a impressão oficial em português na Scryfall (texto impresso na carta).
// 2º se a carta nunca saiu em português, usa tradução automática (MyMemory)
//    protegendo símbolos de mana, nome da carta e termos do jogo.

import { facesOf, findPortuguesePrint, oracleIdOf, ScryCard } from './scryfall';
import { GENDER_FIXES, glossaryFor, MT_FIXES, PROTECTED_TERMS, translateTypeLine } from '../data/glossary';

export type FaceTranslation = {
  name: string;
  typeLine: string;
  text: string;
};

export type TranslationSource = 'oficial' | 'automatica' | 'manual';

export type Translation = {
  oracleId: string;
  source: TranslationSource;
  faces: FaceTranslation[];
  ptPrintId?: string;
  ptImages?: string[];
  updatedAt: number;
};

let translatorEmail = '';
/** Com um e-mail o MyMemory libera uma cota diária bem maior (opcional). */
export function setTranslatorEmail(email: string) {
  translatorEmail = email.trim();
}

const MYMEMORY = 'https://api.mymemory.translated.net/get';
const MAX_CHUNK = 450; // o MyMemory aceita até ~500 bytes por pedido

async function translateChunk(text: string): Promise<string> {
  const params = new URLSearchParams({ q: text, langpair: 'en|pt-BR' });
  if (translatorEmail) params.set('de', translatorEmail);
  const res = await fetch(`${MYMEMORY}?${params.toString()}`);
  const body = await res.json();
  if (body?.quotaFinished) {
    throw new Error('A cota diária de tradução automática acabou. Tente amanhã ou cadastre um e-mail em Mais › Ajustes.');
  }
  const out: string | undefined = body?.responseData?.translatedText;
  if (!out || body?.responseStatus !== 200) throw new Error('Falha na tradução automática.');
  return out;
}

function splitLong(line: string): string[] {
  if (line.length <= MAX_CHUNK) return [line];
  const parts: string[] = [];
  let current = '';
  const sentences = line.match(/[^.;]+[.;]?\s*/g) ?? [line];
  for (const raw of sentences) {
    const sentence = raw.trim();
    if ((current + ' ' + sentence).length > MAX_CHUNK && current) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) parts.push(current);
  return parts;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Traduz um texto de regras protegendo partes que não podem mudar. */
export async function machineTranslate(
  text: string,
  cardName: string,
  keywords: string[] = [],
): Promise<string> {
  if (!text.trim()) return '';
  const vault: string[] = [];
  const protect = (value: string) => {
    vault.push(value);
    return `__${vault.length - 1}__`;
  };

  let prepared = text;
  // nome da carta (inteiro e só a parte antes da vírgula: "Atraxa, Praetors' Voice" → "Atraxa")
  const shortName = cardName.split(',')[0];
  for (const n of [cardName, shortName]) {
    if (n.length > 2) prepared = prepared.replace(new RegExp(escapeRe(n), 'g'), () => protect(n));
  }
  // símbolos {T}, {2}{G}, etc.
  prepared = prepared.replace(/\{[^}]+\}/g, (m) => protect(m));
  // palavras-chave da carta → nome oficial em PT
  for (const kw of keywords) {
    const g = glossaryFor(kw);
    if (g) prepared = prepared.replace(new RegExp(`\\b${escapeRe(kw)}\\b`, 'gi'), () => protect(g.pt.toLowerCase()));
  }
  // termos do jogo
  for (const [re, pt] of PROTECTED_TERMS) prepared = prepared.replace(re, () => protect(pt));

  const lines = prepared.split('\n');
  const outLines: string[] = [];
  for (const line of lines) {
    if (!line.trim()) {
      outLines.push('');
      continue;
    }
    // linha que é só tokens protegidos (ex.: "__0__") não precisa ir ao tradutor
    if (/^(\s|__\d+__|[,.:;—-])*$/.test(line)) {
      outLines.push(line);
      continue;
    }
    const pieces = [];
    for (const chunk of splitLong(line)) pieces.push(await translateChunk(chunk));
    outLines.push(pieces.join(' '));
  }

  let result = outLines.join('\n');
  for (const [re, rep] of MT_FIXES) result = result.replace(re, rep);
  result = result.replace(/_\s*_\s*(\d+)\s*_\s*_/g, (_, i) => vault[Number(i)] ?? '');
  for (const [re, rep] of GENDER_FIXES) result = result.replace(re, rep);
  // primeira letra de cada linha em maiúscula (palavras-chave protegidas vêm em minúsculas)
  result = result
    .split('\n')
    .map((l) => l.charAt(0).toUpperCase() + l.slice(1))
    .join('\n');
  return result;
}

/** Monta a tradução de uma carta (sem cache; o cache fica no Store). */
export async function buildTranslation(card: ScryCard): Promise<Translation> {
  const oracleId = oracleIdOf(card);
  const englishFaces = facesOf(card);

  let ptPrint: ScryCard | null = null;
  try {
    ptPrint = await findPortuguesePrint(oracleId);
  } catch {
    ptPrint = null;
  }

  if (ptPrint) {
    const ptFaces = facesOf(ptPrint);
    const faces: FaceTranslation[] = [];
    let usedMachine = false;
    for (let i = 0; i < englishFaces.length; i++) {
      const en = englishFaces[i];
      const pt = ptFaces[i];
      let text = pt?.printed_text ?? '';
      if (!text && en.oracle_text) {
        text = await machineTranslate(en.oracle_text, en.name, card.keywords);
        usedMachine = true;
      }
      faces.push({
        name: pt?.printed_name || en.name,
        typeLine: pt?.printed_type_line || translateTypeLine(en.type_line ?? ''),
        text,
      });
    }
    const ptImages = ptPrint.image_uris?.normal
      ? [ptPrint.image_uris.normal]
      : (ptPrint.card_faces ?? []).map((f) => f.image_uris?.normal).filter((x): x is string => !!x);
    return {
      oracleId,
      source: usedMachine ? 'automatica' : 'oficial',
      faces,
      ptPrintId: ptPrint.id,
      ptImages: ptImages.length ? ptImages : undefined,
      updatedAt: Date.now(),
    };
  }

  const faces: FaceTranslation[] = [];
  for (const en of englishFaces) {
    faces.push({
      name: en.name,
      typeLine: translateTypeLine(en.type_line ?? ''),
      text: en.oracle_text ? await machineTranslate(en.oracle_text, en.name, card.keywords) : '',
    });
  }
  return { oracleId, source: 'automatica', faces, updatedAt: Date.now() };
}
