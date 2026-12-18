import { useRef, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useCountUp } from '../../hooks/useCountUp.js';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { formatNumber } from '../../utils/format.js';
import { AnswersDontAddUp } from './AnswersDontAddUp.jsx';
import './Scale.css';

/** Totals over the 108 bodies that declared a number and that Gherbal filed with. */
const SCALE_MODES = {
  requests: {
    declared: 2354,
    gherbal: 1456,
    note: 'They say they received 2,354 requests; Gherbal alone filed 1,456 of them — 62% of everything they admit.',
  },
  answers: {
    declared: 2095,
    gherbal: 883,
    note: 'They say they answered 2,095. Gherbal got answers to 883 of its 1,456 — the scale tips harder.',
  },
};

const MODE_OPTIONS = [
  { value: 'requests', label: 'Requests' },
  { value: 'answers', label: 'Answers' },
];

const MAX_TILT_DEGREES = 14;
const DIFFERENCE_PER_DEGREE = 120; // a 120-request difference tilts the beam one degree

const RING_CIRCUMFERENCE = 226.2; // 2π × 36, the ring radius
const DECLARED_ANSWER_RATE = 0.89; // 2,095 of 2,354
const GHERBAL_ANSWER_RATE = 0.61; // 883 of 1,456

/** "Weigh their word against our record": a balance scale and two answer-rate rings. */
export function Scale() {
  const [mode, setMode] = useState('requests');
  const [hasBeenToggled, setHasBeenToggled] = useState(false);
  const sectionRef = useRef(null);
  const hasEntered = useInViewOnce(sectionRef, 0.35);

  const { declared, gherbal, note } = SCALE_MODES[mode];
  const tilt = Math.max(-MAX_TILT_DEGREES, Math.min(MAX_TILT_DEGREES, (gherbal - declared) / DIFFERENCE_PER_DEGREE));

  const shownDeclared = useCountUp(declared);
  const shownGherbal = useCountUp(gherbal);

  // The beam stays level until the section is first scrolled into view (or a toggle is clicked).
  const isTilted = hasEntered || hasBeenToggled;
  const beamStyle = isTilted ? { transform: `rotate(${tilt}deg)` } : undefined;
  // The pans counter-rotate so they always hang straight down.
  const panStyle = (originX) => (isTilted ? { transform: `rotate(${-tilt}deg)`, transformOrigin: `${originX}px 70px` } : undefined);

  const changeMode = (newMode) => {
    setHasBeenToggled(true);
    setMode(newMode);
  };

  const ringOffset = (rate) => (hasEntered ? RING_CIRCUMFERENCE * (1 - rate) : RING_CIRCUMFERENCE);

  return (
    <Section
      id="scale"
      sectionRef={sectionRef}
      title="Weigh their word against our record"
      subtitle="The 108 bodies that declared a number, and that Gherbal filed with. Same list of names on both pans."
    >
      <ToggleGroup options={MODE_OPTIONS} value={mode} onChange={changeMode} />

      <div className="scale-grid">
        <div className="card scale">
          <svg viewBox="0 0 600 330" role="img" aria-label="Balance scale comparing declared and Gherbal figures">
            {/* Stand */}
            <rect x="292" y="70" width="16" height="230" rx="6" fill="var(--line-strong)" />
            <rect x="220" y="296" width="160" height="16" rx="8" fill="var(--navy)" />

            {/* Beam with both pans */}
            <g className="beam" style={beamStyle}>
              <rect x="70" y="64" width="460" height="12" rx="6" fill="var(--navy)" />
              <circle cx="300" cy="70" r="12" fill="var(--accent)" />

              <g className="pan" style={panStyle(90)}>
                <line x1="90" y1="70" x2="60" y2="170" stroke="var(--faint)" strokeWidth="2" />
                <line x1="90" y1="70" x2="120" y2="170" stroke="var(--faint)" strokeWidth="2" />
                <path d="M40 170 h100 a50 22 0 0 1 -100 0z" fill="var(--theirs)" />
                <text x="90" y="232" textAnchor="middle" fontWeight="800" fontSize="30" fill="var(--ink)">
                  {formatNumber(shownDeclared)}
                </text>
                <text x="90" y="254" textAnchor="middle" fontSize="13" fill="var(--muted)">
                  As the bodies tell it
                </text>
              </g>

              <g className="pan" style={panStyle(510)}>
                <line x1="510" y1="70" x2="480" y2="170" stroke="var(--faint)" strokeWidth="2" />
                <line x1="510" y1="70" x2="540" y2="170" stroke="var(--faint)" strokeWidth="2" />
                <path d="M460 170 h100 a50 22 0 0 1 -100 0z" fill="var(--accent)" />
                <text x="510" y="232" textAnchor="middle" fontWeight="800" fontSize="30" fill="var(--ink)">
                  {formatNumber(shownGherbal)}
                </text>
                <text x="510" y="254" textAnchor="middle" fontSize="13" fill="var(--muted)">
                  As Gherbal's record has it
                </text>
              </g>
            </g>
          </svg>
          <p className="note" style={{ textAlign: 'center' }}>
            {note}
          </p>
        </div>

        <div className="card rates">
          <h3 style={{ fontSize: 17 }}>Answer rate, same 108 bodies</h3>
          <RateRing
            label="89%"
            color="var(--theirs)"
            dashOffset={ringOffset(DECLARED_ANSWER_RATE)}
            title="They say they answered"
            detail="2,095 of 2,354 requests"
          />
          <RateRing
            label="61%"
            color="var(--accent)"
            dashOffset={ringOffset(GHERBAL_ANSWER_RATE)}
            title="Gherbal was answered"
            detail="883 of 1,456 requests, in whole or in part"
          />
        </div>
      </div>

      <AnswersDontAddUp />
    </Section>
  );
}

/** A ring that fills to an answer rate, with its explanation beside it. */
function RateRing({ label, color, dashOffset, title, detail }) {
  return (
    <div className="rate">
      <svg className="ring" viewBox="0 0 84 84">
        <circle className="bg" cx="42" cy="42" r="36" />
        <circle
          className="fg"
          cx="42"
          cy="42"
          r="36"
          stroke={color}
          strokeDasharray={RING_CIRCUMFERENCE}
          style={{ strokeDashoffset: dashOffset }}
        />
        <text x="42" y="49" textAnchor="middle">
          {label}
        </text>
      </svg>
      <div>
        <b>{title}</b>
        <span>{detail}</span>
      </div>
    </div>
  );
}
