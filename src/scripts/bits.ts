const RAMP = ['#23272D', '#33262B', '#4E1F25', '#7A1A20', '#A8171D', '#C4161C', '#E2352F', '#FF5A52', '#FF8F7E', '#FFC7B5'];

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const pointer = { x: -9999, y: -9999 };
window.addEventListener('pointermove', (event) => {
  if (event.pointerType !== 'mouse') return;
  pointer.x = event.clientX;
  pointer.y = event.clientY;
});

const ramp = (value: number) => RAMP[Math.max(0, Math.min(RAMP.length - 1, Math.floor(value * RAMP.length)))];
const grain = (x: number, y: number) => 0.07 * Math.sin(x * 12.99 + y * 78.23);

/** Matches the canvas to its CSS size, clears it and returns a context that draws in CSS pixels. */
export function prepare(canvas: HTMLCanvasElement) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(width * ratio);
  const h = Math.round(height * ratio);
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const context = canvas.getContext('2d')!;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

/** Pointer position relative to the canvas. */
export function pointerIn(canvas: HTMLCanvasElement) {
  const box = canvas.getBoundingClientRect();
  return { x: pointer.x - box.left, y: pointer.y - box.top };
}

/** Calls draw on every frame while the element is on screen; once per resize under reduced motion. */
export function animate(element: Element, draw: (time: number) => void, interval = 0) {
  let frame = 0;
  let last = 0;
  let visible = false;
  const loop = (time: number) => {
    frame = requestAnimationFrame(loop);
    if (time - last < interval) return;
    last = time;
    draw(time);
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (!visible) return;
    if (reducedMotion.matches) draw(4000);
    else frame = requestAnimationFrame(loop);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(element);
  new ResizeObserver(() => reducedMotion.matches && update()).observe(element);
  reducedMotion.addEventListener('change', update);
}

/** The red light that rises from the bottom of a section. `top` is where it starts, from 0 to 1. */
export function wave(canvas: HTMLCanvasElement) {
  const top = Number(canvas.dataset.wave);
  const offset = Number(canvas.dataset.offset ?? 0);
  animate(canvas, (time) => {
    const { context, width, height } = prepare(canvas);
    const mouse = pointerIn(canvas);
    const t = time / 1000 + offset;
    const size = width < 700 ? 13 : 18;
    for (let y = Math.max(0, Math.floor((height * (top - 0.2)) / size) * size); y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        const u = x / width;
        const v = y / height;
        const edge = top + 0.07 * Math.sin(u * 6.3 + t * 0.35) + 0.035 * Math.sin(u * 14 - t * 0.6);
        let heat = ((v - edge) / (1 - top)) * 1.05;
        heat *= 0.74 + 0.26 * Math.sin(u * 9 + v * 7 - t * 0.7);
        heat += grain(x, y);
        const distance = Math.hypot(x - mouse.x, y - mouse.y);
        if (distance < 130 && v > edge - 0.05) heat += (1 - distance / 130) * 0.3;
        if (heat < 0.07) continue;
        context.fillStyle = ramp(Math.min(0.99, heat));
        context.fillRect(x, y, size - 3, size - 3);
      }
    }
  }, 33);
}

/** Still bit pattern for a post. The seed shifts it, so two posts with one pattern differ. */
export function cover(canvas: HTMLCanvasElement) {
  const pattern = Number(canvas.dataset.cover);
  const seed = Number(canvas.dataset.seed);
  new ResizeObserver(() => {
    const { context, width, height } = prepare(canvas);
    const size = 16;
    for (let y = 0; y < height; y += size) {
      for (let x = 0; x < width; x += size) {
        const u = x / Math.min(width, 700);
        const v = y / height;
        const heat = [
          () => 1 - Math.abs(v - 0.55 - 0.26 * Math.sin(u * 7 + seed)) * 2.4,
          () => 1.1 - Math.hypot((x - width * (0.4 + 0.2 * Math.sin(seed))) / (width * 0.5), (y - height) / (height * 0.83)),
          () => 0.5 + 0.5 * Math.sin((x + y) / 46 + seed) - (1 - v) * 0.3,
        ][pattern]();
        context.fillStyle = ramp(Math.max(0, Math.min(0.99, heat + grain(x, y))));
        context.fillRect(x, y, size - 3, size - 3);
      }
    }
  }).observe(canvas);
}

document.querySelectorAll<HTMLCanvasElement>('canvas[data-wave]').forEach(wave);
document.querySelectorAll<HTMLCanvasElement>('canvas[data-cover]').forEach(cover);
