/**
 * The five steps of the sieve: the number and short label shown in the step
 * list, and the sentence shown under the dots.
 */
export const SIEVE_STEPS = [
  {
    figure: '1,480',
    label: 'public bodies must follow the law',
    caption: 'The Commission’s list holds 1,480 public bodies that must answer information requests under the access-to-information law.',
  },
  {
    figure: '984',
    label: "filled in the Commission's questionnaire",
    caption: '496 bodies never filled in the Commission’s questionnaire, so they drop out. 984 remain — about two in three.',
  },
  {
    figure: '203',
    label: 'said they received at least one request',
    caption: '781 filled it in but reported receiving no requests at all. Only 203 say anyone asked them for information.',
  },
  {
    figure: '108 + 95',
    label: 'were asked by Gherbal, or only by others',
    caption:
      'Of those 203, Gherbal had sent requests to 108. These are the only bodies where we can compare their number with ours. The other 95 were asked only by other people, such as journalists, researchers and ordinary citizens.',
  },
  {
    figure: '178',
    label: 'reported nothing, though Gherbal sent them requests',
    caption:
      'Among the bodies that dropped out, Gherbal had sent 178 of them a total of 1,255 requests. None of these requests show up in what they reported. (Some of the 178 skipped the questionnaire and some reported zero; the Commission’s data doesn’t say which, so they are shown as one group.) Gherbal also wrote to 38 bodies the Commission has no file for at all. They can’t appear as dots here; you can find them on the “No file at the Commission” page.',
  },
];

export const LAST_STEP = SIEVE_STEPS.length - 1;
