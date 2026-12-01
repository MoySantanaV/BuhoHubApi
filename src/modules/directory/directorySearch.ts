import { PROFESSION_CATEGORIES } from '../../shared/constants/professionCategories.js';

/**
 * Búsqueda de texto del directorio público. Lo que escribe la gente se parte en palabras y cada palabra
 * tiene que aparecer en algún dato público del perfil: nombre del negocio o de la persona, profesión,
 * categoría (o sus sinónimos), ciudad, estado, colonia, zona, descripción o el nombre de un servicio.
 * No distingue mayúsculas ni acentos: "clinica ruiz" encuentra "Clínica Ruíz".
 */

export const MAX_QUERY_LENGTH = 60;
const MAX_WORDS = 5;
const MIN_WORD = 2;

// Palabras que no dicen nada por sí solas ("dentista en guadalajara" busca dentista y guadalajara).
// "unas" no va: sin acento es "uñas".
const STOP_WORDS = new Set([
    'de',
    'del',
    'la',
    'las',
    'el',
    'los',
    'en',
    'y',
    'o',
    'con',
    'para',
    'por',
    'un',
    'una',
    'al',
    'a',
]);

/** Minúsculas, sin acentos y con espacios simples */
export const normalizeText = (value: string): string =>
    value
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

/** Palabras a buscar: sin acentos, sin palabras vacías, sin repetir y con tope */
export const searchWords = (query: string): string[] => {
    const words = normalizeText(query.slice(0, MAX_QUERY_LENGTH))
        .split(/[^a-z0-9ñ]+/)
        .filter((word) => word.length >= MIN_WORD && !STOP_WORDS.has(word));
    return [...new Set(words)].slice(0, MAX_WORDS);
};

const ACCENTS: Record<string, string> = {
    a: '[aáàäâ]',
    e: '[eéèëê]',
    i: '[iíìïî]',
    o: '[oóòöô]',
    u: '[uúùüû]',
    n: '[nñ]',
};

/**
 * Expresión que encuentra la palabra dentro de un texto guardado con o sin acentos. La palabra ya viene
 * limpia (solo letras y números), pero igual se escapa cualquier otro carácter: nadie puede meter una regex.
 */
export const accentInsensitive = (word: string): RegExp =>
    new RegExp([...word].map((char) => ACCENTS[char] ?? char.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join(''), 'i');

/** Categorías cuyo nombre o sinónimos contienen la palabra ("barbero" → barbería) */
export const categoriesFor = (word: string): string[] =>
    word.length < 3
        ? []
        : PROFESSION_CATEGORIES.filter(
              (category) =>
                  normalizeText(category.label).includes(word) ||
                  category.aliases.some((alias) => normalizeText(alias).includes(word))
          ).map((category) => category.id);

// Datos públicos del perfil donde se busca cada palabra
export const SEARCH_FIELDS = [
    'businessProfile.businessName',
    'businessProfile.name',
    'businessProfile.profession',
    'businessProfile.customCategory',
    'businessProfile.city',
    'businessProfile.state',
    'businessProfile.neighborhood',
    'businessProfile.serviceArea',
    'businessProfile.about',
] as const;
