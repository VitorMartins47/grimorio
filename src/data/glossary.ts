// Glossário de Magic em português (nomes usados nas cartas em PT-BR).
// en: como aparece no texto em inglês / no campo `keywords` da Scryfall.

export type GlossaryEntry = {
  en: string;
  pt: string;
  desc: string;
  kind: 'habilidade' | 'ação' | 'termo';
};

export const GLOSSARY: GlossaryEntry[] = [
  // ---- habilidades de palavra-chave ----
  { en: 'Flying', pt: 'Voar', kind: 'habilidade', desc: 'Só pode ser bloqueada por criaturas com voar ou alcance.' },
  { en: 'Reach', pt: 'Alcance', kind: 'habilidade', desc: 'Pode bloquear criaturas com voar.' },
  { en: 'Trample', pt: 'Atropelar', kind: 'habilidade', desc: 'O dano de combate que sobra depois de matar os bloqueadores vai para o jogador ou planeswalker atacado.' },
  { en: 'Haste', pt: 'Ímpeto', kind: 'habilidade', desc: 'Pode atacar e usar habilidades de {T} no turno em que entrou.' },
  { en: 'Vigilance', pt: 'Vigilância', kind: 'habilidade', desc: 'Atacar não faz essa criatura virar.' },
  { en: 'Lifelink', pt: 'Vínculo com a Vida', kind: 'habilidade', desc: 'Todo dano que ela causa também faz você ganhar essa quantidade de vida.' },
  { en: 'Deathtouch', pt: 'Toque Mortífero', kind: 'habilidade', desc: 'Qualquer quantidade de dano que ela causa a uma criatura é suficiente para destruí-la.' },
  { en: 'First strike', pt: 'Iniciativa', kind: 'habilidade', desc: 'Causa dano de combate antes das criaturas sem iniciativa.' },
  { en: 'Double strike', pt: 'Golpe Duplo', kind: 'habilidade', desc: 'Causa dano de combate duas vezes: com a iniciativa e depois junto com as demais.' },
  { en: 'Defender', pt: 'Defensor', kind: 'habilidade', desc: 'Não pode atacar.' },
  { en: 'Flash', pt: 'Lampejo', kind: 'habilidade', desc: 'Pode ser conjurada a qualquer momento em que você poderia conjurar uma mágica instantânea.' },
  { en: 'Hexproof', pt: 'Resistência a Magia', kind: 'habilidade', desc: 'Não pode ser alvo de mágicas ou habilidades que seus oponentes controlam.' },
  { en: 'Shroud', pt: 'Manto', kind: 'habilidade', desc: 'Não pode ser alvo de nenhuma mágica ou habilidade (nem as suas).' },
  { en: 'Ward', pt: 'Resguardo', kind: 'habilidade', desc: 'Quando vira alvo de algo de um oponente, anule a menos que ele pague o custo de resguardo.' },
  { en: 'Indestructible', pt: 'Indestrutível', kind: 'habilidade', desc: 'Não é destruída por dano nem por efeitos que dizem "destrua". Ainda pode ser exilada ou sacrificada.' },
  { en: 'Menace', pt: 'Ameaçar', kind: 'habilidade', desc: 'Só pode ser bloqueada por duas ou mais criaturas.' },
  { en: 'Protection', pt: 'Proteção', kind: 'habilidade', desc: 'Contra a qualidade indicada: não pode ser bloqueada, alvo, encantada/equipada nem receber dano de coisas com essa qualidade.' },
  { en: 'Prowess', pt: 'Destreza', kind: 'habilidade', desc: 'Sempre que você conjura uma mágica que não é criatura, ela recebe +1/+1 até o final do turno.' },
  { en: 'Equip', pt: 'Equipar', kind: 'habilidade', desc: 'Pague o custo para anexar o equipamento a uma criatura sua. Só na velocidade de feitiço.' },
  { en: 'Enchant', pt: 'Encantar', kind: 'habilidade', desc: 'Diz ao que a Aura pode ser anexada.' },
  { en: 'Cycling', pt: 'Reciclagem', kind: 'habilidade', desc: 'Pague o custo e descarte esta carta para comprar uma carta.' },
  { en: 'Kicker', pt: 'Reforço', kind: 'habilidade', desc: 'Custo adicional opcional ao conjurar que dá um efeito extra.' },
  { en: 'Flashback', pt: 'Recapitular', kind: 'habilidade', desc: 'Pode ser conjurada do cemitério pagando o custo de recapitular; depois é exilada.' },
  { en: 'Cascade', pt: 'Cascata', kind: 'habilidade', desc: 'Ao conjurar, exile cartas do topo até achar uma não-terreno de valor de mana menor e conjure-a de graça.' },
  { en: 'Convoke', pt: 'Convocar', kind: 'habilidade', desc: 'Cada criatura que você virar ajuda a pagar {1} ou um mana da cor dela.' },
  { en: 'Storm', pt: 'Tempestade', kind: 'habilidade', desc: 'Ao conjurar, copie a mágica para cada mágica conjurada antes dela neste turno.' },
  { en: 'Landfall', pt: 'Queda de Terreno', kind: 'habilidade', desc: 'Dispara sempre que um terreno entra no campo de batalha sob seu controle.' },
  { en: 'Scry', pt: 'Vidência', kind: 'ação', desc: 'Olhe as N cartas do topo do grimório; coloque quantas quiser no fundo e o resto de volta no topo na ordem que quiser.' },
  { en: 'Surveil', pt: 'Vigiar', kind: 'ação', desc: 'Olhe as N cartas do topo; coloque quantas quiser no cemitério e o resto de volta no topo.' },
  { en: 'Mill', pt: 'Triturar', kind: 'ação', desc: 'Coloque as N cartas do topo do grimório no cemitério.' },
  { en: 'Proliferate', pt: 'Proliferar', kind: 'ação', desc: 'Escolha quantas permanentes e jogadores quiser com marcadores e adicione mais um de cada tipo que já tenham.' },
  { en: 'Fight', pt: 'Lutar', kind: 'ação', desc: 'Duas criaturas causam dano uma à outra igual ao próprio poder.' },
  { en: 'Investigate', pt: 'Investigar', kind: 'ação', desc: 'Crie uma ficha de Pista (pague {2} e sacrifique: compre uma carta).' },
  { en: 'Explore', pt: 'Explorar', kind: 'ação', desc: 'Revele o topo: se for terreno, vai para a mão; senão a criatura ganha um marcador +1/+1 e você pode pôr a carta no cemitério.' },
  { en: 'Populate', pt: 'Povoar', kind: 'ação', desc: 'Crie uma cópia de uma ficha de criatura que você controla.' },
  { en: 'Transform', pt: 'Transformar', kind: 'ação', desc: 'Vire a carta dupla-face para a outra face.' },
  { en: 'Partner', pt: 'Parceiro', kind: 'habilidade', desc: 'Commander: você pode ter dois comandantes se ambos tiverem parceiro.' },
  { en: 'Infect', pt: 'Infectar', kind: 'habilidade', desc: 'Causa dano a criaturas como marcadores -1/-1 e a jogadores como marcadores de veneno.' },
  { en: 'Toxic', pt: 'Tóxico', kind: 'habilidade', desc: 'Jogadores que recebem dano de combate dela também ganham N marcadores de veneno.' },
  { en: 'Persist', pt: 'Persistir', kind: 'habilidade', desc: 'Ao morrer sem marcador -1/-1, volta ao campo com um marcador -1/-1.' },
  { en: 'Undying', pt: 'Imortal', kind: 'habilidade', desc: 'Ao morrer sem marcador +1/+1, volta ao campo com um marcador +1/+1.' },
  { en: 'Affinity', pt: 'Afinidade', kind: 'habilidade', desc: 'Custa {1} a menos para cada permanente do tipo indicado que você controla.' },
  { en: 'Crew', pt: 'Tripular', kind: 'habilidade', desc: 'Vire criaturas com poder total N para o Veículo virar criatura até o fim do turno.' },
  { en: 'Delve', pt: 'Escavar', kind: 'habilidade', desc: 'Cada carta exilada do seu cemitério ajuda a pagar {1}.' },
  { en: 'Annihilator', pt: 'Aniquilador', kind: 'habilidade', desc: 'Quando ataca, o jogador defensor sacrifica N permanentes.' },
  { en: 'Exalted', pt: 'Exaltado', kind: 'habilidade', desc: 'Quando uma criatura sua ataca sozinha, ela recebe +1/+1 para cada exaltado.' },
  { en: 'Changeling', pt: 'Metamorfo', kind: 'habilidade', desc: 'É de todos os tipos de criatura.' },
  { en: 'Madness', pt: 'Loucura', kind: 'habilidade', desc: 'Se você descartá-la, pode conjurá-la pelo custo de loucura.' },
  { en: 'Evoke', pt: 'Evocar', kind: 'habilidade', desc: 'Conjure pelo custo de evocar; ela é sacrificada ao entrar (mas o efeito de entrada acontece).' },
  { en: 'Ninjutsu', pt: 'Ninjutsu', kind: 'habilidade', desc: 'Devolva à mão um atacante seu não bloqueado e coloque esta carta atacando no lugar.' },
  { en: 'Extort', pt: 'Extorquir', kind: 'habilidade', desc: 'Ao conjurar uma mágica, pode pagar {W/B}: cada oponente perde 1 de vida e você ganha essa vida.' },
  { en: 'Embalm', pt: 'Embalsamar', kind: 'habilidade', desc: 'Exile do cemitério pagando o custo para criar uma ficha cópia (Zumbi branco).' },
  { en: 'Foretell', pt: 'Profetizar', kind: 'habilidade', desc: 'No seu turno, pague {2} e exile a carta virada para baixo; depois conjure-a pelo custo de profetizar.' },
  { en: 'Mentor', pt: 'Mentor', kind: 'habilidade', desc: 'Quando ataca, coloque um marcador +1/+1 em um atacante com poder menor.' },
  { en: 'Eminence', pt: 'Eminência', kind: 'habilidade', desc: 'Funciona também enquanto o comandante está na zona de comando.' },

  // ---- termos do jogo ----
  { en: 'Tap / Untap', pt: 'Virar / Desvirar', kind: 'termo', desc: '{T} = vire esta permanente (deitada) como custo. Desvirar = voltar a ficar em pé.' },
  { en: 'Library', pt: 'Grimório', kind: 'termo', desc: 'Seu monte de compra.' },
  { en: 'Graveyard', pt: 'Cemitério', kind: 'termo', desc: 'Pilha de descarte: cartas destruídas, mágicas resolvidas, descartadas.' },
  { en: 'Exile', pt: 'Exílio', kind: 'termo', desc: 'Zona fora do jogo; quase nada traz cartas de volta de lá.' },
  { en: 'Battlefield', pt: 'Campo de batalha', kind: 'termo', desc: 'Onde ficam as permanentes em jogo.' },
  { en: 'Command zone', pt: 'Zona de comando', kind: 'termo', desc: 'Onde o comandante começa e para onde pode voltar ao morrer ou ser exilado.' },
  { en: 'Token', pt: 'Ficha', kind: 'termo', desc: 'Permanente criada por um efeito; não é uma carta e some se sair do campo.' },
  { en: 'Counter (marker)', pt: 'Marcador', kind: 'termo', desc: 'Ex.: marcador +1/+1, marcador de lealdade, de veneno.' },
  { en: 'Counter (a spell)', pt: 'Anular', kind: 'termo', desc: 'Cancelar uma mágica na pilha; ela vai para o cemitério sem efeito.' },
  { en: 'Mana value', pt: 'Valor de mana', kind: 'termo', desc: 'Total de mana no custo da carta (antigo "custo de mana convertido").' },
  { en: 'Upkeep', pt: 'Manutenção', kind: 'termo', desc: 'Etapa logo após desvirar, no início do seu turno.' },
  { en: 'End step', pt: 'Etapa final', kind: 'termo', desc: 'Última etapa do turno antes da limpeza.' },
  { en: 'Sacrifice', pt: 'Sacrificar', kind: 'termo', desc: 'Mover uma permanente sua para o cemitério. Ignora indestrutível.' },
  { en: 'Color identity', pt: 'Identidade de cor', kind: 'termo', desc: 'Todas as cores dos símbolos de mana no custo e no texto. No Commander, as cartas do deck precisam caber na identidade do comandante.' },
  { en: 'Commander tax', pt: 'Imposto de comandante', kind: 'termo', desc: 'Cada vez que você conjura o comandante da zona de comando, custa {2} a mais.' },
  { en: 'Commander damage', pt: 'Dano de comandante', kind: 'termo', desc: 'Um jogador que recebe 21 de dano de combate do mesmo comandante perde o jogo.' },
  { en: 'Singleton', pt: 'Uma cópia de cada', kind: 'termo', desc: 'No Commander só pode haver 1 cópia de cada carta (exceto terrenos básicos e cartas que dizem o contrário).' },
  { en: 'Mulligan', pt: 'Mulligan', kind: 'termo', desc: 'Embaralhar a mão inicial e comprar de novo. No Commander o primeiro mulligan costuma ser grátis.' },
  { en: 'ETB (enters the battlefield)', pt: 'Ao entrar (no campo de batalha)', kind: 'termo', desc: 'Efeitos que acontecem quando a permanente entra em jogo.' },
];

