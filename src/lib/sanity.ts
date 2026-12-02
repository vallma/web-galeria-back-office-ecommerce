import { createClient } from '@sanity/client';

// L'ID de projecte i el dataset són públics (també surten al Studio). Es poden
// sobreescriure amb variables d'entorn, però per defecte apunten al projecte real,
// així les previsualitzacions de Vercel també tenen contingut.
const projectId = import.meta.env.PUBLIC_SANITY_PROJECT_ID || 'eg9ie07c';
const dataset = import.meta.env.PUBLIC_SANITY_DATASET || 'production';

export const sanityClient = createClient({
  projectId,
  dataset,
  useCdn: true,
  apiVersion: '2024-01-01',
});

// Dades d'exemple per treballar sense connexió (SANITY_FIXTURES=ruta/al/fitxer.json)
let fixtures: Record<string, unknown> | null = null;
async function loadFixtures() {
  const file = import.meta.env.SANITY_FIXTURES ?? process.env.SANITY_FIXTURES;
  if (!file || fixtures) return fixtures;
  const { readFile } = await import('node:fs/promises');
  fixtures = JSON.parse(await readFile(file, 'utf8'));
  return fixtures;
}

async function safeFetch<T>(key: string, query: string, params?: Record<string, unknown>, fallback: T = [] as unknown as T): Promise<T> {
  const fx = await loadFixtures();
  if (fx) {
    const v = fx[key];
    if (typeof v === 'function') return v(params) as T;
    if (key.endsWith('BySlug') && v && typeof v === 'object') {
      return ((v as Record<string, T>)[String(params?.slug)] ?? fallback) as T;
    }
    return (v ?? fallback) as T;
  }
  try {
    return await sanityClient.fetch<T>(query, params ?? {});
  } catch (err) {
    console.warn(`[sanity] ${key}:`, (err as Error).message);
    return fallback;
  }
}

// ── Tipus ───────────────────────────────────────────────────
export interface ArtistaRef { _id?: string; nom: string; slug: string }
export interface ExpoRef { _id: string; titol: string; slug: string }

export interface Obra {
  _id: string;
  _createdAt: string;
  titol: string;
  slug: string;
  preu?: number | null;
  preuAConsultar?: boolean;
  sold?: boolean;
  any?: number | null;
  tecnica?: string | null;
  dimensions?: string | null;
  alt?: number | null;
  ample?: number | null;
  profunditat?: number | null;
  edicio?: string | null;
  colors?: string[] | null;
  tipus?: string | null;
  img?: string | null;
  artista?: ArtistaRef | null;
  exposicio?: ExpoRef | null;
}

export interface ObraDetall extends Obra {
  imatges?: { url: string; alt?: string | null }[];
  imatgeDetall?: string | null;
  imatgeSala?: string | null;
  textCuratorial?: unknown[] | null;
  artista?: (ArtistaRef & { bioBreu?: string | null; bio?: unknown[] | null }) | null;
}

export interface Activitat {
  _id: string;
  titol: string;
  subtitol?: string | null;
  data: string;
  hora?: string | null;
  tipus?: string | null;
  enllacReserva?: string | null;
  exposicio?: ExpoRef | null;
}

export interface Exposicio {
  _id: string;
  titol: string;
  slug: string;
  subtitol?: string | null;
  dataInici: string;
  dataFi?: string | null;
  color?: string | null;
  descripcioBreve?: string | null;
  imatgePrincipal?: string | null;
  portada?: string | null;
  artistes?: ArtistaRef[];
}

// ── Fragments GROQ ──────────────────────────────────────────
const OBRA = `
  _id, _createdAt, titol, "slug": slug.current, preu, preuAConsultar, sold, any,
  tecnica, dimensions, alt, ample, profunditat, edicio, colors,
  "tipus": coalesce(tipus, select(
    categoria == "quadres" => "pintura",
    categoria == "escultures" => "escultura-ceramica",
    categoria == "edicions" => "obra-grafica",
    null
  )),
  "img": imatges[0].asset->url,
  artista->{ _id, nom, "slug": slug.current },
  exposicio->{ _id, titol, "slug": slug.current }
`;

