import { useMemo, useState } from 'react';
import { Logo } from '../../components/Logo.jsx';
import { Section } from '../../components/Section.jsx';
import { useDashboardData } from '../../data/DashboardDataContext.js';
import { useT } from '../../i18n/i18n.js';
import { formatNumber, percent } from '../../utils/format.js';
import { matchesSearch } from '../../utils/search.js';
import './NoFile.css';

const DISPLAY_OPTIONS = ['cards', 'table']; // labels: envelopes.cards / envelopes.table

/**
 * "Not in the register at all": the bodies the Commission holds no file for,
 * most requests first, as coloured cards or as a table, with a search.
 * (The switch, search and table reuse the look of the home page's tile section.)
 *
 * @param onOpenBody  opens a body's case file
 */
export function NoFile({ onOpenBody }) {
  const data = useDashboardData();
  const t = useT();
  const [display, setDisplay] = useState('cards');
  const [search, setSearch] = useState('');

  const bodies = useMemo(
    () =>
      data
        ? data.bodies.filter((body) => body.status === 'nofile').sort((a, b) => b.filedRequests - a.filedRequests)
        : [],
    [data],
  );

  const query = search.trim();
  const shown = query
    ? bodies.filter((body) =>
        matchesSearch(query, body.name, body.gherbalRecordName, ...body.mergedRecords.map((record) => record.name)),
      )
    : bodies;

  return (
    <Section
      id="ghosts"
      title={t('nofile.title')}
      subtitle={t('nofile.subtitle', {
        bodies: formatNumber(data?.figures.noFileBodies),
        requests: formatNumber(data?.figures.noFileRequests),
      })}
    >
      {/* The switch sits at the far end, opposite the search bar below it */}
      <div className="fview nf-fview">
        <span className="fview-label">{t('envelopes.display')}</span>
        <div className="viewswitch" role="group" aria-label={t('envelopes.displayLabel')}>
          {DISPLAY_OPTIONS.map((option) => (
            <button
              key={option}
              type="button"
              className={option === display ? 'on' : undefined}
              aria-pressed={option === display}
              onClick={() => setDisplay(option)}
            >
              {t(`envelopes.${option}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="env-search">
        <input
          type="search"
          placeholder={t('common.searchByName')}
          aria-label={t('common.searchByNameLabel')}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        {query && (
          <span className="env-search-count">
            {shown.length === 0
              ? t('envelopes.noMatch')
              : t('envelopes.matchCount', { count: shown.length, total: bodies.length })}
          </span>
        )}
      </div>

      {query && shown.length === 0 && <p className="nf-empty">{t('envelopes.emptyTable', { query })}</p>}

      {shown.length > 0 &&
        (display === 'cards' ? (
          <div className="ghosts">
            {shown.map((body) => (
              <NoFileCard key={body.name} body={body} onOpen={onOpenBody} />
            ))}
          </div>
        ) : (
          <NoFileTable bodies={shown} total={bodies.length} onOpenBody={onOpenBody} />
        ))}
    </Section>
  );
}

function NoFileCard({ body, onOpen }) {
  const t = useT();

  return (
    <button type="button" className="ghost" onClick={() => onOpen(body)}>
      <Logo body={body} size={40} />
      <div>
        <b className="ar">{body.name}</b>
        <span>
          {t('nofile.card', {
            count: body.filedRequests, // picks "1 request" over "1 requests"
            requests: formatNumber(body.filedRequests),
            answered: formatNumber(body.filedAnswered),
          })}
          {body.isAbolished ? t('nofile.abolished') : ''}
        </span>
      </div>
    </button>
  );
}

/** The same bodies as a table: what Gherbal sent each one and how much was answered. */
function NoFileTable({ bodies, total, onOpenBody }) {
  const t = useT();

  return (
    <div className="card env-table-wrap">
      <table className="env-table">
        <thead>
          <tr>
            <th aria-label={t('envelopes.logo')} />
            <th>{t('common.body')}</th>
            <th className="num">{t('common.sentByGherbal')}</th>
            <th className="num">{t('nofile.colAnswered')}</th>
            <th className="num">{t('nofile.colRate')}</th>
          </tr>
        </thead>
        <tbody>
          {bodies.map((body) => {
            const open = () => onOpenBody(body);
            return (
              <tr
                key={body.name}
                tabIndex={0}
                onClick={open}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    open();
                  }
                }}
              >
                <td>
                  <Logo body={body} size={36} />
                </td>
                <td className="env-name ar">
                  {body.name}
                  {body.isAbolished && <span className="chip c-nofile nf-abolished">{t('nofile.abolishedTag')}</span>}
                </td>
                <td className="num">{formatNumber(body.filedRequests)}</td>
                <td className="num">{formatNumber(body.filedAnswered)}</td>
                <td className="num">{body.filedRequests ? `${percent(body.filedAnswered, body.filedRequests)}%` : '—'}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr>
            <td colSpan={5} className="table-count">
              {t('common.tableCount', { count: bodies.length, total })}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
