import { useRef } from 'react';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { formatNumber as n } from '../../utils/format.js';

/*
 * The arithmetic, over the bodies that gave a number (all from data.figures.compared):
 *   answers they claim                     theirAnswered = ourAnswered + claimedToOthers
 *   requests left for every other asker    otherRequests = theirRequests − ourRequests
 *   claimedToOthers − otherRequests = answersBeyondRequests (claimed answers with no request behind them)
 */
function buildRows(c) {
  return [
    {
      label: `Answers they claim (${n(c.theirAnswered)})`,
      segments: [
        { value: c.ourAnswered, text: `${n(c.ourAnswered)} to Gherbal`, style: { background: 'var(--accent)' } },
        { value: c.claimedToOthers, text: `${n(c.claimedToOthers)} to everyone else`, style: { background: 'var(--theirs)' } },
      ],
    },
    {
      label: 'Requests from everyone else',
      transparentTrack: true,
      segments: [
        // Invisible spacer so this row lines up under the "everyone else" segment above
        { value: c.ourAnswered, text: '', style: { background: 'transparent' }, hidden: true },
        {
          value: c.otherRequests,
          text: `${n(c.otherRequests)} requests (${n(c.theirRequests)} reported − ${n(c.ourRequests)} from Gherbal)`,
          style: { background: 'var(--purple)' },
        },
        {
          value: c.answersBeyondRequests,
          text: `+${n(c.answersBeyondRequests)}`,
          className: 'over',
          title: 'Claimed answers beyond every other request',
        },
      ],
    },
  ];
}

/** Two stacked bars that grow when scrolled into view, then the conclusion fades in. */
/** @param compared  data.figures.compared */
export function AnswersDontAddUp({ compared: c }) {
  const boxRef = useRef(null);
  const isRevealed = useInViewOnce(boxRef, 0.6);

  return (
    <div ref={boxRef} className={isRevealed ? 'card arith go' : 'card arith'}>
      <h3 style={{ fontSize: 17 }}>The answers don't add up</h3>

      {buildRows(c).map((row) => (
        <div key={row.label} className="arow">
          <span>{row.label}</span>
          <div className="stack" style={row.transparentTrack ? { background: 'transparent' } : undefined}>
            {row.segments.map((segment, index) => (
              <div
                key={index}
                className={segment.className}
                title={segment.title}
                aria-hidden={segment.hidden || undefined}
                style={{ ...segment.style, width: isRevealed ? `${(segment.value / c.theirAnswered) * 100}%` : undefined }}
              >
                {segment.text}
              </div>
            ))}
          </div>
        </div>
      ))}

      <p className="verdict">
        Take away Gherbal’s {n(c.ourAnswered)} answers and these bodies still claim {n(c.claimedToOthers)} answers to other people.
        But by their own count, other people sent them only {n(c.otherRequests)} requests. That is {n(c.answersBeyondRequests)} more
        answers than there were requests to answer. The numbers cannot both be right.
      </p>
    </div>
  );
}
