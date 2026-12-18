import './Hero.css';

/** The four headline figures; each links to the section that explains it. */
const HEADLINE_FIGURES = [
  { value: '286', label: 'bodies compared', stripColor: '#0c9fc1', href: '#envelopes' },
  { value: '108', label: 'declared a number we can check', stripColor: '#57b384', href: '#envelopes' },
  { value: '178', label: 'declared nothing though we wrote', stripColor: '#c25b5b', href: '#envelopes' },
  { value: '95', label: 'declared requests we never sent', stripColor: '#9a89cf', href: '#others' },
];

/** Page header: navy strip, headline finding, intro and headline figures. */
export function Hero() {
  return (
    <header className="hero">
      <div className="wrap">
        <div className="hgrid">
          <div>
            <p className="eyebrow">Gherbal Initiative · Access to information, 2025</p>
            <h1>178 bodies got 1,255 of our requests — and told the Commission they got none</h1>
            <p className="lede">
              Every public body declared to the National Anti-Corruption Commission how many information requests it received
              and answered. We set those declarations against what Gherbal actually filed and actually got back.
            </p>
          </div>

          <div className="figs">
            {HEADLINE_FIGURES.map((figure) => (
              <a
                key={figure.label}
                className="fig"
                href={figure.href}
                style={{ '--s': figure.stripColor, textDecoration: 'none' }}
              >
                <b>{figure.value}</b>
                <span>{figure.label}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}
