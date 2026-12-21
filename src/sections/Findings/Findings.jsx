import { useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { navigate } from '../../router.jsx';
import './Findings.css';

/**
 * The six findings. Clicking one stamps it, then scrolls to the section that
 * shows the evidence, switching that section to the right view first.
 *
 *   target         id of the section to scroll to (on the home page)
 *   page           sub-page to open instead of scrolling (optional)
 *   envelopeMode   view to switch the "324 envelopes" section to (optional)
 *   gapMode        tab to switch the "widest gaps" section to (optional)
 */
const FINDINGS = [
  {
    figure: '178',
    text: 'bodies received 1,255 requests from Gherbal between them, and reported none of them to the Commission.',
    linkText: 'See the envelopes →',
    target: 'envelopes',
    envelopeMode: 'said',
  },
  {
    figure: '156',
    text: 'requests went to Alfa (MIC 1), which reported nothing — the most of any body that stayed silent.',
    linkText: 'Open Biggest gaps →',
    page: '/gaps',
    gapMode: 'none',
  },
  {
    figure: '18 vs 118',
    text: 'Ogero reported 18 requests, but Gherbal alone sent it 118 — the biggest gap among bodies that reported any number.',
    linkText: 'Open Biggest gaps →',
    page: '/gaps',
    gapMode: 'under',
  },
  {
    figure: '89% vs 61%',
    text: 'These bodies say they answered 89% of requests. From the very same bodies, Gherbal got answers to only 61%.',
    linkText: 'Tip the scale →',
    target: 'scale',
  },
  {
    figure: '40',
    text: 'bodies reported more requests than we sent — the extra most likely came from journalists, researchers and citizens.',
    linkText: 'Split the 108 →',
    target: 'envelopes',
    envelopeMode: 'split',
  },
  {
    figure: '12',
    text: "bodies whose numbers match Gherbal's exactly — just 12 of the 108 that reported a number.",
    linkText: 'Split the 108 →',
    target: 'envelopes',
    envelopeMode: 'split',
  },
];

const STAMP_DURATION_MS = 500; // wait for the stamp before scrolling away

/**
 * @param onEnvelopeModeChange  switches the "324 envelopes" view
 * @param onGapModeChange       switches the "widest gaps" tab
 */
export function Findings({ onEnvelopeModeChange, onGapModeChange }) {
  return (
    <Section id="findings" title="Six key findings" subtitle="The main results in brief. Tap any card to jump to the evidence behind it.">
      <div className="finds">
        {FINDINGS.map((finding) => (
          <FindingCard
            key={finding.figure}
            finding={finding}
            onEnvelopeModeChange={onEnvelopeModeChange}
            onGapModeChange={onGapModeChange}
          />
        ))}
      </div>
    </Section>
  );
}

function FindingCard({ finding, onEnvelopeModeChange, onGapModeChange }) {
  const reducedMotion = usePrefersReducedMotion();
  // Counts clicks; changing the stamp's key restarts its animation on every click.
  const [stampCount, setStampCount] = useState(0);

  const handleClick = () => {
    setStampCount((count) => count + 1);

    setTimeout(
      () => {
        if (finding.gapMode) onGapModeChange(finding.gapMode);
        if (finding.envelopeMode) onEnvelopeModeChange(finding.envelopeMode);
        if (finding.page) {
          navigate(finding.page);
          return;
        }
        document.getElementById(finding.target).scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      },
      reducedMotion ? 0 : STAMP_DURATION_MS,
    );
  };

  return (
    <button type="button" className={stampCount > 0 ? 'card find hit' : 'card find'} onClick={handleClick}>
      <span key={stampCount} className="stamp">
        SIFTED
      </span>
      <b>{finding.figure}</b>
      <p>{finding.text}</p>
      <small>{finding.linkText}</small>
    </button>
  );
}
