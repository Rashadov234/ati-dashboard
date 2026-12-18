import './Hero.css';

/** The four headline figures; each links to the section that explains it. */
const HEADLINE_FIGURES = [
  { value: '286', label: 'bodies compared', stripColor: '#0c9fc1', href: '#envelopes' },
  { value: '108', label: 'gave the Commission a number we can check', stripColor: '#57b384', href: '#envelopes' },
  { value: '178', label: 'reported nothing, though we sent them requests', stripColor: '#c25b5b', href: '#envelopes' },
  { value: '95', label: 'reported requests, all from people other than us', stripColor: '#9a89cf', href: '#others' },
];

/** Page header: navy strip, headline finding, intro and headline figures. */
export function Hero() {
  return (
    <header className="hero">
      <div className="wrap">
        <div className="hgrid">
          <div>
            <p className="eyebrow">Gherbal Initiative · Access to information, 2025</p>
            <h1>178 public bodies received 1,255 of our requests — and reported none of them to the Commission</h1>
            <p className="lede">
              Public bodies in Lebanon were asked to tell the National Anti-Corruption Commission how many requests for information
              they received and how many they answered. We compared what they said with our own records: how many requests
              Gherbal actually sent them, and how many actually got an answer.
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
