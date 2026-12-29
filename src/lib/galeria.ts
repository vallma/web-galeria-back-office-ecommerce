// Dades fixes de la galeria i utilitats compartides pel front.
// Quan calgui canviar un telèfon, horari o xarxa, es fa aquí i prou.

export const GALERIA = {
  nom: 'Espai Barri Vell',
  adreca: 'Plaça dels Lledoners, 1',
  cp: '17004 Girona',
  email: 'hola@espaibarrivell.com',
  telefon: '+34 648 869 034',
  telefonHref: 'tel:+34648869034',
  whatsapp: 'https://wa.me/34648869034',
  instagram: 'https://www.instagram.com/espaibarrivell/',
  artsy: 'https://www.artsy.net/partner/espai-barri-vell',
  butlleti: 'https://dashboard.mailerlite.com/forms/1577236/157103936389514477/share',
  mapa: 'https://www.google.com/maps/search/?api=1&query=Pla%C3%A7a%20dels%20Lledoners%2C%201%2C%2017004%20Girona',
  // Horari: 0 = diumenge … 6 = dissabte
  horari: {
    2: '10 a 13 h · 15 a 18 h',
    3: '10 a 13 h · 15 a 18 h',
    4: '10 a 13 h · 15 a 18 h',
    5: '10 a 13 h · 15 a 18 h',
    6: '11 a 19 h',
  } as Record<number, string>,
};

/** Enllaç mailto amb assumpte i cos ja escrits */
export function mailto(assumpte: string, cos = ''): string {
  const q = new URLSearchParams({ subject: assumpte, ...(cos ? { body: cos } : {}) });
  return `mailto:${GALERIA.email}?${q.toString().replace(/\+/g, '%20')}`;
}

/** URL d'imatge de Sanity redimensionada (evita servir originals de 4.000 px) */
export function img(url: string | undefined | null, w = 800): string | undefined {
  if (!url) return undefined;
  if (!url.includes('cdn.sanity.io')) return url;
  return `${url}?w=${w}&fit=max&auto=format&q=80`;
}

/** srcset per a imatges de Sanity */
export function srcset(url: string | undefined | null, widths = [400, 800, 1200, 1600]): string | undefined {
  if (!url || !url.includes('cdn.sanity.io')) return undefined;
  return widths.map((w) => `${img(url, w)} ${w}w`).join(', ');
}

// ── Formats de data en català ───────────────────────────────
const MESOS = ['de gener', 'de febrer', 'de març', "d'abril", 'de maig', 'de juny', 'de juliol', "d'agost", 'de setembre', "d'octubre", 'de novembre', 'de desembre'];
const DIES = ['DG', 'DL', 'DT', 'DC', 'DJ', 'DV', 'DS'];

function parseDate(iso: string): Date {
  // Les dates de Sanity (tipus date) arriben com a "2026-11-06": es llegeixen en hora local
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "6 de novembre" */
export function diaMes(iso?: string): string {
  if (!iso) return '';
  const d = parseDate(iso);
  return `${d.getDate()} ${MESOS[d.getMonth()]}`;
}

/** "6 de novembre a 31 de desembre 2026" (o només l'inici si no hi ha final) */
export function rangDates(inici?: string, fi?: string, separador = ' a '): string {
  if (!inici) return '';
  const a = parseDate(inici);
  if (!fi) return `${diaMes(inici)} ${a.getFullYear()}`;
  const b = parseDate(fi);
  const anyInici = a.getFullYear() !== b.getFullYear() ? ` ${a.getFullYear()}` : '';
  return `${diaMes(inici)}${anyInici}${separador}${diaMes(fi)} ${b.getFullYear()}`;
}

/** Agenda: { dia: "DL", data: "7.12" } */
export function diaAgenda(iso: string): { dia: string; data: string } {
  const d = parseDate(iso);
  return { dia: DIES[d.getDay()], data: `${d.getDate()}.${d.getMonth() + 1}` };
}

/** Data d'avui com a "AAAA-MM-DD" (hora de Madrid), per comparar amb dates de Sanity */
export function avuiISO(): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
}

export function formatPreu(preu?: number | null): string {
  if (typeof preu !== 'number') return '';
  // Els preus rodons surten sense decimals; els altres, amb cèntims (229,90 €), com es cobren
  const decimals = Number.isInteger(preu) ? 0 : 2;
  return `${preu.toLocaleString('ca-ES', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} €`;
}

// ── Obres: tipus, mides, colors ─────────────────────────────
export const TIPUS = [
  { value: 'pintura', label: 'Pintura' },
  { value: 'escultura-ceramica', label: 'Escultura i ceràmica' },
  { value: 'textil', label: 'Tèxtil' },
  { value: 'obra-grafica', label: 'Obra gràfica' },
] as const;

