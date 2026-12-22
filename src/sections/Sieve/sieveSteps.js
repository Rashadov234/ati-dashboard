import { formatNumber as n } from '../../utils/format.js';

/**
 * The five steps of the sieve: the number and short label shown in the step
 * list, and the sentence shown under the dots. Every figure comes from the
 * data (see src/data/figures.js); the words from src/i18n (sieve.steps).
 *
 * @param figures  data.figures
 * @param t        the translate function from useT()
 */
export function buildSieveSteps(figures, t) {
  const c = figures.commission;
  const vars = {
    bodies: n(c.bodies),
    responded: n(c.responded),
    neverFilled: n(c.neverFilled),
    pct: c.respondedPct,
    filledNone: n(c.filledNone),
    declared: n(c.declaredARequest),
    gherbal: n(c.askedByGherbal),
    others: n(c.askedOnlyByOthers),
    silent: n(figures.silentBodies),
    silentRequests: n(figures.silentRequests),
    nofile: n(figures.noFileBodies),
  };
  const figuresShown = [
    n(c.bodies),
    n(c.responded),
    n(c.declaredARequest),
    `${n(c.askedByGherbal)} + ${n(c.askedOnlyByOthers)}`,
    n(figures.silentBodies),
  ];

  return figuresShown.map((figure, index) => ({
    figure,
    label: t(`sieve.steps.${index}.label`),
    caption: t(`sieve.steps.${index}.caption`, vars),
  }));
}

/** Number of steps, needed before the data has loaded. */
export const STEP_COUNT = 5;
export const LAST_STEP = STEP_COUNT - 1;
