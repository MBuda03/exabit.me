import { animate, pointerIn, prepare, reducedMotion } from './bits';

type Color = [number, number, number];
type Bit = { x: number; y: number; color: Color };
type Placed = Bit & { size: number };
type Particle = { index: number; angle: number; spread: number; shade: number; from?: Placed; now?: Placed };

const COLORS = {
  dark: [58, 64, 73], grey: [120, 128, 140], white: [255, 255, 255], red: [196, 22, 28],
  light: [255, 90, 82], pale: [255, 199, 181], slate: [80, 87, 98],
} satisfies Record<string, Color>;

type Fill = (x: number, y: number, width: number, height: number, color: keyof typeof COLORS | null) => void;

/** Turns rectangles on a grid into a sorted list of single bits, centred on 0,0. */
function shape(width: number, height: number, paint: (fill: Fill) => void): Bit[] {
  const cells = new Map<string, Bit>();
  paint((x, y, w, h, color) => {
    for (let row = y; row < y + h; row++) {
      for (let column = x; column < x + w; column++) {
        const key = `${column},${row}`;
        if (color) cells.set(key, { x: column - width / 2 + 0.5, y: row - height / 2 + 0.5, color: COLORS[color] });
        else cells.delete(key);
      }
    }
  });
  return [...cells.values()].sort((a, b) => a.x + a.y * 0.6 - (b.x + b.y * 0.6));
}

function roundCorners(fill: Fill, width: number, height: number) {
  for (const x of [0, width - 1]) for (const y of [0, height - 1]) fill(x, y, 1, 1, null);
}

const website = shape(44, 32, (b) => {
  b(0, 0, 44, 32, 'dark'); b(0, 0, 44, 3, 'slate');
  b(2, 1, 1, 1, 'light'); b(4, 1, 1, 1, 'pale'); b(6, 1, 1, 1, 'white');
  b(3, 6, 17, 2, 'white'); b(3, 9, 13, 2, 'white'); b(3, 13, 15, 1, 'grey'); b(3, 15, 11, 1, 'grey'); b(3, 18, 8, 2, 'light');
  b(23, 6, 18, 14, 'red');
  b(26, 7, 4, 4, 'white'); b(34, 7, 4, 4, 'white'); b(30, 11, 4, 4, 'pale'); b(26, 15, 4, 4, 'white'); b(34, 15, 4, 4, 'white');
  b(3, 23, 11, 6, 'slate'); b(16, 23, 12, 6, 'slate'); b(30, 23, 11, 6, 'slate');
  b(4, 27, 6, 1, 'white'); b(17, 27, 7, 1, 'white'); b(31, 27, 5, 1, 'white');
  roundCorners(b, 44, 32);
});

const phone = shape(19, 36, (b) => {
  b(0, 0, 19, 36, 'slate'); b(1, 1, 17, 34, 'dark'); b(7, 2, 5, 1, 'slate');
  b(3, 5, 9, 2, 'white'); b(3, 8, 6, 1, 'grey');
  b(3, 11, 13, 9, 'red'); b(4, 17, 2, 2, 'pale'); b(7, 15, 2, 4, 'pale'); b(10, 13, 2, 6, 'pale'); b(13, 12, 2, 7, 'white');
  b(3, 22, 3, 3, 'light'); b(7, 22, 8, 1, 'white'); b(7, 24, 5, 1, 'grey');
  b(3, 27, 3, 3, 'pale'); b(7, 27, 7, 1, 'white'); b(7, 29, 6, 1, 'grey');
  b(6, 33, 7, 1, 'white');
  roundCorners(b, 19, 36);
});

const dashboard = shape(44, 32, (b) => {
  b(0, 0, 44, 32, 'dark'); b(0, 0, 9, 32, 'slate'); b(2, 2, 2, 2, 'light');
  b(2, 7, 5, 1, 'white'); b(2, 10, 4, 1, 'grey'); b(2, 13, 5, 1, 'grey'); b(2, 16, 3, 1, 'grey');
  b(12, 3, 9, 2, 'white'); b(35, 3, 6, 2, 'red');
  [5, 8, 6, 11, 9, 14, 12].forEach((v, i) => b(12 + i * 4, 23 - v, 3, v, i === 5 ? 'light' : i % 2 ? 'red' : 'grey'));
  b(12, 26, 12, 1, 'white'); b(12, 28, 8, 1, 'grey'); b(28, 26, 13, 1, 'white'); b(28, 28, 9, 1, 'grey');
  roundCorners(b, 44, 32);
});

