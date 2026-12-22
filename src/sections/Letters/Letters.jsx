import { useEffect, useMemo, useRef, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber, percent } from '../../utils/format.js';
import { LettersAnimation } from './LettersAnimation.js';
import { MAILBOXES, buildLetters, countLettersPerBox, viewNote } from './mailboxes.js';
import './Letters.css';

const VIEWS = [
  { value: 'post', labelKey: 'letters.viewPost' },
  { value: 'door', labelKey: 'letters.viewDoor' },
];

/**
 * "Where our requests went": every Gherbal request as an envelope. The letters
 * are posted the first time the section scrolls into view.
 */
export function Letters() {
  const data = useDashboardData();
  const t = useT();
  const reducedMotion = usePrefersReducedMotion();
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  const [view, setView] = useState('post');
  const hasEntered = useInViewOnce(sectionRef, 0.3);
  const hasStarted = hasEntered && data != null;

  const letters = useMemo(() => (data ? buildLetters(data.bodies) : []), [data]);

  // Create the animation once the data has loaded; re-fit it when the canvas changes width.
  useEffect(() => {
    if (!data) return undefined;
    const canvas = canvasRef.current;
    const animation = new LettersAnimation(canvas, letters, { reducedMotion });
    animationRef.current = animation;

    let lastWidth = canvas.clientWidth;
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
  }, [data, letters, reducedMotion]);

  // Post the letters on first view; re-sort them when the view changes afterwards.
  const hasPosted = useRef(false);
  useEffect(() => {
    if (!hasStarted) return;
    if (!hasPosted.current) {
      hasPosted.current = true;
      animationRef.current.start(view);
    } else {
      animationRef.current.show(view);
    }
  }, [hasStarted, view]);

  const counts = useMemo(() => countLettersPerBox(letters, view), [letters, view]);
  const boxes = MAILBOXES[view];

  return (
    <Section
      id="letters"
      sectionRef={sectionRef}
      title={t('letters.title', { requests: formatNumber(data?.figures.requestsAll) })}
      subtitle={t('letters.subtitle')}
    >
      <ToggleGroup
        options={VIEWS.map((option) => ({ value: option.value, label: t(option.labelKey) }))}
        value={view}
        onChange={setView}
      />

      <div className="card mail">
        <canvas ref={canvasRef} aria-label={t('letters.canvasLabel')} />
        <div className="boxes" style={{ gridTemplateColumns: hasStarted ? `repeat(${boxes.length},minmax(0,1fr))` : undefined }}>
          {hasStarted &&
            boxes.map((box) => (
              // Keyed by view, so every box counts up from zero after a re-sort
              <Mailbox key={`${view}-${box.key}`} box={box} count={counts[box.key]} total={letters.length} />
            ))}
        </div>
      </div>

      <p className="note">{hasStarted ? viewNote(view, data.figures, t) : ''}</p>
    </Section>
  );
}

function Mailbox({ box, count, total }) {
  const shownCount = useCountUp(count, 0);
  const t = useT();

  return (
    <div className="bx" style={{ borderTop: `3px solid ${box.color}` }}>
      <b>{formatNumber(shownCount)}</b>
      <span>
        {t(box.labelKey)} · {percent(count, total)}%
      </span>
    </div>
  );
}
