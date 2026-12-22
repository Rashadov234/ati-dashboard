import { useCallback, useEffect, useLayoutEffect, useState } from 'react';
import { CaseFile } from './components/CaseFile.jsx';
import { ChartLinks } from './components/ChartLinks.jsx';
import { Crumbs } from './components/Crumbs.jsx';
import { Footer } from './components/Footer.jsx';
import { Hero } from './components/Hero.jsx';
import { TooltipProvider } from './components/Tooltip.jsx';
import { DashboardDataContext } from './data/DashboardDataContext.js';
import { useAtiData } from './data/useAtiData.js';
import { LOCALES, LocaleContext, translate } from './i18n/i18n.js';
import { SUB_PAGES } from './pages.js';
import { parsePath, usePathname } from './router.jsx';
import { AskedByOthers } from './sections/AskedByOthers/AskedByOthers.jsx';
import { Envelopes } from './sections/Envelopes/Envelopes.jsx';
import { Gaps } from './sections/Gaps/Gaps.jsx';
import { Ledger } from './sections/Ledger/Ledger.jsx';
import { Letters } from './sections/Letters/Letters.jsx';
import { NoFile } from './sections/NoFile/NoFile.jsx';
import { Scale } from './sections/Scale/Scale.jsx';
import { Sieve } from './sections/Sieve/Sieve.jsx';

/**
 * The site: a home page that tells the story, and four sub-pages for looking
 * things up (see pages.js), each in English (/en/…) and Arabic (/ar/…).
 * Any unknown path shows the home page.
 *
 * State kept here (rather than in a section) is state that more than one
 * part of the site changes:
 *   - envelopeMode / gapMode: kept here so the chosen view survives moving between pages
 *   - the case file: opened from tiles, gap rows, the body list and the no-file cards
 */
export default function App() {
  const { data, error } = useAtiData();
  const { locale, page } = parsePath(usePathname());

  const [envelopeMode, setEnvelopeMode] = useState('all');
  const [gapMode, setGapMode] = useState('under');

  const [caseFileBody, setCaseFileBody] = useState(null);
  const [isCaseFileOpen, setIsCaseFileOpen] = useState(false);

  const openCaseFile = useCallback((body) => {
    setCaseFileBody(body);
    setIsCaseFileOpen(true);
  }, []);
  const closeCaseFile = useCallback(() => setIsCaseFileOpen(false), []);

  const subPage = SUB_PAGES.find((candidate) => candidate.path === page.replace(/\/+$/, ''));
  const subPageTitle = subPage && translate(locale, `pages.${subPage.key}.title`);

  // Language and text direction of the whole document (Arabic reads right to left)
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = LOCALES[locale].dir;
  }, [locale]);

  // Browser-tab title follows the page and language.
  useEffect(() => {
    const siteTitle = translate(locale, 'meta.siteTitle');
    document.title = subPageTitle ? `${subPageTitle} · ${siteTitle}` : siteTitle;
  }, [locale, subPageTitle]);

  // A page change closes any open case file.
  useEffect(() => {
    setIsCaseFileOpen(false);
  }, [subPage]);

  let content;
  switch (subPage?.path) {
    case '/bodies':
      content = <Ledger onOpenBody={openCaseFile} />;
      break;
    case '/gaps':
      content = <Gaps mode={gapMode} onModeChange={setGapMode} onOpenBody={openCaseFile} />;
      break;
    case '/asked-by-others':
      content = <AskedByOthers />;
      break;
    case '/no-file':
      content = <NoFile onOpenBody={openCaseFile} />;
      break;
    default:
      content = (
        <>
          <Sieve />
          <Envelopes mode={envelopeMode} onModeChange={setEnvelopeMode} onOpenBody={openCaseFile} loadFailed={Boolean(error)} />
          <Scale />
          <Letters />
        </>
      );
  }

  return (
    <LocaleContext.Provider value={locale}>
    <DashboardDataContext.Provider value={data}>
      <TooltipProvider>
        {subPage ? (
          <Crumbs title={subPageTitle} />
        ) : (
          <>
            <Hero />
            <ChartLinks />
          </>
        )}

        {/* Keyed by page (not language), so each page starts fresh while switching language keeps searches and filters */}
        <main key={subPage?.path ?? '/'}>{content}</main>

        <Footer />
        <CaseFile body={caseFileBody} isOpen={isCaseFileOpen} onClose={closeCaseFile} />
      </TooltipProvider>
    </DashboardDataContext.Provider>
    </LocaleContext.Provider>
  );
}
