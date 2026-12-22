import { useRef, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import { useT } from '../../i18n/i18n.js';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { formatNumber } from '../../utils/format.js';
import { AnswersDontAddUp } from './AnswersDontAddUp.jsx';
import './Scale.css';

/**
 * What each pan holds, over the bodies that gave a number and that Gherbal
 * also wrote to.
 *
 * @param c  data.figures.compared
 * @param t  the translate function from useT()
 */
function scaleModes(c, t) {
  const n = formatNumber;
  return {
    requests: {
      declared: c.theirRequests,
      gherbal: c.ourRequests,
      note: t('scale.noteRequests', { their: n(c.theirRequests), ours: n(c.ourRequests), pct: c.ourShareOfTheirRequests }),
    },
    answers: {
      declared: c.theirAnswered,
      gherbal: c.ourAnswered,
      note: t('scale.noteAnswers', { their: n(c.theirAnswered), ours: n(c.ourAnswered), sent: n(c.ourRequests) }),
    },
  };
}

/** Empty pans while the data loads. */
const EMPTY_MODE = { declared: 0, gherbal: 0, note: '' };

const MODES = ['requests', 'answers']; // labels: scale.requests / scale.answers

const MAX_TILT_DEGREES = 14;
const DIFFERENCE_PER_DEGREE = 120; // a 120-request difference tilts the beam one degree

const RING_CIRCUMFERENCE = 226.2; // 2π × 36, the ring radius

/** "Weigh their word against our record": a balance scale and two answer-rate rings. */
export function Scale() {
  const data = useDashboardData();
  const compared = data?.figures.compared;
  const t = useT();
  const [mode, setMode] = useState('requests');
  const [hasBeenToggled, setHasBeenToggled] = useState(false);
  const sectionRef = useRef(null);
  const hasEntered = useInViewOnce(sectionRef, 0.35);

  const { declared, gherbal, note } = compared ? scaleModes(compared, t)[mode] : EMPTY_MODE;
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

  const ringOffset = (rate) => (hasEntered && compared ? RING_CIRCUMFERENCE * (1 - rate) : RING_CIRCUMFERENCE);
  const n = formatNumber;

  return (
    <Section
      id="scale"
      sectionRef={sectionRef}
      title={t('scale.title')}
      subtitle={t('scale.subtitle', { bodies: n(compared?.bodies) })}
    >
      <ToggleGroup
        options={MODES.map((value) => ({ value, label: t(`scale.${value}`) }))}
        value={mode}
        onChange={changeMode}
      />

      <div className="scale-grid">
        <div className="card scale">
          <svg viewBox="0 0 600 330" role="img" aria-label={t('scale.svgLabel')}>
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
                  {t('scale.theirPan')}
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
                  {t('scale.ourPan')}
                </text>
              </g>
            </g>
          </svg>
          <p className="note" style={{ textAlign: 'center' }}>
            {note}
          </p>
        </div>

        <div className="card rates">
          <h3 style={{ fontSize: 17 }}>{t('scale.ratesTitle', { bodies: n(compared?.bodies) })}</h3>
          <RateRing
            label={compared ? `${compared.theirAnswerRate}%` : '—'}
            color="var(--theirs)"
            dashOffset={ringOffset(compared ? compared.theirAnswered / compared.theirRequests : 0)}
            title={t('scale.theirRateTitle')}
            detail={t('scale.theirRateDetail', { answered: n(compared?.theirAnswered), requests: n(compared?.theirRequests) })}
          />
          <RateRing
            label={compared ? `${compared.ourAnswerRate}%` : '—'}
            color="var(--accent)"
            dashOffset={ringOffset(compared ? compared.ourAnswered / compared.ourRequests : 0)}
            title={t('scale.ourRateTitle')}
            detail={t('scale.ourRateDetail', { answered: n(compared?.ourAnswered), requests: n(compared?.ourRequests) })}
          />
        </div>
      </div>

      {compared && <AnswersDontAddUp compared={compared} />}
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
