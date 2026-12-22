import { useEffect, useRef, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useT } from '../../i18n/i18n.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { formatNumber } from '../../utils/format.js';
import { SieveAnimation } from './SieveAnimation.js';
import { LAST_STEP, STEP_COUNT, buildSieveSteps } from './sieveSteps.js';
import './Sieve.css';

const NARROW_WIDTH = 560; // below this, pile labels show only numbers and a legend appears underneath

/** Text colour of each pile's label. */
const PILE_LABEL_COLORS = {
  silent: 'var(--silent)',
  gherbal: 'var(--accent)',
  others: '#7a68b8',
};

/**
 * "The sieve": 1,480 dots, one per body in the Commission's register,
 * stepped through the register stage by stage.
 */
export function Sieve() {
  const data = useDashboardData();
  const figures = data?.figures;
  const t = useT();
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const stepListRef = useRef(null);
  const stepButtonRefs = useRef([]);

  const [step, setStep] = useState(0);
  const [layout, setLayout] = useState(null); // { meshY, showMesh, piles, width } from the animation

  // Create the animation once the data has loaded, and re-fit it whenever the canvas changes width.
  useEffect(() => {
    if (!figures) return undefined;
    const canvas = canvasRef.current;
    const animation = new SieveAnimation(canvas, { figures: figures.commission, reducedMotion, onLayout: setLayout });
    animationRef.current = animation;

    animation.resize();
    animation.dropInFromAbove();

    let lastWidth = 0;
    const observer = new ResizeObserver(() => {
      if (canvas.clientWidth === lastWidth) return;
      lastWidth = canvas.clientWidth;
      animation.refit();
    });
    observer.observe(canvas);

    return () => {
      observer.disconnect();
      animation.stop();
    };
  }, [figures, reducedMotion]);

  // Show the chosen step, and on phones scroll the step list to it.
  useEffect(() => {
    if (!animationRef.current) return;
    animationRef.current.showStep(step);

    const list = stepListRef.current;
    const activeButton = stepButtonRefs.current[step];
    list.scrollTo({ left: activeButton.offsetLeft - list.offsetLeft, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [step, reducedMotion, figures]);

  // Step texts carry figures from the data; before it loads, the list shows empty steps.
  const steps = figures ? buildSieveSteps(figures, t) : Array.from({ length: STEP_COUNT }, () => ({ figure: '—', label: '', caption: '' }));

  const goToNextStep = () => setStep(step < LAST_STEP ? step + 1 : 0);
  const goToPreviousStep = () => step > 0 && setStep(step - 1);

  return (
    <Section
      id="sieve"
      title={t('sieve.title', { bodies: formatNumber(figures?.commission.bodies), checkable: formatNumber(figures?.gaveANumber) })}
      subtitle={t('sieve.subtitle')}
    >
      <div className="sv-grid">
        <div className="svsteps" ref={stepListRef}>
          {steps.map((sieveStep, index) => (
            <button
              key={index}
              ref={(element) => {
                stepButtonRefs.current[index] = element;
              }}
              type="button"
              className={['svs', index === step && 'on', index < step && 'done'].filter(Boolean).join(' ')}
              onClick={() => setStep(index)}
            >
              <div>
                <b>{sieveStep.figure}</b>
                <span>{sieveStep.label}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="card svstage">
          <div className="svbox">
            <canvas ref={canvasRef} aria-label={t('sieve.canvasLabel')} />
            <div className="mesh" style={{ top: layout?.meshY, opacity: layout?.showMesh ? 1 : 0 }}>
              <span>{t('sieve.mesh')}</span>
            </div>
            <PileLabels layout={layout} />
          </div>
          <PileLegend layout={layout} />

          <div className="svfoot">
            <p>{steps[step].caption}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="pill"
                aria-label={t('sieve.previous')}
                onClick={goToPreviousStep}
                disabled={step === 0}
                style={{ opacity: step === 0 ? 0.4 : 1 }}
              >
                {t('sieve.previousArrow')}
              </button>
              <button type="button" className="pill on" onClick={goToNextStep}>
                {step < LAST_STEP ? t('sieve.next') : t('sieve.restart')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}

/** Count (and, on wide screens, a label) above each pile of dots. */
function PileLabels({ layout }) {
  const t = useT();
  if (!layout) return null;
  const isNarrow = layout.width < NARROW_WIDTH;

  return (
    <div>
      {layout.piles.map((pile) => {
        const x = isNarrow ? pile.x : Math.min(pile.x, layout.width - 150);
        const maxWidth = isNarrow ? pile.width : Math.max(pile.width, 140);

        return (
          <div
            key={pile.key}
            className="zl"
            style={{
              transform: `translate(${x}px,${pile.y}px)`,
              maxWidth,
              whiteSpace: 'normal',
              color: PILE_LABEL_COLORS[pile.key] ?? 'var(--muted)',
            }}
          >
            <b style={{ color: 'inherit' }}>{formatNumber(pile.count)}</b>
            {isNarrow ? '' : t(`sieve.pile.${pile.labelKey}`)}
          </div>
        );
      })}
    </div>
  );
}

/** On narrow screens the pile labels move into this legend under the dots. */
function PileLegend({ layout }) {
  const t = useT();
  const isNarrow = layout && layout.width < NARROW_WIDTH;

  return (
    <div className="legend">
      {isNarrow &&
        layout.piles.map((pile) => (
          <span key={pile.key}>
            <i style={{ background: pile.color }} />
            <b>{formatNumber(pile.count)}</b> {t(`sieve.pile.${pile.labelKey}`)}
          </span>
        ))}
    </div>
  );
}
