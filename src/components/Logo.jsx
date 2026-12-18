import { useDashboardData } from '../data/DashboardDataContext.js';
import { bodyInitials, logoSpriteStyle } from '../utils/logoSprite.js';

/**
 * A body's logo square, cut from the logo sprite. Bodies without a logo
 * show two initials instead.
 *
 * @param body  a normalized body
 * @param size  logo size in pixels (must match the CSS size of the square)
 */
export function Logo({ body, size }) {
  const data = useDashboardData();
  const hasLogo = body.logoIndex >= 0;

  return (
    <span className="lg" style={logoSpriteStyle(body.logoIndex, size, data?.logoSprite)}>
      {hasLogo ? '' : bodyInitials(body.name)}
    </span>
  );
}
