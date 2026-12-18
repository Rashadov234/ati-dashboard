/**
 * Canvas animation for the sieve: 1,480 dots, one per body in the
 * Commission's register, sorted into piles step by step.
 *
 * This class only draws. The React component tells it which step to show
 * and receives back, through `onLayout`, where each pile sits so it can
 * place the HTML labels.
 */

// Register figures (Commission's access-to-information register, read 30 Sep 2026)
const TOTAL_BODIES = 1480;
const FILLED_QUESTIONNAIRE = 984; // so 496 never filled it
const DECLARED_A_REQUEST = 203; // so 781 filled it but declared none
const ASKED_BY_GHERBAL = 108; // of the 203; the other 95 were asked only by others

// The 178 bodies Gherbal wrote to that declared nothing. The register does not
// say which pile each sits in, so they are taken from both piles in proportion.
const SILENT_FROM_NEVER_FILLED = 69;
const SILENT_FROM_FILLED_NONE = 109;
const SILENT_TOTAL = SILENT_FROM_NEVER_FILLED + SILENT_FROM_FILLED_NONE;

/**
 * Each dot's role:
 *   gherbal      declared a request, and Gherbal asked it
 *   others       declared a request, asked only by others
 *   filledNone   filled in the questionnaire, declared no requests
 *   neverFilled  never filled in the questionnaire
 */
const COLORS = {
  stillIn: '#5bb2c6',
  gherbal: '#0c9fc1',
  others: '#9a89cf',
  neverFilled: '#aab7c6',
  filledNone: '#c3cdd9',
  silent: '#c25b5b',
};

const LABEL_SPACE = 34; // room above each pile for its label
const PILE_GAP = 18;
const EASING = 0.12; // share of the remaining distance a dot moves each frame

function createDots() {
  const dots = [];
  for (let i = 0; i < TOTAL_BODIES; i++) {
    let role;
    if (i < ASKED_BY_GHERBAL) role = 'gherbal';
    else if (i < DECLARED_A_REQUEST) role = 'others';
    else if (i < FILLED_QUESTIONNAIRE) role = 'filledNone';
    else role = 'neverFilled';

    dots.push({ role, isSilent: false, x: 0, y: 0, targetX: 0, targetY: 0, color: COLORS.stillIn, radius: 3, delay: 0 });
  }
  markSilentDots(dots);
  return dots;
}

/** Picks, at random, which dots in each fallen pile are the bodies Gherbal wrote to. */
function markSilentDots(dots) {
  let fromNeverFilled = 0;
  let fromFilledNone = 0;

  for (const dot of dots) {
    if (dot.role === 'neverFilled' && fromNeverFilled < SILENT_FROM_NEVER_FILLED && Math.random() < 0.2) {
      dot.isSilent = true;
      fromNeverFilled++;
    } else if (dot.role === 'filledNone' && fromFilledNone < SILENT_FROM_FILLED_NONE && Math.random() < 0.2) {
      dot.isSilent = true;
      fromFilledNone++;
    }
  }
  // Top up if the random pass fell short.
  for (const dot of dots) {
    if (fromNeverFilled < SILENT_FROM_NEVER_FILLED && dot.role === 'neverFilled' && !dot.isSilent) {
      dot.isSilent = true;
      fromNeverFilled++;
    }
    if (fromFilledNone < SILENT_FROM_FILLED_NONE && dot.role === 'filledNone' && !dot.isSilent) {
      dot.isSilent = true;
      fromFilledNone++;
    }
  }
}

/**
 * Splits `width` between piles in proportion to their size, giving every
 * pile at least 22% so small piles stay readable.
 */
function splitIntoColumns(piles, width, gap) {
  const total = piles.reduce((sum, pile) => sum + pile.count, 0);
  const free = width - gap * (piles.length - 1);
  const rawWidths = piles.map((pile) => Math.max(free * 0.22, (free * pile.count) / total));
  const scale = free / rawWidths.reduce((sum, w) => sum + w, 0);

  let x = 0;
  return piles.map((pile, i) => {
    const column = { ...pile, x, width: rawWidths[i] * scale };
    x += column.width + gap;
    return column;
  });
}

