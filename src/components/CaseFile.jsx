import { useEffect, useRef } from 'react';
import { Logo } from './Logo.jsx';
import { REQUEST_DOORS } from '../data/constants.js';
import { useT } from '../i18n/i18n.js';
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
  const t = useT();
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
          <span className={`chip c-${body.status}`}>{t(`status.${body.status}`)}</span>
        </div>
        <button ref={closeButton} type="button" className="x" aria-label={t('caseFile.close')} onClick={onClose}>
          ×
        </button>
      </div>

      <div className="pst">
        <div>
          <b style={{ color: 'var(--theirs)' }}>
            {body.status === 'nofile'
              ? t('caseFile.noFile')
              : body.declaredRequests == null
                ? t('caseFile.nothing')
                : formatNumber(body.declaredRequests)}
          </b>
          <span>
            {t('caseFile.reported')}
            {declaredAnswerRate != null && t('caseFile.saysAnswered', { pct: declaredAnswerRate })}
          </span>
        </div>
        <div>
          <b style={{ color: 'var(--accent)' }}>{formatNumber(body.filedRequests)}</b>
          <span>
            {t('caseFile.sent', { pct: gherbalAnswerRate })}
            {body.refused ? t('caseFile.refused', { n: body.refused }) : ''}
          </span>
        </div>
      </div>

      <DifferenceLine difference={difference} status={body.status} />

      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{t('caseFile.howSent')}</div>
      <div className="doors">
        {doors.map((door) => (
          <div key={door.key} style={{ flex: door.count, background: door.color }} title={`${t(`route.${door.key}`)}: ${door.count}`}>
            {door.count}
          </div>
        ))}
      </div>
      <div className="legend">
        {doors.map((door) => (
          <span key={door.key}>
            <i style={{ background: door.color }} />
            {t(`route.${door.key}`)}
          </span>
        ))}
      </div>

      {body.mergedRecords.length > 0 && (
        <>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)', marginTop: 12 }}>
            {t('caseFile.records', { count: body.mergedRecords.length })}
          </div>
          <ul className="mem">
            {body.mergedRecords.map((record) => (
              <li key={record.name}>
                <span className="ar">{record.name}</span>
                <span>
                  <b>{record.filed}</b> {t('caseFile.recordSent', { answered: record.answered })}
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
  const t = useT();
  const style = { margin: '0 0 8px', fontWeight: 700 };

  if (status === 'nofile') {
    return (
      <p style={{ ...style, color: 'var(--silent)' }}>
        {t('caseFile.diffNoFile', { n: formatNumber(-difference) })}
      </p>
    );
  }

  if (difference < 0) {
    return (
      <p style={{ ...style, color: 'var(--silent)' }}>
        {t('caseFile.diffMissing', { n: formatNumber(-difference) })}
      </p>
    );
  }
  if (difference > 0) {
    return (
      <p style={{ ...style, color: '#7a68b8' }}>{t('caseFile.diffMore', { n: formatNumber(difference) })}</p>
    );
  }
  return <p style={{ ...style, color: '#2f8a5c' }}>{t('caseFile.diffMatch')}</p>;
}
