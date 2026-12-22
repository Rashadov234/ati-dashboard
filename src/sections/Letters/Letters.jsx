import { useEffect, useMemo, useRef, useState } from 'react';
import { Section } from '../../components/Section.jsx';
import { ToggleGroup } from '../../components/ToggleGroup.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useCountUp } from '../../hooks/useCountUp.js';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';
import { formatNumber, percent } from '../../utils/format.js';
import { LettersAnimation } from './LettersAnimation.js';
import { MAILBOXES, buildLetters, countLettersPerBox, viewNote } from './mailboxes.js';
import './Letters.css';

const VIEW_OPTIONS = [
  { value: 'post', label: 'Sort by what the body reported' },
  { value: 'door', label: 'Sort by how the request was sent' },
];

/**
 * "Where our requests went": every Gherbal request as an envelope. The letters
 * are posted the first time the section scrolls into view.
 */
export function Letters() {
  const data = useDashboardData();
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
      title={`Where our ${formatNumber(data?.figures.requestsAll)} requests went`}
      subtitle="Every request Gherbal sent, one envelope each. First see what the receiving body told the Commission about them, then see how each request was sent."
    >
      <ToggleGroup options={VIEW_OPTIONS} value={view} onChange={setView} />

      <div className="card mail">
        <canvas ref={canvasRef} aria-label="Animated envelopes flowing into mailboxes" />
        <div className="boxes" style={{ gridTemplateColumns: hasStarted ? `repeat(${boxes.length},minmax(0,1fr))` : undefined }}>
          {hasStarted &&
            boxes.map((box) => (
              // Keyed by view, so every box counts up from zero after a re-sort
              <Mailbox key={`${view}-${box.key}`} box={box} count={counts[box.key]} total={letters.length} />
            ))}
        </div>
      </div>

      <p className="note">{hasStarted ? viewNote(view, data.figures) : ''}</p>
    </Section>
  );
}

function Mailbox({ box, count, total }) {
  const shownCount = useCountUp(count, 0);

  return (
    <div className="bx" style={{ borderTop: `3px solid ${box.color}` }}>
      <b>{formatNumber(shownCount)}</b>
      <span>
        {box.label} · {percent(count, total)}%
      </span>
    </div>
  );
}
