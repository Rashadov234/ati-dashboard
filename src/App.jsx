import { useCallback, useEffect, useState } from 'react';
import { CaseFile } from './components/CaseFile.jsx';
import { ChartLinks } from './components/ChartLinks.jsx';
import { Crumbs } from './components/Crumbs.jsx';
import { Footer } from './components/Footer.jsx';
import { Hero } from './components/Hero.jsx';
import { TooltipProvider } from './components/Tooltip.jsx';
import { DashboardDataContext } from './data/DashboardDataContext.js';
import { useAtiData } from './data/useAtiData.js';
import { SITE_TITLE, SUB_PAGES } from './pages.js';
import { usePathname } from './router.jsx';
import { AskedByOthers } from './sections/AskedByOthers/AskedByOthers.jsx';
import { Envelopes } from './sections/Envelopes/Envelopes.jsx';
import { Findings } from './sections/Findings/Findings.jsx';
import { Gaps } from './sections/Gaps/Gaps.jsx';
import { Ledger } from './sections/Ledger/Ledger.jsx';
import { Letters } from './sections/Letters/Letters.jsx';
import { NoFile } from './sections/NoFile/NoFile.jsx';
import { Scale } from './sections/Scale/Scale.jsx';
import { Sieve } from './sections/Sieve/Sieve.jsx';

/**
 * The site: a home page that tells the story, and four sub-pages for looking
 * things up (see pages.js). Any unknown path shows the home page.
 *
 * State kept here (rather than in a section) is state that more than one
 * part of the site changes:
 *   - envelopeMode / gapMode: set by their own buttons and by the six findings
 *   - the case file: opened from tiles, gap rows, the body list and the no-file cards
 */
export default function App() {
  const { data, error } = useAtiData();
  const pathname = usePathname();

  const [envelopeMode, setEnvelopeMode] = useState('all');
  const [gapMode, setGapMode] = useState('under');

  const [caseFileBody, setCaseFileBody] = useState(null);
  const [isCaseFileOpen, setIsCaseFileOpen] = useState(false);

  const openCaseFile = useCallback((body) => {
    setCaseFileBody(body);
    setIsCaseFileOpen(true);
  }, []);
  const closeCaseFile = useCallback(() => setIsCaseFileOpen(false), []);

  const subPage = SUB_PAGES.find((page) => page.path === pathname.replace(/\/+$/, ''));

  // Browser-tab title follows the page; a page change closes any open case file.
  useEffect(() => {
    document.title = subPage ? `${subPage.title} · ${SITE_TITLE}` : SITE_TITLE;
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
          <Findings onEnvelopeModeChange={setEnvelopeMode} onGapModeChange={setGapMode} />
          <Envelopes mode={envelopeMode} onModeChange={setEnvelopeMode} onOpenBody={openCaseFile} loadFailed={Boolean(error)} />
          <Scale />
          <Letters />
        </>
      );
  }

  return (
    <DashboardDataContext.Provider value={data}>
      <TooltipProvider>
        {subPage ? (
          <Crumbs title={subPage.title} />
        ) : (
          <>
            <Hero />
            <ChartLinks />
          </>
        )}

        {/* Keyed by page, so each page starts fresh (animations replay, scroll positions reset) */}
        <main key={subPage?.path ?? '/'}>{content}</main>

        <Footer />
        <CaseFile body={caseFileBody} isOpen={isCaseFileOpen} onClose={closeCaseFile} />
      </TooltipProvider>
    </DashboardDataContext.Provider>
  );
}