const byEn = new Map(GLOSSARY.map((g) => [g.en.toLowerCase(), g]));

export function glossaryFor(keyword: string): GlossaryEntry | undefined {
  return byEn.get(keyword.toLowerCase());
}

// ---------- tipos ----------
const MAIN_TYPES: Record<string, { pt: string; fem: boolean }> = {
  Creature: { pt: 'Criatura', fem: true },
  Instant: { pt: 'Mágica Instantânea', fem: true },
  Sorcery: { pt: 'Feitiço', fem: false },
  Enchantment: { pt: 'Encantamento', fem: false },
  Artifact: { pt: 'Artefato', fem: false },
  Land: { pt: 'Terreno', fem: false },
  Planeswalker: { pt: 'Planeswalker', fem: false },
  Battle: { pt: 'Batalha', fem: true },
  Tribal: { pt: 'Tribal', fem: false },
  Kindred: { pt: 'Parentela', fem: true },
  Token: { pt: 'Ficha', fem: true },
};

const SUPER_TYPES: Record<string, [string, string]> = {
  Legendary: ['Lendário', 'Lendária'],
  Basic: ['Básico', 'Básica'],
  Snow: ['da Neve', 'da Neve'],
  World: ['Mundial', 'Mundial'],
};

const SUBTYPES: Record<string, string> = {
  Human: 'Humano', Elf: 'Elfo', Wizard: 'Mago', Warrior: 'Guerreiro', Soldier: 'Soldado',
  Zombie: 'Zumbi', Dragon: 'Dragão', Angel: 'Anjo', Demon: 'Demônio', Vampire: 'Vampiro',
  Beast: 'Fera', Cleric: 'Clérigo', Rogue: 'Ladino', Knight: 'Cavaleiro', Spirit: 'Espírito',
  Merfolk: 'Tritão', Cat: 'Felino', Dog: 'Cão', Bird: 'Ave', Druid: 'Druida', Shaman: 'Xamã',
  Horror: 'Horror', Giant: 'Gigante', Dwarf: 'Anão', Faerie: 'Fada', Insect: 'Inseto',
  Snake: 'Serpente', Wolf: 'Lobo', Warlock: 'Bruxo', Advisor: 'Conselheiro', Noble: 'Nobre',
  Pirate: 'Pirata', Dinosaur: 'Dinossauro', Hydra: 'Hidra', Sphinx: 'Esfinge', Golem: 'Golem',
  Construct: 'Constructo', Elemental: 'Elemental', Skeleton: 'Esqueleto', Rat: 'Rato',
  Squirrel: 'Esquilo', Fungus: 'Fungo', Treefolk: 'Árvore', Assassin: 'Assassino',
  Monk: 'Monge', Ninja: 'Ninja', Samurai: 'Samurai', Scout: 'Batedor', Artificer: 'Artífice',
  Equipment: 'Equipamento', Aura: 'Aura', Vehicle: 'Veículo', Saga: 'Saga', Food: 'Comida',
  Treasure: 'Tesouro', Clue: 'Pista', Shrine: 'Santuário', Class: 'Classe', Room: 'Sala',
  Forest: 'Floresta', Island: 'Ilha', Swamp: 'Pântano', Mountain: 'Montanha', Plains: 'Planície',
  Gate: 'Portão', Cave: 'Caverna', Desert: 'Deserto', Lesson: 'Lição', Adventure: 'Aventura',
  Arcane: 'Arcano', Background: 'Antecedente',
};