export const COLORS = [
  { value: 'blau', label: 'Blau', hex: '#63BAEA' },
  { value: 'verd', label: 'Verd', hex: '#4D9693' },
  { value: 'vermell', label: 'Vermell', hex: '#E23742' },
  { value: 'taronja', label: 'Taronja', hex: '#EB7C06' },
  { value: 'groc', label: 'Groc', hex: '#FDC62D' },
  { value: 'negre', label: 'Negre', hex: '#111111' },
] as const;

/** Colors de fons per a cada exposició (es trien al back office) */
export const COLORS_EXPOSICIO: Record<string, { bg: string; fg: string }> = {
  blau: { bg: '#63BAEA', fg: '#111111' },
  groc: { bg: '#FDC62D', fg: '#111111' },
  verd: { bg: '#4D9693', fg: '#FFFFFF' },
  vermell: { bg: '#E23742', fg: '#FFFFFF' },
  taronja: { bg: '#EB7C06', fg: '#111111' },
  calc: { bg: '#F3F3F1', fg: '#111111' },
};
export function colorExposicio(nom?: string | null) {
  return COLORS_EXPOSICIO[nom ?? ''] ?? COLORS_EXPOSICIO.blau;
}

/**
 * Tipus de l'obra: el que s'ha triat al back office o, si està buit, deduït de la tècnica
 * (perquè els filtres funcionin amb les obres antigues). El camp del back office sempre mana.
 */
export function tipusObra(o: { tipus?: string | null; tecnica?: string | null }): string {
  if (o.tipus) return o.tipus;
  const t = (o.tecnica ?? '').toLowerCase();
  if (!t) return '';
  if (/impr[eè]?s+i[oó]|digital|giclée|giclee|gravat|serigraf|litograf|aiguafort|xilograf|linograf|monotip|edici[oó]/.test(t)) return 'obra-grafica';
  if (/cer[aà]mica|gres\b|porcellana|escultura|bronze|terracota|talla/.test(t)) return 'escultura-ceramica';
  if (/t[eè]xtil|tap[ií]s|brodat|teixit|llana|fil\b/.test(t)) return 'textil';
  if (/sobre (tela|paper|fusta|tauler|cart[oó]|llenç)|\boli\b|acr[ií]lic|aquarel|t[eè]cnica mixta|tremp|guaix|pastel|tinta/.test(t)) return 'pintura';
  return '';
}

// Formats de paper habituals (costat llarg en cm)
const FORMATS_PAPER: Record<string, number> = { a0: 118.9, a1: 84.1, a2: 59.4, a3: 42, a4: 29.7, a5: 21, a6: 14.8 };

/** Costat més llarg en cm: dels camps numèrics o, si no n'hi ha, del text "80 × 60 cm" */
export function costatMax(o: { alt?: number | null; ample?: number | null; dimensions?: string | null }): number | null {
  const nums = [o.alt, o.ample].filter((n): n is number => typeof n === 'number' && n > 0);
  if (nums.length) return Math.max(...nums);
  if (!o.dimensions || /\bin\b|polz/i.test(o.dimensions)) return null;
  const format = o.dimensions.trim().toLowerCase().match(/^(a[0-6])\b/);
  if (format) return FORMATS_PAPER[format[1]];
  const trobats = (o.dimensions.match(/\d+(?:[.,]\d+)?/g) ?? []).map((n) => parseFloat(n.replace(',', '.')));
  const valids = trobats.filter((n) => n > 0 && n < 2000);
  return valids.length ? Math.max(...valids) : null;
}

export function midaCategoria(cm: number | null): 'petita' | 'mitjana' | 'gran' | '' {
  if (cm == null) return '';
  if (cm <= 40) return 'petita';
  if (cm <= 100) return 'mitjana';
  return 'gran';
}

/** Text de mides: "80 × 60 cm · 31,5 × 23,6 in" a partir dels camps numèrics, o el text lliure */
export function textMides(o: { alt?: number | null; ample?: number | null; profunditat?: number | null; dimensions?: string | null }, ambPolzades = false): string {
  const parts = [o.alt, o.ample, o.profunditat].filter((n): n is number => typeof n === 'number' && n > 0);
  if (parts.length >= 2) {
    const fmt = (n: number) => n.toLocaleString('ca-ES', { maximumFractionDigits: 1 });
    const cm = `${parts.map(fmt).join(' × ')} cm`;
    if (!ambPolzades) return cm;
    return `${cm} · ${parts.map((n) => fmt(n / 2.54)).join(' × ')} in`;
  }
  return o.dimensions ?? '';
}
