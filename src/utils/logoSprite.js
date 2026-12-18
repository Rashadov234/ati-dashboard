/**
 * All body logos are packed into a single image, public/logos.webp:
 * a grid of `sprite.cols` × `sprite.rows` squares. These helpers build the
 * CSS that shows one square at a given on-screen size.
 */

const SPRITE_URL = `${import.meta.env.BASE_URL}logos.webp`;

/** Inline style that shows logo number `logoIndex` at `size` pixels. Empty when there is no logo. */
export function logoSpriteStyle(logoIndex, size, sprite) {
  if (logoIndex < 0 || !sprite) return {};

  const column = logoIndex % sprite.cols;
  const row = Math.floor(logoIndex / sprite.cols);

  return {
    backgroundImage: `url(${SPRITE_URL})`,
    backgroundSize: `${sprite.cols * size}px ${sprite.rows * size}px`,
    backgroundPosition: `-${column * size}px -${row * size}px`,
  };
}

/**
 * Two-letter fallback shown when a body has no logo.
 * Leading words such as "وزارة" (ministry) or "بلدية" (municipality) are skipped
 * so the letters are more distinctive.
 */
export function bodyInitials(name) {
  return (name || '')
    .replace(/^(وزارة|بلدية|مؤسسة|المديرية العامة|هيئة)\s+/, '')
    .trim()
    .slice(0, 2);
}