/** "Legendary Creature — Elf Druid" → "Criatura Lendária — Elfo Druida" */
export function translateTypeLine(typeLine: string): string {
  return typeLine
    .split(' // ')
    .map((part) => {
      const [left, right] = part.split(' — ');
      const words = left.trim().split(/\s+/);
      // "Criatura" sempre vem primeiro (ex.: Criatura Encantamento Lendária)
      const mains = words.filter((w) => MAIN_TYPES[w]).sort((a, b) => Number(b === 'Creature') - Number(a === 'Creature'));
      const supers = words.filter((w) => SUPER_TYPES[w]);
      const others = words.filter((w) => !MAIN_TYPES[w] && !SUPER_TYPES[w]);
      const fem = mains.length > 0 && MAIN_TYPES[mains[0]].fem;
      const out = [
        ...others,
        ...mains.map((m) => MAIN_TYPES[m].pt),
        ...supers.map((s) => SUPER_TYPES[s][fem ? 1 : 0]),
      ].join(' ');
      if (!right) return out;
      const subs = right
        .trim()
        .split(/\s+/)
        .map((s) => SUBTYPES[s] ?? s)
        .join(' ');
      return `${out} — ${subs}`;
    })
    .join(' // ');
}

/** Correções de termos que tradutores automáticos costumam errar. */
export const MT_FIXES: [RegExp, string][] = [
  [/\bdesenh(e|a|ar|ou|am|em)\b/gi, 'compr$1'],
  [/\bbiblioteca(s)?\b/gi, 'grimório$1'],
  [/\bcontador(es)?\b/gi, 'marcador$1'],
  [/\btokens?\b/gi, 'ficha'],
  [/\blanç(a|ar|ou|am|ado|ada)\b/gi, 'conjur$1'],
];

