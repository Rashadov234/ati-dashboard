import { useT } from '../i18n/i18n.js';

/**
 * Row of links under the home page header that jump to each chart further
 * down the page (it replaces the old sticky chapter bar).
 */
const ICON_PROPS = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
};

const CHART_LINKS = [
  {
    href: '#sieve',
    key: 'sieve',
    icon: (
      <svg {...ICON_PROPS} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M3 5h18l-7 8v6l-4 2v-8z" />
      </svg>
    ),
  },
  {
    href: '#envelopes',
    key: 'envelopes',
    icon: (
      <svg {...ICON_PROPS} strokeWidth="2" strokeLinejoin="round">
        <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    href: '#scale',
    key: 'scale',
    icon: (
      <svg {...ICON_PROPS} strokeWidth="2.2" strokeLinejoin="round">
        <path d="M12 4v16M7 20h10M4 7h16M6 7l-3 7h6zM18 7l-3 7h6z" />
      </svg>
    ),
  },
  {
    href: '#letters',
    key: 'letters',
    icon: (
      <svg {...ICON_PROPS} strokeWidth="2.2" strokeLinejoin="round">
        <rect x="3" y="5.5" width="18" height="13" rx="2" />
        <path d="M3.5 7l8.5 6 8.5-6" />
      </svg>
    ),
  },
];

/** Titles are in src/i18n under chartLinks.<key>. */
export function ChartLinks() {
  const t = useT();

  return (
    <nav className="wrap chartlinks" aria-label={t('nav.charts')}>
      {CHART_LINKS.map((link) => (
        <a key={link.href} className="chartlink" href={link.href}>
          <span className="chartlink-title">{t(`chartLinks.${link.key}`)}</span>
          <span className="chartlink-icon" aria-hidden="true">
            {link.icon}
          </span>
        </a>
      ))}
    </nav>
  );
}
