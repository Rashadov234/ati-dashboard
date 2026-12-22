import { useDashboardData } from '../data/DashboardDataContext.js';
import { SUB_PAGES } from '../pages.js';
import { Link } from '../router.jsx';
import { Strip } from './Strip.jsx';
import './Hero.css';

/** Home page header: navy strip, headline finding, and a card for each sub-page. */
export function Hero() {
  const data = useDashboardData();

  return (
    <header className="hero">
      <Strip />
      <div className="wrap">
        <div className="hero-text">
          <h1>178 public bodies received 1,255 of our requests — and reported none of them to the Commission</h1>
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
