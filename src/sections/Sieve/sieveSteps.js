import { formatNumber as n } from '../../utils/format.js';

/**
 * The five steps of the sieve: the number and short label shown in the step
 * list, and the sentence shown under the dots. Every figure comes from the
 * data (see src/data/figures.js).
 *
 * @param figures  data.figures
 */
export function buildSieveSteps(figures) {
  const c = figures.commission;

  return [
    {
      figure: n(c.bodies),
      label: 'public bodies must follow the law',
      caption: `The Commission’s list holds ${n(c.bodies)} public bodies that must answer information requests under the access-to-information law.`,
    },
    {
      figure: n(c.responded),
      label: "filled in the Commission's questionnaire",
      caption: `${n(c.neverFilled)} bodies never filled in the Commission’s questionnaire, so they drop out. ${n(c.responded)} remain — ${c.respondedPct}%, as the Commission rounds it.`,
    },
    {
      figure: n(c.declaredARequest),
      label: 'said they received at least one request',
      caption: `${n(c.filledNone)} filled it in but reported receiving no requests at all. Only ${n(c.declaredARequest)} say anyone asked them for information.`,
    },
    {
      figure: `${n(c.askedByGherbal)} + ${n(c.askedOnlyByOthers)}`,
      label: 'were asked by Gherbal, or only by others',
      caption: `Of those ${n(c.declaredARequest)}, Gherbal had sent requests to ${n(c.askedByGherbal)}. These are the only bodies where we can compare their number with ours. The other ${n(c.askedOnlyByOthers)} were asked only by other people, such as journalists, researchers and ordinary citizens.`,
    },
    {
      figure: n(figures.silentBodies),
      label: 'reported nothing, though Gherbal sent them requests',
      caption: `Among the bodies that dropped out, Gherbal had sent ${n(figures.silentBodies)} of them a total of ${n(figures.silentRequests)} requests. None of these requests show up in what they reported. (Some of the ${n(figures.silentBodies)} skipped the questionnaire and some reported zero; the Commission’s data doesn’t say which, so they are shown as one group.) Gherbal also wrote to ${n(figures.noFileBodies)} bodies the Commission has no file for at all. They can’t appear as dots here; you can find them on the “No file at the Commission” page.`,
    },
  ];
}

/** Number of steps, needed before the data has loaded. */
export const STEP_COUNT = 5;
export const LAST_STEP = STEP_COUNT - 1;
