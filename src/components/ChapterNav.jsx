import { useEffect, useRef, useState } from 'react';
import './ChapterNav.css';

/** Sections listed in the sticky chapter bar, in page order. */
const CHAPTERS = [
  { id: 'sieve', label: 'Who drops out' },
  { id: 'findings', label: 'Key findings' },
  { id: 'envelopes', label: '324 bodies' },
  { id: 'scale', label: 'Said vs. recorded' },
  { id: 'letters', label: '2,857 requests' },
  { id: 'gaps', label: 'Biggest gaps' },
  { id: 'ledger', label: 'All bodies' },
  { id: 'others', label: 'Asked by others' },
  { id: 'ghosts', label: 'No file' },
];

/**
 * Sticky bar of links to each section. The link of the section in the middle
 * of the screen is highlighted, and on narrow screens the bar scrolls
 * sideways to keep it in view.
 */
export function ChapterNav() {
  const [activeId, setActiveId] = useState(null);
  const navRef = useRef(null);
  const linkRefs = useRef({});

  // Watch which section crosses the middle band of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );

    CHAPTERS.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  // Scroll the bar sideways (never the page) so the active link is centred.
  useEffect(() => {
    const nav = navRef.current;
    const link = linkRefs.current[activeId];
    if (nav && link) {
      nav.scrollTo({ left: link.offsetLeft - nav.clientWidth / 2 + link.clientWidth / 2 });
    }
  }, [activeId]);

  return (
    <div className="bar">
      <div className="wrap">
        <nav ref={navRef}>
          {CHAPTERS.map(({ id, label }) => (
            <a
              key={id}
              ref={(element) => {
                linkRefs.current[id] = element;
              }}
              href={`#${id}`}
              className={id === activeId ? 'on' : undefined}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