const logo = shape(32, 32, (b) => {
  b(0, 0, 10, 10, 'white'); b(22, 0, 10, 10, 'white'); b(0, 22, 10, 10, 'white'); b(22, 22, 10, 10, 'white');
  b(10, 10, 12, 12, 'light');
});

const shapes = [website, phone, dashboard];
const FIRST_CHANGE = 1300;
const HOLD = 5200;

const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-bits]')!;
const stage = document.querySelector<HTMLElement>('[data-hero-stage]')!;
const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-hero-shape]')];

const count = Math.max(logo.length, ...shapes.map((bits) => bits.length));
const particles: Particle[] = Array.from({ length: count }, (_, index) => ({
  index, angle: Math.random() * Math.PI * 2, spread: Math.random(), shade: Math.random(),
}));

let target = reducedMotion.matches ? website : logo;
let current = -1;
let changedAt = 0;
let nextAt = 0;
let automatic = true;

function select(index: number, time: number) {
  current = index;
  target = shapes[index];
  changedAt = time;
  for (const particle of particles) particle.from = particle.now;
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}

/** Where a bit rests: in the shape, or drifting around it when the shape needs fewer bits. */
function restingPlace(particle: Particle, time: number, still: boolean): Placed {
  const bit = target[particle.index];
  if (bit) return { ...bit, y: bit.y + (still ? 0 : Math.sin(time / 1400) * 0.35), size: 1 };
  const angle = particle.angle + (still ? 0 : time / 14000);
  const distance = 20 + particle.spread * 8;
  return {
    x: Math.cos(angle) * distance * 1.05,
    y: Math.sin(angle) * distance * 0.72,
    color: particle.shade > 0.8 ? COLORS.light : [90, 32, 38],
    size: 0.25 + particle.shade * 0.4,
  };
}

function inFlight(particle: Particle, from: Placed, to: Placed, time: number): Placed {
  const delay = (particle.index / count) * 520 + particle.spread * 260;
  const p = Math.max(0, Math.min(1, (time - changedAt - delay) / 900));
  const eased = p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
  const middle = Math.sin(eased * Math.PI);
  const mix = (a: number, b: number) => a + (b - a) * eased;
  return {
    x: mix(from.x, to.x) + Math.cos(particle.angle) * middle * 6,
    y: mix(from.y, to.y) + Math.sin(particle.angle) * middle * 6,
    size: mix(from.size, to.size) - middle * 0.25,
    color: [
      mix(from.color[0], to.color[0]) + middle * 40,
      mix(from.color[1], to.color[1]) - middle * 30,
      mix(from.color[2], to.color[2]) - middle * 30,
    ],
  };
}

function draw(time: number) {
  const still = reducedMotion.matches;
  if (automatic && !still) {
    nextAt ||= time + FIRST_CHANGE;
    if (time > nextAt) {
      select((current + 1) % shapes.length, time);
      nextAt = time + HOLD;
    }
  }
  const { context } = prepare(canvas);
  const mouse = pointerIn(canvas);
  const canvasBox = canvas.getBoundingClientRect();
  const box = stage.getBoundingClientRect();
  const unit = Math.min(box.width / 47, box.height / 38);
  const centerX = box.left - canvasBox.left + box.width / 2;
  const centerY = box.top - canvasBox.top + box.height / 2;

  // Backwards, so the shape is drawn over the loose bits.
  for (let i = particles.length - 1; i >= 0; i--) {
    const particle = particles[i];
    const to = restingPlace(particle, time, still);
    const now = particle.from && !still ? inFlight(particle, particle.from, to, time) : to;
    particle.now = now;
    let x = centerX + now.x * unit;
    let y = centerY + now.y * unit;
    const dx = x - mouse.x;
    const dy = y - mouse.y;
    const distance = Math.hypot(dx, dy);
    if (!still && distance > 0 && distance < 90) {
      const push = (1 - distance / 90) * 26;
      x += (dx / distance) * push;
      y += (dy / distance) * push;
    }
    const size = Math.max(1, unit * 0.86 * now.size);
    context.fillStyle = `rgb(${now.color.map((c) => Math.max(0, Math.min(255, Math.round(c)))).join(' ')})`;
    context.fillRect(x - size / 2, y - size / 2, size, size);
  }
}

buttons.forEach((button, index) =>
  button.addEventListener('click', () => {
    automatic = false;
    if (index === current) return;
    select(index, performance.now());
    if (reducedMotion.matches) draw(0);
  }),
);

animate(canvas, draw);