const EXPO = `
  _id, titol, "slug": slug.current, subtitol, dataInici, dataFi, color, descripcioBreve,
  "imatgePrincipal": imatgePrincipal.asset->url,
  "portada": coalesce(portada.asset->url, imatgePrincipal.asset->url),
  artistes[]->{ _id, nom, "slug": slug.current }
`;

const ACTIVITAT = `
  _id, titol, subtitol, data, hora, tipus, enllacReserva,
  exposicio->{ _id, titol, "slug": slug.current }
`;

// Una exposició és "actual" si avui és entre l'inici i el final (inclosos)
const AVUI = `string::split(string(now()), "T")[0]`;

// Neteja petites imperfeccions de les dades (espais sobrants als títols)
function netejaObra<T extends Obra>(o: T): T {
  return { ...o, titol: o.titol?.trim(), tecnica: o.tecnica?.trim() || null, dimensions: o.dimensions?.trim() || null };
}
const perNom = (a: { nom: string }, b: { nom: string }) => a.nom.localeCompare(b.nom, 'ca');

// ── Obres ───────────────────────────────────────────────────
/** Totes les obres publicades: disponibles primer, venudes al final */
export async function getObres(): Promise<Obra[]> {
  const obres = await safeFetch<Obra[]>('getObres', `*[_type == "obra" && defined(slug.current)] | order(coalesce(sold, false) asc, _createdAt desc) { ${OBRA} }`);
  return obres.map(netejaObra);
}

export async function getObraBySlug(slug: string): Promise<ObraDetall | null> {
  const o = await safeFetch<ObraDetall | null>('getObraBySlug', `
    *[_type == "obra" && slug.current == $slug][0] {
      ${OBRA},
      "imatges": imatges[]{ "url": asset->url, alt },
      "imatgeDetall": imatgeDetall.asset->url,
      "imatgeSala": imatgeSala.asset->url,
      textCuratorial,
      artista->{ _id, nom, "slug": slug.current, bioBreu, bio }
    }
  `, { slug }, null);
  return o ? netejaObra(o) : null;
}

// ── Exposicions ─────────────────────────────────────────────
export async function getExposicions(): Promise<Exposicio[]> {
  return safeFetch('getExposicions', `*[_type == "exposicio" && defined(slug.current)] | order(dataInici desc) { ${EXPO} }`);
}

export async function getExposicioBySlug(slug: string) {
  const e = await safeFetch<(Exposicio & {
    descripcio?: unknown[] | null;
    entradeta?: string | null;
    lloc?: string | null;
    suport?: string | null;
    fullDeSala?: string | null;
    imatges?: string[] | null;
    destacat?: { imatge?: string | null; titol?: string | null; peu?: string | null } | null;
    obres: Obra[];
    activitats: Activitat[];
  }) | null>('getExposicioBySlug', `
    *[_type == "exposicio" && slug.current == $slug][0] {
      ${EXPO},
      descripcio, entradeta, lloc, suport,
      "fullDeSala": fullDeSala.asset->url,
      "imatges": imatges[].asset->url,
      destacat{ "imatge": imatge.asset->url, titol, peu },
      "obres": *[_type == "obra" && exposicio._ref == ^._id] | order(coalesce(sold, false) asc, _createdAt desc) { ${OBRA} },
      "activitats": *[_type == "activitat" && exposicio._ref == ^._id] | order(data asc) { ${ACTIVITAT} }
    }
  `, { slug }, null);
  return e ? { ...e, obres: (e.obres ?? []).map(netejaObra), artistes: e.artistes?.filter(Boolean) } : null;
}