/**
 * Termos em inglês que protegemos antes da tradução automática e
 * trocamos direto pelo termo oficial em português.
 */
export const PROTECTED_TERMS: [RegExp, string][] = [
  [/\bspells\b/gi, 'mágicas'],
  [/\bspell\b/gi, 'mágica'],
  [/\bsorcer(y|ies)\b/gi, 'feitiço'],
  [/\binstants?\b(?! speed)/gi, 'mágica instantânea'],
  [/\blibrary\b/gi, 'grimório'],
  [/\bgraveyards?\b/gi, 'cemitério'],
  [/\bbattlefield\b/gi, 'campo de batalha'],
  [/\btokens\b/gi, 'fichas'],
  [/\btoken\b/gi, 'ficha'],
  [/\bmana value\b/gi, 'valor de mana'],
  [/\bcommand zone\b/gi, 'zona de comando'],
  [/\bupkeep\b/gi, 'manutenção'],
];

/** Concordância de gênero depois de trocar os termos protegidos (ex.: "da grimório" → "do grimório"). */
export const GENDER_FIXES: [RegExp, string][] = [
  [/\b(d|n)a (sua )?(grimório|cemitério|campo de batalha)/gi, '$1o $3'],
  [/\bsua (grimório|cemitério)/gi, 'seu $1'],
  [/\b(d|n)o (seu )?(ficha|mágica)/gi, '$1a $3'],
  [/\bseu (ficha|mágica)/gi, 'sua $1'],
  [/\bum (ficha|mágica)/gi, 'uma $1'],
];