/** Height a set of piles needs when dots sit on a grid of `spacing` pixels. */
function pilesHeight(piles, spacing) {
  return Math.max(0, ...piles.map((pile) => Math.ceil(pile.count / Math.max(1, Math.floor(pile.width / spacing))) * spacing));
}

/** Places dots on a grid starting at (x0, y0), `spacing` pixels apart. */
function placeOnGrid(dots, x0, y0, width, spacing) {
  const columns = Math.max(1, Math.floor(width / spacing));
  dots.forEach((dot, i) => {
    dot.targetX = x0 + ((i % columns) + 0.5) * spacing;
    dot.targetY = y0 + (Math.floor(i / columns) + 0.5) * spacing;
  });
}

export class SieveAnimation {
  /**
   * @param canvas         the <canvas> element
   * @param reducedMotion  when true, dots jump straight to their places
   * @param onLayout       called with { meshY, showMesh, piles, width } after every layout
   */
  constructor(canvas, { reducedMotion, onLayout }) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.reducedMotion = reducedMotion;
    this.onLayout = onLayout;

    this.dots = createDots();
    this.step = 0;
    this.width = 0;
    this.height = 0;
    this.stepStartTime = 0;
    this.isRunning = false;
    this.frame = null;
  }

  /** Matches the canvas resolution to its on-screen size (capped at 2× for sharp screens). */
  resize() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.width * pixelRatio;
    this.canvas.height = this.height * pixelRatio;
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  /** First appearance: every dot starts one canvas-height above its place and falls in. */
  dropInFromAbove() {
    this.layout();
    this.dots.forEach((dot) => {
      dot.x = dot.targetX;
      dot.y = dot.targetY - this.height;
    });
  }

  /** Re-fits the dots after the canvas changes width, without animating. */
  refit() {
    this.resize();
    this.layout();
    this.dots.forEach((dot) => {
      dot.x = dot.targetX;
      dot.y = dot.targetY;
    });
    this.stepStartTime = performance.now();
    this.frame = requestAnimationFrame(this.draw);
  }

  /** Shows step `step` (0–4) and animates the dots there. */
  showStep(step) {
    this.step = step;
    this.layout();
    this.stepStartTime = performance.now();
    if (!this.isRunning) {
      this.isRunning = true;
      this.frame = requestAnimationFrame(this.draw);
    }
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.isRunning = false;
  }

  /** Still above the sieve line at the current step? */
  isStillIn(dot) {
    if (this.step === 0) return true;
    if (this.step === 1) return dot.role !== 'neverFilled';
    return dot.role === 'gherbal' || dot.role === 'others';
  }

  /** Lifted out of the fallen piles into the red "we wrote to" pile (last step only)? */
  isLiftedOut(dot) {
    return this.step === 4 && dot.isSilent;
  }

  /** Works out every pile for the current step and each dot's target position. */
  layout() {
    if (!this.width) this.resize();
    const { step } = this;

    // Piles above the sieve line
    const topPiles = [];
    if (step < 3) {
      topPiles.push({
        key: 'stillIn',
        count: this.dots.filter((dot) => this.isStillIn(dot)).length,
        color: COLORS.stillIn,
        label: step === 0 ? 'must follow the law' : 'still counted',
      });
    } else {
      topPiles.push(
        { key: 'gherbal', count: ASKED_BY_GHERBAL, color: COLORS.gherbal, label: 'Gherbal asked them' },
        { key: 'others', count: DECLARED_A_REQUEST - ASKED_BY_GHERBAL, color: COLORS.others, label: 'only others asked' },
      );
    }

    // Piles below the sieve line
    const neverFilledCount = TOTAL_BODIES - FILLED_QUESTIONNAIRE;
    const filledNoneCount = FILLED_QUESTIONNAIRE - DECLARED_A_REQUEST;
    const bottomPiles = [];
    if (step >= 1) {
      bottomPiles.push({
        key: 'neverFilled',
        count: step === 4 ? neverFilledCount - SILENT_FROM_NEVER_FILLED : neverFilledCount,
        color: COLORS.neverFilled,
        label: 'never filled the questionnaire',
      });
    }
    if (step >= 2) {
      bottomPiles.push({
        key: 'filledNone',
        count: step === 4 ? filledNoneCount - SILENT_FROM_FILLED_NONE : filledNoneCount,
        color: COLORS.filledNone,
        label: 'filled it in, reported no requests',
      });
    }
    if (step === 4) {
      bottomPiles.push({ key: 'silent', count: SILENT_TOTAL, color: COLORS.silent, label: 'silent, though we wrote' });
    }

    const topColumns = splitIntoColumns(topPiles, this.width, PILE_GAP * 2);
    const bottomColumns = bottomPiles.length ? splitIntoColumns(bottomPiles, this.width, PILE_GAP) : [];

    // Largest dot spacing at which everything fits in the canvas height
    let spacing = 40;
    for (; spacing > 2; spacing -= 0.25) {
      const bottomNeeds = bottomColumns.length ? 24 + LABEL_SPACE + 6 + pilesHeight(bottomColumns, spacing) : 0;
      if (LABEL_SPACE + pilesHeight(topColumns, spacing) + bottomNeeds + 6 <= this.height) break;
    }

    const meshY = bottomColumns.length ? LABEL_SPACE + pilesHeight(topColumns, spacing) + 14 : this.height - 4;
    const placedPiles = [];

    topColumns.forEach((pile) => {
      const dots = this.dots.filter((dot) => this.isStillIn(dot) && (pile.key === 'stillIn' || dot.role === pile.key));
      placeOnGrid(dots, pile.x, LABEL_SPACE, pile.width, spacing);
      dots.forEach((dot) => (dot.color = pile.color));
      placedPiles.push({ ...pile, y: 4 });
    });

    bottomColumns.forEach((pile) => {
      const dots = this.dots.filter(
        (dot) =>
          !this.isStillIn(dot) &&
          (pile.key === 'silent' ? this.isLiftedOut(dot) : !this.isLiftedOut(dot) && dot.role === pile.key),
      );
      placeOnGrid(dots, pile.x, meshY + LABEL_SPACE + 6, pile.width, spacing);
      dots.forEach((dot) => (dot.color = pile.color));
      placedPiles.push({ ...pile, y: meshY + 8 });
    });

    // Dots that stay in move first; fallen dots follow with a short random delay.
    this.dots.forEach((dot) => {
      dot.radius = spacing * 0.38;
      if (this.reducedMotion) dot.delay = 0;
      else dot.delay = this.isStillIn(dot) ? Math.random() * 120 : 120 + Math.random() * 420;
    });

    this.onLayout({ meshY, showMesh: step !== 0, piles: placedPiles, width: this.width });
  }

  /** One animation frame. Dots of the same colour are drawn as a single path. */
  draw = (now) => {
    const { context } = this;
    context.clearRect(0, 0, this.width, this.height);

    const elapsed = now - this.stepStartTime;
    const easing = this.reducedMotion ? 1 : EASING;
    let isMoving = false;
    const dotsByStyle = new Map();

    for (const dot of this.dots) {
      if (elapsed >= dot.delay) {
        dot.x += (dot.targetX - dot.x) * easing;
        dot.y += (dot.targetY - dot.y) * easing;
      }
      if (Math.abs(dot.targetX - dot.x) + Math.abs(dot.targetY - dot.y) > 0.3) isMoving = true;

      const styleKey = `${dot.color}|${dot.radius.toFixed(2)}`;
      if (!dotsByStyle.has(styleKey)) dotsByStyle.set(styleKey, []);
      dotsByStyle.get(styleKey).push(dot);
    }

    for (const [styleKey, dots] of dotsByStyle) {
      const [color, radiusText] = styleKey.split('|');
      const radius = Number(radiusText);
      context.fillStyle = color;
      context.beginPath();
      for (const dot of dots) {
        context.moveTo(dot.x + radius, dot.y);
        context.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
      }
      context.fill();
    }

    if (isMoving) this.frame = requestAnimationFrame(this.draw);
    else this.isRunning = false;
  };
}
