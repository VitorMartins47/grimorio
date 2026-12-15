// Leitura de listas de deck coladas (Moxfield, Archidekt, EDHREC…)

export type Line = { qty: number; name: string; commander: boolean };

/** Aceita listas no formato "1 Sol Ring", "1x Sol Ring (C21) 263", com seções "Commander"/"Comandante". */
export function parseList(text: string): Line[] {
  const out: Line[] = [];
  let inCommander = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      inCommander = false;
      continue;
    }
    if (/^(commander|comandante)s?:?$/i.test(line)) {
      inCommander = true;
      continue;
    }
    if (/^(deck|mainboard|main|sideboard|maybeboard|companion)s?:?$/i.test(line) || line.startsWith('//')) {
      inCommander = false;
      continue;
    }
    const m = line.match(/^(\d+)\s*x?\s+(.+)$/i);
    const qty = m ? parseInt(m[1], 10) : 1;
    let name = (m ? m[2] : line)
      .replace(/\s*\*cmdr\*\s*/i, () => {
        inCommander = true;
        return ' ';
      })
      .replace(/\s+\([A-Z0-9]{2,6}\)\s*[\w-]*\s*$/i, '') // (SET) 123
      .replace(/\s+\*F\*$/i, '')
      .trim();
    if (name.includes(' // ')) name = name.split(' // ')[0];
    if (name) out.push({ qty, name, commander: inCommander });
    if (/\*cmdr\*/i.test(line)) inCommander = false;
  }
  return out;
}
