/**
 * Page section with the standard title (with its accent bar) and subtitle.
 * The `id` is what the chapter bar links and scrolls to.
 * `sectionRef` (optional) gives the parent access to the <section> element,
 * e.g. to start an animation when it scrolls into view.
 */
export function Section({ id, title, subtitle, sectionRef, children }) {
  return (
    <section id={id} ref={sectionRef}>
      <div className="wrap">
        <h2 className="sh">{title}</h2>
        {subtitle && <p className="sub">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
