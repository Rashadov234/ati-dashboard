import { SITE_TITLE } from '../pages.js';
import { Link } from '../router.jsx';
import { Strip } from './Strip.jsx';

/** Top of every sub-page: the navy strip, a Back button and the breadcrumb trail. */
export function Crumbs({ title }) {
  return (
    <>
      <Strip />
      <nav className="wrap crumbs" aria-label="Breadcrumb">
        <Link className="crumbs-back" to="/">
          <span aria-hidden="true">←</span> Back
        </Link>
        <ol>
          <li>
            <Link to="/">{SITE_TITLE}</Link>
          </li>
          <li aria-current="page">{title}</li>
        </ol>
      </nav>
    </>
  );
}
