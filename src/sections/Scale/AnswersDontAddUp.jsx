import { useRef } from 'react';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';

/*
 * The arithmetic, over the same 108 bodies:
 *   answers they claim                 2,095 = 883 (answered to Gherbal) + 1,212 (everything else)
 *   requests left for every other asker  898 = 2,354 declared − 1,456 filed by Gherbal
 *   1,212 − 898 = 314 claimed answers more than every other request put together
 */
const CLAIMED_ANSWERS = 2095;

const ROWS = [
  {
    label: 'Answers they claim (2,095)',
    segments: [
      { value: 883, text: '883 to Gherbal', style: { background: 'var(--accent)' } },
      { value: 1212, text: '1,212 to everyone else', style: { background: 'var(--theirs)' } },
    ],
  },
  {
    label: 'Requests from everyone else',
    transparentTrack: true,
    segments: [
      // Invisible spacer so this row lines up under the 1,212 segment above
      { value: 883, text: '', style: { background: 'transparent' }, hidden: true },
      { value: 898, text: '898 requests (2,354 reported − 1,456 from Gherbal)', style: { background: 'var(--purple)' } },
      { value: 314, text: '+314', className: 'over', title: 'Claimed answers beyond every other request' },
    ],
  },
];

/** Two stacked bars that grow when scrolled into view, then the conclusion fades in. */
export function AnswersDontAddUp() {
  const boxRef = useRef(null);
  const isRevealed = useInViewOnce(boxRef, 0.6);

  return (
    <div ref={boxRef} className={isRevealed ? 'card arith go' : 'card arith'}>
      <h3 style={{ fontSize: 17 }}>The answers don't add up</h3>

      {ROWS.map((row) => (
        <div key={row.label} className="arow">
          <span>{row.label}</span>
          <div className="stack" style={row.transparentTrack ? { background: 'transparent' } : undefined}>
            {row.segments.map((segment, index) => (
              <div
                key={index}
                className={segment.className}
                title={segment.title}
                aria-hidden={segment.hidden || undefined}
                style={{ ...segment.style, width: isRevealed ? `${(segment.value / CLAIMED_ANSWERS) * 100}%` : undefined }}
              >
                {segment.text}
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="verdict">
        Take away Gherbal’s 883 answers and these bodies still claim 1,212 answers to other people. But by their own count, other
        people sent them only 898 requests. That is 314 more answers than there were requests to answer. The numbers cannot
        both be right.
      </p>
    </div>
  );
}
