import { useEffect, useRef } from 'react';

/**
 * Page section with the standard title (with its accent bar) and subtitle.
 * The `id` is what the home page's chart links jump to.
 * `sectionRef` (optional) gives the parent access to the <section> element,
 * e.g. to start an animation when it scrolls into view.
 * The section fades up the first time it scrolls into view.
 */
export function Section({ id, title, subtitle, sectionRef, children }) {
  const ownRef = useRef(null);

  useEffect(() => {
    const section = ownRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.classList.add('in');
          observer.disconnect();
        }
      },
      { threshold: 0.08 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const setRefs = (element) => {
    ownRef.current = element;
    if (sectionRef) sectionRef.current = element;
  };

  return (
    <section id={id} ref={setRefs} className="reveal">
      <div className="wrap">
        <h2 className="sh">{title}</h2>
        {subtitle && <p className="sub">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
