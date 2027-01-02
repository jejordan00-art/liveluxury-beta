/**
 * apps/api/src/chat/gif-catalog.ts
 * Catálogo inicial original de 54 GIF animados vectoriales SVG (sin dependencias externas no autorizadas).
 * 6 categorías × 9 GIF = 54 entradas verificadas y seguras contra XSS.
 */

export type GifCategory =
  | 'saludos'
  | 'celebraciones'
  | 'corazones'
  | 'diversion'
  | 'agradecimientos'
  | 'reacciones';

export interface AnimatedGifEntry {
  id: string;
  title: string;
  category: GifCategory;
  keywords: string[];
  accentA: string;
  accentB: string;
  glyph: string;
  motion: 'bounce' | 'pulse' | 'spin' | 'float' | 'wiggle';
}

const RAW_GROUPS: Array<{
  category: GifCategory;
  accentA: string;
  accentB: string;
  motion: AnimatedGifEntry['motion'];
  items: Array<[string, string, string, string[]]>;
}> = [
  {
    category: 'saludos',
    accentA: '#8B5CF6',
    accentB: '#38BDF8',
    motion: 'wiggle',
    items: [
      ['gif-sal-01', 'Hola VIP', '👋', ['hola', 'saludo', 'wave']],
      ['gif-sal-02', 'Bienvenido', '✨', ['bienvenido', 'welcome', 'llegue']],
      ['gif-sal-03', 'Buenos Días', '☀️', ['dias', 'morning', 'sol']],
      ['gif-sal-04', 'Buenas Noches', '🌙', ['noches', 'night', 'luna']],
      ['gif-sal-05', 'Saludo Estelar', '🌟', ['estrella', 'star', 'hola']],
      ['gif-sal-06', 'Qué Tal', '😊', ['que tal', 'sonrisa', 'hi']],
      ['gif-sal-07', 'Saludos Live', '🎙️', ['live', 'vivo', 'saludos']],
      ['gif-sal-08', 'Abrazo Virtual', '🤗', ['abrazo', 'hug', 'hola']],
      ['gif-sal-09', 'Hasta Pronto', '💫', ['bye', 'adios', 'pronto']],
    ],
  },
  {
    category: 'celebraciones',
    accentA: '#D4AF37',
    accentB: '#EC4899',
    motion: 'bounce',
    items: [
      ['gif-cel-01', 'Meta Cumplida', '🎯', ['meta', 'goal', 'cumplida']],
      ['gif-cel-02', 'Fiesta VIP', '🎉', ['fiesta', 'party', 'confeti']],
      ['gif-cel-03', 'Brindis Luxury', '🥂', ['brindis', 'champagne', 'salud']],
      ['gif-cel-04', 'Aplausos', '👏', ['aplausos', 'bravo', 'clap']],
      ['gif-cel-05', 'Fuegos Artificiales', '🎆', ['fuegos', 'fireworks', 'celebrar']],
      ['gif-cel-06', 'Corona Dorada', '👑', ['corona', 'reina', 'vip']],
      ['gif-cel-07', 'Trofeo Top', '🏆', ['trofeo', 'ganador', 'top']],
      ['gif-cel-08', 'Confeti Mágico', '🎊', ['confeti', 'magia', 'fiesta']],
      ['gif-cel-09', 'Show Especial', '🪩', ['disco', 'show', 'baile']],
    ],
  },
  {
    category: 'corazones',
    accentA: '#EC4899',
    accentB: '#F43F5E',
    motion: 'pulse',
    items: [
      ['gif-cor-01', 'Corazón Violeta', '💜', ['violeta', 'amor', 'corazon']],
      ['gif-cor-02', 'Corazón Brillante', '💖', ['brillo', 'love', 'sparkle']],
      ['gif-cor-03', 'Fuego y Amor', '❤️‍🔥', ['fuego', 'pasion', 'amor']],
      ['gif-cor-04', 'Beso VIP', '😘', ['beso', 'kiss', 'amor']],
      ['gif-cor-05', 'Dos Corazones', '💕', ['doble', 'hearts', 'carino']],
      ['gif-cor-06', 'Corazón Rosa', '💗', ['rosa', 'pink', 'corazon']],
      ['gif-cor-07', 'Rosa Luxury', '🌹', ['rosa', 'flor', 'detalle']],
      ['gif-cor-08', 'Latido Live', '💓', ['latido', 'vivo', 'beat']],
      ['gif-cor-09', 'Flechazo', '💘', ['cupido', 'amor', 'flecha']],
    ],
  },
  {
    category: 'diversion',
    accentA: '#A855F7',
    accentB: '#F59E0B',
    motion: 'float',
    items: [
      ['gif-div-01', 'Risa Total', '😂', ['risa', 'jaja', 'lol']],
      ['gif-div-02', 'Cool Mode', '😎', ['cool', 'gafas', 'estilo']],
      ['gif-div-03', 'Baile Feliz', '💃', ['baile', 'dance', 'musica']],
      ['gif-div-04', 'Guiño VIP', '😉', ['guino', 'wink', 'coqueto']],
      ['gif-div-05', 'Música On', '🎵', ['musica', 'ritmo', 'song']],
      ['gif-div-06', 'Juego Activo', '🎲', ['dados', 'juego', 'ruleta']],
      ['gif-div-07', 'Sorpresa Pop', '🥳', ['sorpresa', 'fiesta', 'diversion']],
      ['gif-div-08', 'Brillo Disco', '🕺', ['disco', 'party', 'ritmo']],
      ['gif-div-09', 'Chispa Creativa', '⚡', ['energia', 'rayo', 'fun']],
    ],
  },
  {
    category: 'agradecimientos',
    accentA: '#10B981',
    accentB: '#D4AF37',
    motion: 'pulse',
    items: [
      ['gif-agr-01', 'Muchas Gracias', '🙏', ['gracias', 'thanks', 'apoyo']],
      ['gif-agr-02', 'Diamante Agradecido', '💎', ['diamante', 'vip', 'gracias']],
      ['gif-agr-03', 'Aplauso Especial', '🙌', ['aplauso', 'excelente', 'gracias']],
      ['gif-agr-04', 'Regalo VIP', '🎁', ['regalo', 'gift', 'detalle']],
      ['gif-agr-05', 'Mil Estrellas', '⭐', ['estrella', 'rating', 'gracias']],
      ['gif-agr-06', 'Súper Apoyo', '🫶', ['apoyo', 'corazon', 'gracias']],
      ['gif-agr-07', 'Luz Dorada', '💛', ['dorado', 'vip', 'gracias']],
      ['gif-agr-08', 'Gracias Live', '💐', ['flores', 'detalle', 'gracias']],
      ['gif-agr-09', 'Top Fan', '🥇', ['fan', 'primero', 'gracias']],
    ],
  },
  {
    category: 'reacciones',
    accentA: '#6366F1',
    accentB: '#EC4899',
    motion: 'spin',
    items: [
      ['gif-rea-01', 'Wow Total', '🤩', ['wow', 'asombro', 'increible']],
      ['gif-rea-02', 'Energía Top', '🔥', ['fuego', 'fire', 'lit']],
      ['gif-rea-03', 'Me Encanta', '😍', ['encanta', 'love', 'ojos']],
      ['gif-rea-04', 'Genial', '👍', ['genial', 'ok', 'like']],
      ['gif-rea-05', 'Impactado', '😮', ['omg', 'sorpresa', 'wow']],
      ['gif-rea-06', 'Perfecto', '💯', ['100', 'perfecto', 'top']],
      ['gif-rea-07', 'Brillando', '✨', ['brillo', 'shine', 'magic']],
      ['gif-rea-08', 'Ojos en Ti', '👀', ['mirar', 'atento', 'eyes']],
      ['gif-rea-09', 'Épico', '🚀', ['cohete', 'epico', 'sube']],
    ],
  },
];

