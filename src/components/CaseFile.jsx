import { useEffect, useRef } from 'react';
import { Logo } from './Logo.jsx';
import { REQUEST_DOORS, STATUS_LABELS } from '../data/constants.js';
import { formatNumber, percent } from '../utils/format.js';
import './CaseFile.css';

/**
 * Pop-up "case file" for one body: what it declared, what Gherbal filed,
 * the door each request came through, and the Gherbal records folded into it.
 *
 * The last opened body stays rendered while the pop-up fades out.
 *
 * @param body     the body to show (or null before anything has been opened)
 * @param isOpen   whether the pop-up is visible
 * @param onClose  called on the × button, a click outside the panel, or Escape
 */
export function CaseFile({ body, isOpen, onClose }) {
  const closeButton = useRef(null);

  // Escape closes the pop-up.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  // Move keyboard focus to the close button when a case file opens.
  useEffect(() => {
    if (isOpen) closeButton.current?.focus();
  }, [isOpen, body]);

  const closeOnBackdropClick = (event) => {
    if (event.target === event.currentTarget) onClose();
  };

  return (
    <div className={isOpen ? 'ov on' : 'ov'} role="dialog" aria-modal="true" onClick={closeOnBackdropClick}>
      <div className="panel">{body && <CaseFileContent body={body} closeButton={closeButton} onClose={onClose} />}</div>
    </div>
  );
}

function CaseFileContent({ body, closeButton, onClose }) {
  const doors = REQUEST_DOORS.map((door) => ({ ...door, count: body.requestsByDoor[door.key] })).filter(
    (door) => door.count > 0,
  );

  const gherbalAnswerRate = body.filedRequests ? percent(body.filedAnswered, body.filedRequests) : 0;
  const declaredAnswerRate = body.declaredRequests ? percent(body.declaredAnswered, body.declaredRequests) : null;
  const difference = (body.declaredRequests ?? 0) - body.filedRequests;

  // Gherbal's register name is shown under the body name, unless it is just a "N records" note.
  const showGherbalRecordName = body.gherbalRecordName && !/سجلات/.test(body.gherbalRecordName);

  return (
    <>
      <div className="ph">
        <Logo body={body} size={64} />
        <div>
          <h3 className="ar">{body.name}</h3>
          {showGherbalRecordName && (
            <div className="ar" style={{ fontSize: 13, color: 'var(--muted)', direction: 'rtl', textAlign: 'right' }}>
              {body.gherbalRecordName}
            </div>
          )}
          <span className={`chip c-${body.status}`}>{STATUS_LABELS[body.status]}</span>
        </div>
        <button ref={closeButton} type="button" className="x" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>

      <div className="pst">
        <div>
          <b style={{ color: 'var(--theirs)' }}>
            {body.status === 'nofile' ? 'No file' : body.declaredRequests == null ? 'Nothing' : formatNumber(body.declaredRequests)}
          </b>
          <span>
            Requests reported to the Commission
            {declaredAnswerRate != null && ` · says it answered ${declaredAnswerRate}%`}
          </span>
        </div>
        <div>
          <b style={{ color: 'var(--accent)' }}>{formatNumber(body.filedRequests)}</b>
          <span>
            Requests sent by Gherbal · {gherbalAnswerRate}% answered
            {body.refused ? ` · ${body.refused} refused` : ''}
          </span>
        </div>
      </div>

      <DifferenceLine difference={difference} status={body.status} />

      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>How Gherbal's requests were sent</div>
      <div className="doors">
        {doors.map((door) => (
          <div key={door.key} style={{ flex: door.count, background: door.color }} title={`${door.caseFileLabel}: ${door.count}`}>
            {door.count}
          </div>
        ))}
      </div>
      <div className="legend">
        {doors.map((door) => (
          <span key={door.key}>
            <i style={{ background: door.color }} />
            {door.caseFileLabel}
          </span>
        ))}
      </div>

      {body.mergedRecords.length > 0 && (
        <>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', marginTop: 12 }}>
            Gherbal keeps {body.mergedRecords.length} separate records for this body
          </div>
          <ul className="mem">
            {body.mergedRecords.map((record) => (
              <li key={record.name}>
                <span className="ar">{record.name}</span>
                <span>
                  <b>{record.filed}</b> sent · {record.answered} answered
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

/** One line comparing the body's declaration with what Gherbal filed. */
function DifferenceLine({ difference, status }) {
  const style = { margin: '0 0 8px', fontWeight: 700 };

  if (status === 'nofile') {
    return (
      <p style={{ ...style, color: 'var(--silent)' }}>
        The Commission has no file for this body, so none of Gherbal's {formatNumber(-difference)} requests appear in its figures.
      </p>
    );
  }

  if (difference < 0) {
    return (
      <p style={{ ...style, color: 'var(--silent)' }}>
        {formatNumber(-difference)} of Gherbal's requests are missing from what it reported.
      </p>
    );
  }
  if (difference > 0) {
    return (
      <p style={{ ...style, color: '#7a68b8' }}>It reported {formatNumber(difference)} more than Gherbal sent — most likely requests from other people.</p>
    );
  }
  return <p style={{ ...style, color: '#2f8a5c' }}>Its number matches Gherbal's exactly.</p>;
}
