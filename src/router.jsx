import { useEffect, useState } from 'react';

/**
 * A very small router: real URLs (/gaps, /bodies…) using the browser's
 * History API, so the project needs no routing library.
 *
 *   usePathname()   the current path, re-rendering when it changes
 *   navigate(to)    go to a path and scroll to the top
 *   <Link to="…">   an <a> that navigates without reloading the page
 *
 * On Vercel, vercel.json sends every path to index.html so that a sub-page
 * opened directly (or reloaded) still loads the app.
 */

const listeners = new Set();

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

export function Link({ to, onClick, ...props }) {
  const handleClick = (event) => {
    onClick?.(event);
    // Let the browser handle new-tab clicks (Ctrl/Cmd/Shift/middle click).
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return <a href={to} onClick={handleClick} {...props} />;
}
