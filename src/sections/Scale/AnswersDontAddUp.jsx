import { useRef } from 'react';
import { useInViewOnce } from '../../hooks/useInViewOnce.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber as n } from '../../utils/format.js';

/*
 * The arithmetic, over the bodies that gave a number (all from data.figures.compared):
 *   answers they claim                     theirAnswered = ourAnswered + claimedToOthers
 *   requests left for every other asker    otherRequests = theirRequests − ourRequests
 *   claimedToOthers − otherRequests = answersBeyondRequests (claimed answers with no request behind them)
 */
function buildRows(c, t) {
  return [
    {
      label: t('scale.arith.claimed', { n: n(c.theirAnswered) }),
      segments: [
        { value: c.ourAnswered, text: t('scale.arith.toGherbal', { n: n(c.ourAnswered) }), style: { background: 'var(--accent)' } },
        {
          value: c.claimedToOthers,
          text: t('scale.arith.toOthers', { n: n(c.claimedToOthers) }),
          style: { background: 'var(--theirs)' },
        },
      ],
    },
    {
      label: t('scale.arith.othersRow'),
      transparentTrack: true,
      segments: [
        // Invisible spacer so this row lines up under the "everyone else" segment above
        { value: c.ourAnswered, text: '', style: { background: 'transparent' }, hidden: true },
        {
          value: c.otherRequests,
          text: t('scale.arith.otherRequests', { n: n(c.otherRequests), reported: n(c.theirRequests), ours: n(c.ourRequests) }),
          style: { background: 'var(--purple)' },
        },
        {
          value: c.answersBeyondRequests,
          text: <bdi dir="ltr">+{n(c.answersBeyondRequests)}</bdi>, // keeps the plus sign in front in Arabic too
          className: 'over',
          title: t('scale.arith.beyondTitle'),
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
  const t = useT();

  return (
    <div ref={boxRef} className={isRevealed ? 'card arith go' : 'card arith'}>
      <h3 style={{ fontSize: 17 }}>{t('scale.arith.title')}</h3>

      {buildRows(c, t).map((row) => (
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
        {t('scale.arith.verdict', {
          ours: n(c.ourAnswered),
          claimed: n(c.claimedToOthers),
          others: n(c.otherRequests),
          beyond: n(c.answersBeyondRequests),
        })}
      </p>
    </div>
  );
}
