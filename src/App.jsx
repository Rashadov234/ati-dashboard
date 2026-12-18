import { useCallback, useState } from 'react';
import { CaseFile } from './components/CaseFile.jsx';
import { ChapterNav } from './components/ChapterNav.jsx';
import { Footer } from './components/Footer.jsx';
import { Hero } from './components/Hero.jsx';
import { TooltipProvider } from './components/Tooltip.jsx';
import { DashboardDataContext } from './data/DashboardDataContext.js';
import { useAtiData } from './data/useAtiData.js';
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
 * The whole page, top to bottom.
 *
 * State kept here (rather than in a section) is state that more than one
 * part of the page changes:
 *   - envelopeMode / gapMode: set by their own buttons and by the six findings
 *   - the case file: opened from tiles, gap rows, the ledger and the no-file cards
 */
export default function App() {
  const { data, error } = useAtiData();

  const [envelopeMode, setEnvelopeMode] = useState('all');
  const [gapMode, setGapMode] = useState('under');

  const [caseFileBody, setCaseFileBody] = useState(null);
  const [isCaseFileOpen, setIsCaseFileOpen] = useState(false);

  const openCaseFile = useCallback((body) => {
    setCaseFileBody(body);
    setIsCaseFileOpen(true);
  }, []);
  const closeCaseFile = useCallback(() => setIsCaseFileOpen(false), []);

  return (
    <DashboardDataContext.Provider value={data}>
      <TooltipProvider>
        <Hero />
        <ChapterNav />

        <Sieve />
        <Findings onEnvelopeModeChange={setEnvelopeMode} onGapModeChange={setGapMode} />
        <Envelopes mode={envelopeMode} onModeChange={setEnvelopeMode} onOpenBody={openCaseFile} loadFailed={Boolean(error)} />
        <Scale />
        <Letters />
        <Gaps mode={gapMode} onModeChange={setGapMode} onOpenBody={openCaseFile} />
        <Ledger onOpenBody={openCaseFile} />
        <AskedByOthers />
        <NoFile onOpenBody={openCaseFile} />

        <Footer />
        <CaseFile body={caseFileBody} isOpen={isCaseFileOpen} onClose={closeCaseFile} />
      </TooltipProvider>
    </DashboardDataContext.Provider>
  );
}
