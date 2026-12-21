import { useDashboardData } from '../data/DashboardDataContext.js';
import { SUB_PAGES } from '../pages.js';
import { Link } from '../router.jsx';
import { Strip } from './Strip.jsx';
import './Hero.css';

/** Home page header: navy strip, headline finding and intro, and a card for each sub-page. */
export function Hero() {
  const data = useDashboardData();

  return (
    <header className="hero">
      <Strip />
      <div className="wrap">
        <div className="hero-text">
          <p className="eyebrow">Gherbal Initiative · Access to information, 2025</p>
          <h1>178 public bodies received 1,255 of our requests — and reported none of them to the Commission</h1>
          <p className="lede">
            Public bodies in Lebanon were asked to tell the National Anti-Corruption Commission how many requests for information
            they received and how many they answered. We compared what they said with our own records: how many requests
            Gherbal actually sent them, and how many actually got an answer.
          </p>
        </div>

        <nav className="pagelinks" aria-label="Pages">
          {SUB_PAGES.map((page) => (
            <Link key={page.path} className="pagelink" to={page.path} style={{ '--s': page.strip }}>
              <b>{page.title}</b>
              <span>{data ? page.description(data.stats) : '\u00a0'}</span>
              <span className="open">Open page</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