/** Exposició per destacar: la que està en curs; si no n'hi ha, la propera; si tampoc, la més recent */
export async function getExposicioDestacada(): Promise<(Exposicio & { estat: 'actual' | 'propera' | 'anterior' }) | null> {
  const res = await safeFetch<{ actual: Exposicio | null; propera: Exposicio | null; ultima: Exposicio | null } | null>('getExposicioDestacada', `{
    "actual": *[_type == "exposicio" && dataInici <= ${AVUI} && (!defined(dataFi) || dataFi >= ${AVUI})] | order(dataInici desc)[0]{ ${EXPO} },
    "propera": *[_type == "exposicio" && dataInici > ${AVUI}] | order(dataInici asc)[0]{ ${EXPO} },
    "ultima": *[_type == "exposicio"] | order(dataInici desc)[0]{ ${EXPO} }
  }`, undefined, null);
  if (res?.actual) return { ...res.actual, estat: 'actual' };
  if (res?.propera) return { ...res.propera, estat: 'propera' };
  if (res?.ultima) return { ...res.ultima, estat: 'anterior' };
  return null;
}

// ── Agenda ──────────────────────────────────────────────────
export async function getActivitats(): Promise<Activitat[]> {
  return safeFetch('getActivitats', `*[_type == "activitat" && defined(data)] | order(data asc) { ${ACTIVITAT} }`);
}

// ── Artistes ────────────────────────────────────────────────
export async function getArtistes() {
  const llista = await safeFetch<{ _id: string; nom: string; slug: string; bioBreu?: string | null; foto?: string | null; nObres: number }[]>('getArtistes', `
    *[_type == "artista" && defined(slug.current)] | order(nom asc) {
      _id, nom, "slug": slug.current, bioBreu,
      "foto": foto.asset->url,
      "nObres": count(*[_type == "obra" && references(^._id) && sold != true])
    }
  `);
  return [...llista].sort(perNom);
}

export async function getArtistaBySlug(slug: string) {
  const a = await safeFetch<{
    _id: string; nom: string; slug: string; bioBreu?: string | null; bio?: unknown[] | null; foto?: string | null;
    exposicions: Exposicio[]; obres: Obra[];
  } | null>('getArtistaBySlug', `
    *[_type == "artista" && slug.current == $slug][0] {
      _id, nom, "slug": slug.current, bioBreu, bio, "foto": foto.asset->url,
      "exposicions": *[_type == "exposicio" && references(^._id)] | order(dataInici desc) { ${EXPO} },
      "obres": *[_type == "obra" && references(^._id)] | order(coalesce(sold, false) asc, _createdAt desc) { ${OBRA} }
    }
  `, { slug }, null);
  return a ? { ...a, obres: (a.obres ?? []).map(netejaObra), exposicions: a.exposicions ?? [] } : null;
}

// ── Revista (abans blog) ────────────────────────────────────
export async function getPosts() {
  return safeFetch<{ _id: string; titol: string; slug: string; dataPublicacio?: string; extracte?: string; categoria?: string; imatgePrincipal?: string }[]>('getPosts', `
    *[_type == "post" && defined(slug.current)] | order(dataPublicacio desc) {
      _id, titol, "slug": slug.current, dataPublicacio, extracte, categoria,
      "imatgePrincipal": imatgePrincipal.asset->url
    }
  `);
}

export async function getPostBySlug(slug: string) {
  return safeFetch<{ _id: string; titol: string; slug: string; dataPublicacio?: string; extracte?: string; categoria?: string; cos?: unknown[]; imatgePrincipal?: string } | null>('getPostBySlug', `
    *[_type == "post" && slug.current == $slug][0] {
      _id, titol, "slug": slug.current, dataPublicacio, extracte, categoria, cos,
      "imatgePrincipal": imatgePrincipal.asset->url
    }
  `, { slug }, null);
}

// ── La galeria ──────────────────────────────────────────────
export async function getPaginaEspai() {
  return safeFetch<{ titol?: string; cos?: unknown[]; imatges?: string[]; equip?: { nom?: string; carrec?: string; foto?: string }[] } | null>('getPaginaEspai', `*[_type == "paginaEspai"][0] {
    titol, cos, "imatges": imatges[].asset->url,
    equip[]{ nom, carrec, "foto": foto.asset->url }
  }`, {}, null);
}