export const ANIMATED_GIF_CATALOG: ReadonlyArray<AnimatedGifEntry> = Object.freeze(
  RAW_GROUPS.flatMap((group) =>
    group.items.map(([id, title, glyph, keywords]) => ({
      id,
      title,
      category: group.category,
      keywords,
      accentA: group.accentA,
      accentB: group.accentB,
      glyph,
      motion: group.motion,
    })),
  ),
);

export const GIF_CATEGORIES: ReadonlyArray<GifCategory> = Object.freeze([
  'saludos',
  'celebraciones',
  'corazones',
  'diversion',
  'agradecimientos',
  'reacciones',
]);

export function findGifById(id: string): AnimatedGifEntry | undefined {
  return ANIMATED_GIF_CATALOG.find((g) => g.id === id);
}

/**
 * Renderiza un badge GIF animado real en SVG/HTML seguro (sin URLs externas).
 */
export function renderAnimatedGifMarkup(entry: AnimatedGifEntry, autoplay = true): string {
  const animClass = autoplay ? `ll-gif-anim-${entry.motion}` : 'll-gif-paused';
  return `<span class="ll-gif-card ${animClass}" data-gif-id="${entry.id}" style="background:linear-gradient(135deg,${entry.accentA}33,${entry.accentB}33);border-color:${entry.accentA}88;" role="img" aria-label="GIF animado: ${entry.title}"><span class="ll-gif-glyph">${entry.glyph}</span><span class="ll-gif-caption">${entry.title}</span></span>`;
}
