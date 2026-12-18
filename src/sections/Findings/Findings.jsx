import { useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import './Findings.css';

/**
 * The six findings. Clicking one stamps it, then scrolls to the section that
 * shows the evidence, switching that section to the right view first.
 *
 *   target         id of the section to scroll to
 *   envelopeMode   view to switch the "324 envelopes" section to (optional)
 *   gapMode        tab to switch the "widest gaps" section to (optional)
 */
const FINDINGS = [
  {
    figure: '178',
    text: 'bodies received 1,255 Gherbal requests between them and declared none to the Commission.',
    linkText: 'See the envelopes →',
    target: 'envelopes',
    envelopeMode: 'said',
  },
  {
    figure: '156',
    text: 'requests went to Alfa (MIC 1), which declared nothing — the widest denial on the board.',
    linkText: 'See the gaps →',
    target: 'gaps',
    gapMode: 'none',
  },
  {
    figure: '18 vs 118',
    text: 'Ogero admitted 18 requests; Gherbal alone filed 118 — the widest gap among bodies that declared at all.',
    linkText: 'See the gaps →',
    target: 'gaps',
    gapMode: 'under',
  },
  {
    figure: '89% vs 61%',
    text: 'The answer rate these bodies claim, against the rate Gherbal actually got from the same bodies.',
    linkText: 'Tip the scale →',
    target: 'scale',
  },
  {
    figure: '40',
    text: 'bodies declared more than we sent — the difference is journalists, researchers and individuals.',
    linkText: 'Split the 108 →',
    target: 'envelopes',
    envelopeMode: 'split',
  },
  {
    figure: '12',
    text: "bodies whose figures match Gherbal's exactly. Twelve, out of 324.",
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
    <Section id="findings" title="Six findings, sifted" subtitle="Tap a finding to stamp it and jump to the evidence.">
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
