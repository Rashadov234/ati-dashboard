import { SOURCES } from '../data/constants.js';

/** The thin navy strip at the very top of every page. */
export function Strip() {
  return (
    <div className="strip">
      <div className="wrap strip-inner">
        <a className="strip-link" href={SOURCES.gherbal.dashboardUrl}>
          Gherbal’s original dashboard ↗
        </a>
      </div>
    </div>
  );
}
