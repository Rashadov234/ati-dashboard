/**
 * The five steps of the sieve: the number and short label shown in the step
 * list, and the sentence shown under the dots.
 */
export const SIEVE_STEPS = [
  {
    figure: '1,480',
    label: 'bodies are subject to the law',
    caption: 'Every body the access-to-information law applies to: 1,480 in the Commission’s register.',
  },
  {
    figure: '984',
    label: "filled in the Commission's questionnaire",
    caption: '496 bodies never filled in the Commission’s questionnaire, so they drop out. 984 remain — 67%.',
  },
  {
    figure: '203',
    label: 'declared receiving at least one request',
    caption: '781 filled it in but declared not a single request received. Only 203 say anyone asked them anything.',
  },
  {
    figure: '108 + 95',
    label: 'who asked them: Gherbal, or only others',
    caption:
      'Of those 203, Gherbal had filed requests with 108 — the only bodies where both sides have a number. The other 95 were asked only by journalists, researchers and individuals.',
  },
  {
    figure: '178',
    label: 'fell through though Gherbal had written to them',
    caption:
      'But Gherbal had written to 178 of the bodies that fell through, sending them 1,255 requests between them. None of it appears in what they declared. (The register doesn’t show which of the two piles each sits in, so they are lifted out of both.)',
  },
];

export const LAST_STEP = SIEVE_STEPS.length - 1;
