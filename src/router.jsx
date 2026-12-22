import { useEffect, useState } from 'react';
import { DEFAULT_LOCALE, isLocale, useLocale } from './i18n/i18n.js';

/**
 * A very small router: real URLs (/en/gaps, /ar/bodies…) using the browser's
 * History API, so the project needs no routing library. Every URL starts
 * with the language: /en/… or /ar/….
 *
 *   usePathname()        the current path, re-rendering when it changes
 *   parsePath(path)      → { locale, page }: '/ar/gaps' → { locale: 'ar', page: '/gaps' }
 *   localePath(l, page)  → the URL of a page in a language: ('ar', '/gaps') → '/ar/gaps'
 *   navigate(to)         go to a URL and scroll to the top
 *   <Link to="/gaps">    an <a> to a page in the current language (or in `locale`)
 *
 * On Vercel, vercel.json sends every path to index.html so that a sub-page
 * opened directly (or reloaded) still loads the app.
 */

const listeners = new Set();

export function parsePath(pathname) {
  const [, first = '', ...rest] = pathname.split('/');
  const locale = isLocale(first) ? first : DEFAULT_LOCALE;
  const pageParts = isLocale(first) ? rest : [first, ...rest];
  const page = `/${pageParts.filter(Boolean).join('/')}`;
  return { locale, page };
}

export function localePath(locale, page) {
  return page === '/' ? `/${locale}/` : `/${locale}${page}`;
}

/**
 * Old links without a language (/, /gaps) are rewritten in place to the
 * default language (/en/, /en/gaps). Called once before the first render.
 */
export function addLocaleToUrl() {
  const first = window.location.pathname.split('/')[1];
  if (isLocale(first)) return;
  const { locale, page } = parsePath(window.location.pathname);
  window.history.replaceState(null, '', localePath(locale, page) + window.location.search + window.location.hash);
}

export function navigate(to) {
  if (to !== window.location.pathname) {
    window.history.pushState(null, '', to);
    listeners.forEach((listener) => listener());
  }
  window.scrollTo(0, 0);
}

export function usePathname() {
  const [pathname, setPathname] = useState(window.location.pathname);

  useEffect(() => {
    const update = () => setPathname(window.location.pathname);
    listeners.add(update);
    window.addEventListener('popstate', update);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
    };
  }, []);

  return pathname;
}

/**
 * @param to      a page path without the language ('/', '/gaps')
 * @param locale  optional: link to the page in this language instead of the current one
 */
export function Link({ to, locale, onClick, ...props }) {
  const currentLocale = useLocale();
  const href = localePath(locale ?? currentLocale, to);

  const handleClick = (event) => {
    onClick?.(event);
    // Let the browser handle new-tab clicks (Ctrl/Cmd/Shift/middle click).
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigate(href);
  };

  return <a href={href} onClick={handleClick} {...props} />;
}
