import { MAILBOXES, countLettersPerBox } from './mailboxes.js';

const BOX_GAP = 10;
const EASING = 0.09; // share of the remaining distance a letter moves each frame
const FIRST_POST_STAGGER_MS = 0.35; // delay between letters on the first posting
const RESORT_STAGGER_MS = 0.6; // delay between letters when re-sorting (in waves of 400)

/**
 * Canvas animation for "Where our requests went": one small envelope per
 * Gherbal request, flying into mailboxes and stacking from the bottom.
 * The React component decides the view; this class only draws.
 */
export class LettersAnimation {
  constructor(canvas, letters, { reducedMotion }) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.letters = letters;
    this.reducedMotion = reducedMotion;

    this.view = 'post';
    this.hasStarted = false;
    this.width = 0;
    this.height = 0;
    this.envelopeWidth = 6;
    this.envelopeHeight = 4;
    this.startTime = null;
    this.isRunning = false;
    this.frame = null;
  }

  /** First posting: every letter flies in from the top-left corner. */
  start(view) {
    this.letters.forEach((letter) => {
      letter.x = -30;
      letter.y = 0;
    });
    this.show(view);
  }

  /** Sorts the letters into the boxes of `view` ('post' or 'door'). */
  show(view) {
    this.view = view;
    this.layout();

    if (this.hasStarted) {
      // Re-sorting: letters leave in waves rather than one long queue.
      this.letters.forEach((letter, index) => {
        letter.delay = this.reducedMotion ? 0 : (index % 400) * RESORT_STAGGER_MS;
      });
    }

    this.startTime = null;
    if (!this.isRunning) {
      this.isRunning = true;
      this.frame = requestAnimationFrame(this.draw);
    }
    this.hasStarted = true;
  }

  /** Re-fits the letters after the canvas changes width, without animating. */
  refit() {
    if (!this.hasStarted) return;
    this.layout();
    this.letters.forEach((letter) => {
      letter.x = letter.targetX;
      letter.y = letter.targetY;
      letter.delay = 0;
    });
    this.startTime = null;
    this.frame = requestAnimationFrame(this.draw);
  }

  stop() {
    cancelAnimationFrame(this.frame);
    this.isRunning = false;
  }

  /** Matches the canvas to its size, then works out each letter's target spot. */
  layout() {
    this.width = this.canvas.clientWidth;
    this.height = this.canvas.clientHeight;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    this.canvas.width = this.width * pixelRatio;
    this.canvas.height = this.height * pixelRatio;
    this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const boxes = MAILBOXES[this.view];
    const boxWidth = (this.width - BOX_GAP * (boxes.length - 1)) / boxes.length;
    const counts = countLettersPerBox(this.letters, this.view);
    const largestBox = Math.max(...Object.values(counts));

    // Largest envelope (3:2) at which the fullest box still fits in the canvas height
    let cellHeight = 4;
    for (let size = 12; size >= 3; size -= 0.5) {
      const columns = Math.floor(boxWidth / (size * 1.5));
      if (Math.ceil(largestBox / columns) * size <= this.height - 8) {
        cellHeight = size;
        break;
      }
    }
    this.envelopeWidth = cellHeight * 1.5;
    this.envelopeHeight = cellHeight;

    const columns = Math.floor(boxWidth / this.envelopeWidth);
    const filled = {};
    boxes.forEach((box) => (filled[box.key] = 0));

    this.letters.forEach((letter, index) => {
      const boxIndex = boxes.findIndex((box) => box.key === letter[this.view]);
      const slot = filled[letter[this.view]]++;

      letter.targetX = boxIndex * (boxWidth + BOX_GAP) + (slot % columns) * this.envelopeWidth;
      letter.targetY = this.height - 4 - (Math.floor(slot / columns) + 1) * this.envelopeHeight; // stack from the bottom
      letter.color = boxes[boxIndex].color;
      letter.delay = this.reducedMotion ? 0 : index * FIRST_POST_STAGGER_MS;
    });
  }

  /** One animation frame: envelopes are batched by colour, then all flaps drawn in one stroke. */
  draw = (now) => {
    if (this.startTime === null) this.startTime = now;
    const elapsed = now - this.startTime;
    const { context, envelopeWidth: w, envelopeHeight: h } = this;
    context.clearRect(0, 0, this.width, this.height);

    const easing = this.reducedMotion ? 1 : EASING;
    let isMoving = false;
    const lettersByColor = new Map();

    for (const letter of this.letters) {
      if (elapsed < letter.delay) {
        isMoving = true;
        continue;
      }
      letter.x += (letter.targetX - letter.x) * easing;
      letter.y += (letter.targetY - letter.y) * easing;
      if (Math.abs(letter.targetX - letter.x) + Math.abs(letter.targetY - letter.y) > 0.4) isMoving = true;

      if (!lettersByColor.has(letter.color)) lettersByColor.set(letter.color, []);
      lettersByColor.get(letter.color).push(letter);
    }

    // Envelope bodies
    for (const [color, letters] of lettersByColor) {
      context.fillStyle = color;
      context.beginPath();
      for (const letter of letters) context.rect(letter.x + 0.5, letter.y + 0.5, w - 1.2, h - 1.2);
      context.fill();
    }

    // Envelope flaps (a "V"), only when envelopes are big enough to see them
    if (w > 6) {
      context.strokeStyle = 'rgba(255,255,255,.7)';
      context.lineWidth = 0.8;
      context.beginPath();
      for (const letters of lettersByColor.values()) {
        for (const letter of letters) {
          context.moveTo(letter.x + 0.6, letter.y + 0.6);
          context.lineTo(letter.x + w / 2, letter.y + h * 0.6);
          context.lineTo(letter.x + w - 1.2, letter.y + 0.6);
        }
      }
      context.stroke();
    }

    if (isMoving) this.frame = requestAnimationFrame(this.draw);
    else this.isRunning = false;
  };
}
